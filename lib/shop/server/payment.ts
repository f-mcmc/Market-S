import "server-only";
import { createHash } from "node:crypto";
import { callFhp, fhpConfig, upstreamMessage, type FhpConfig, type Upstream } from "@/lib/admin/server/fhp";
import { DEMO_MODE } from "@/lib/demo/mode";
import { HttpError, assertSameOrigin, json, readJson, wrap } from "@/lib/admin/server/http";
import type { ApiOrder } from "@/types/api";
import { ORDER_STATUS, findOrder, setOrderStatus } from "./backend";
import { verifyOrderSignature } from "./checkout";

// Оплата заказа картой на сайте через Fintechhub-payment (Merchant API, card token):
//   1) card_request — номер карты + срок → банк шлёт SMS-код владельцу карты;
//   2) card_verify  — SMS-код → токен карты активен;
//   3) charge       — списание суммы заказа (сумму берём из заказа на backend, а не из браузера).
// Во время списания Fintechhub дёргает наши callback'и prepare/complete (app/api/pay/*).
// Номер карты нигде не сохраняется: он уходит в Fintechhub и дальше живёт только токен.
// Заказ создаёт сервер (op=place в lib/shop/server/checkout.ts) — он же подписывает сумму.

function requireConfig(): FhpConfig {
  if (DEMO_MODE) throw new HttpError(403, "В демо-режиме оплата картой отключена");
  const cfg = fhpConfig();
  if (!cfg) throw new HttpError(503, "Оплата картой временно недоступна: платёжный сервис не настроен");
  return cfg;
}

/** Ответ Fintechhub → { ok, data } или HttpError с понятным текстом. */
function unwrap(up: Upstream): Record<string, unknown> {
  const data = (up.data ?? {}) as Record<string, unknown>;
  if (up.status >= 200 && up.status < 300) {
    const code = data.error_code;
    if (typeof code === "number" && code !== 0) throw new HttpError(422, upstreamMessage(data));
    return data;
  }
  if (up.status === 401 || up.status === 403) {
    console.error("[pay] Fintechhub rejected merchant credentials:", upstreamMessage(data));
    throw new HttpError(502, "Платёжный сервис отклонил запрос магазина. Попробуйте позже");
  }
  if (up.status === 400 || up.status === 404) throw new HttpError(400, upstreamMessage(data));
  throw new HttpError(502, `Ошибка платёжного сервиса (HTTP ${up.status})`);
}

function cardNumber(v: unknown): string {
  const s = String(v ?? "").replace(/\D/g, "");
  if (!/^\d{16}$/.test(s)) throw new HttpError(400, "Номер карты должен содержать 16 цифр");
  return s;
}

/** "MM/YY" | "MMYY" → "MMYY" (формат Fintechhub), с проверкой, что карта не просрочена. */
function expireDate(v: unknown): string {
  const s = String(v ?? "").replace(/\D/g, "");
  if (!/^\d{4}$/.test(s)) throw new HttpError(400, "Срок действия карты — в формате ММ/ГГ");
  const month = Number(s.slice(0, 2));
  const year = 2000 + Number(s.slice(2));
  if (month < 1 || month > 12) throw new HttpError(400, "Неверный месяц в сроке действия карты");
  const now = new Date();
  if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
    throw new HttpError(400, "Срок действия карты истёк");
  }
  return s;
}

function token(v: unknown): string {
  const s = String(v ?? "").trim();
  if (!/^[A-Za-z0-9._:-]{1,256}$/.test(s)) throw new HttpError(400, "Неверный токен карты");
  return s;
}

function smsCode(v: unknown): string {
  const s = String(v ?? "").replace(/\D/g, "");
  if (!/^\d{4,8}$/.test(s)) throw new HttpError(400, "Введите код из SMS");
  return s;
}

function orderNumber(v: unknown): string {
  const s = String(v ?? "").trim();
  if (!/^[A-Za-z0-9._-]{1,64}$/.test(s)) throw new HttpError(400, "Неверный номер заказа");
  return s;
}

const PAID = ORDER_STATUS.paid;

/** Сумма в формате Fintechhub: "125000.00". */
function money(v: string | number): string {
  const n = typeof v === "number" ? v : Number.parseFloat(v);
  if (!Number.isFinite(n) || n <= 0) throw new HttpError(400, "Сумма заказа некорректна");
  return n.toFixed(2);
}

// ─── POST /api/pay?op=... (вызывается со страницы оформления заказа) ──────────

const op = (req: Request) => new URL(req.url).searchParams.get("op") ?? "";
const debugOtpAllowed = process.env.NODE_ENV !== "production";

export const payPost = wrap(async (req) => {
  assertSameOrigin(req);
  const body = await readJson(req);

  switch (op(req)) {
    case "card_request": {
      const cfg = requireConfig();
      const data = unwrap(
        await callFhp(cfg, "POST", "/merchant/card_token/request", {
          service_id: cfg.serviceId,
          card_number: cardNumber(body.card_number),
          expire_date: expireDate(body.expire_date),
          temporary: true,
        }),
      );
      return json({
        card_token: data.card_token,
        card_number: data.card_number,
        phone_number: data.phone_number ?? "",
        ...(debugOtpAllowed && data.debug_otp ? { debug_otp: data.debug_otp } : {}),
      });
    }

    case "card_verify": {
      const cfg = requireConfig();
      const data = unwrap(
        await callFhp(cfg, "POST", "/merchant/card_token/verify", {
          service_id: cfg.serviceId,
          card_token: token(body.card_token),
          sms_code: smsCode(body.sms_code),
        }),
      );
      const info = (data.card_token ?? {}) as Record<string, unknown>;
      return json({ status: info.status ?? "active", card_number: info.card_number_masked ?? null });
    }

    case "charge": {
      const cfg = requireConfig();
      const number = orderNumber(body.order_number);
      const order = await findOrder(number);
      if (!order) throw new HttpError(404, "Заказ не найден. Обновите страницу и попробуйте снова");
      if (order.status.toLowerCase() === PAID) throw new HttpError(409, "Этот заказ уже оплачен");
      if (order.status === ORDER_STATUS.cancelled) {
        throw new HttpError(409, "Время на оплату истекло, заказ отменён. Оформите заказ заново");
      }
      // Сумму в backend может записать кто угодно (POST /orders/ открыт) — списываем только
      // ту, что посчитал и подписал наш сервер при оформлении (lib/shop/server/checkout.ts).
      if (!verifyOrderSignature(number, Number.parseFloat(order.total), body.pay_token)) {
        throw new HttpError(403, "Сумма заказа не подтверждена. Оформите заказ заново");
      }

      const data = unwrap(
        await callFhp(cfg, "POST", "/merchant/card_token/payment", {
          service_id: cfg.serviceId,
          card_token: token(body.card_token),
          amount: money(order.total),
          transaction_parameter: number,
        }),
      );
      const status = Number(data.payment_status ?? (data.payment as Record<string, unknown> | undefined)?.status);
      if (status !== 3) {
        const note = (data.payment as Record<string, unknown> | undefined)?.status_note;
        throw new HttpError(422, typeof note === "string" && note ? note : "Платёж не подтверждён банком");
      }
      // complete-callback обычно уже пометил заказ, но на случай, если callback'и
      // не настроены на этот сайт, ставим статус и здесь (операция идемпотентна).
      await setOrderStatus(order.id, PAID);
      return json({ payment_id: data.payment_id, amount: money(order.total), status: "paid" });
    }

    default:
      throw new HttpError(404, "Неизвестная операция");
  }
});

// ─── Shop API callbacks: Fintechhub → наш сервер ──────────────────────────────
// Ответы в формате Click: { error, error_note, ... }; отрицательный error — отказ.

function md5(s: string): string {
  return createHash("md5").update(s).digest("hex");
}

function callbackReply(error: number, note: string, extra: Record<string, unknown> = {}): Response {
  return Response.json({ error, error_note: note, ...extra }, { headers: { "cache-control": "no-store" } });
}

async function readForm(req: Request): Promise<Record<string, string>> {
  const text = await req.text();
  return Object.fromEntries(new URLSearchParams(text));
}

function serviceSecret(): string | null {
  return process.env.FHP_SERVICE_SECRET_KEY || null;
}

async function callback(req: Request, action: 0 | 1): Promise<Response> {
  const secret = serviceSecret();
  if (!secret) return callbackReply(-8, "Service secret is not configured");
  const f = await readForm(req);

  const signed =
    action === 0
      ? `${f.click_trans_id}${f.service_id}${secret}${f.merchant_trans_id}${f.amount}${f.action}${f.sign_time}`
      : `${f.click_trans_id}${f.service_id}${secret}${f.merchant_trans_id}${f.merchant_prepare_id}${f.amount}${f.action}${f.sign_time}`;
  if (!f.sign_string || md5(signed) !== f.sign_string.toLowerCase()) return callbackReply(-1, "SIGN CHECK FAILED");
  if (String(action) !== f.action) return callbackReply(-3, "Action not found");

  let order: ApiOrder | null;
  try {
    order = await findOrder(orderNumber(f.merchant_trans_id));
  } catch {
    return callbackReply(-7, "Failed to load order");
  }
  if (!order) return callbackReply(-5, "Order does not exist");
  if (money(order.total) !== money(f.amount)) return callbackReply(-2, "Incorrect parameter amount");

  // Стабильные id без своей БД: id заказа на backend — повторный callback получит тот же ответ.
  if (action === 0) {
    return callbackReply(0, "Success", { click_trans_id: f.click_trans_id, merchant_trans_id: f.merchant_trans_id, merchant_prepare_id: order.id });
  }

  if (f.merchant_prepare_id && String(order.id) !== f.merchant_prepare_id) return callbackReply(-6, "Transaction does not exist");

  if (Number(f.error) < 0) {
    // Отмена / возврат платежа.
    await setOrderStatus(order.id, ORDER_STATUS.cancelled);
  } else {
    await setOrderStatus(order.id, PAID);
  }
  return callbackReply(0, "Success", { click_trans_id: f.click_trans_id, merchant_trans_id: f.merchant_trans_id, merchant_confirm_id: order.id });
}

export const preparePost = (req: Request) => callback(req, 0).catch(() => callbackReply(-7, "Internal error"));
export const completePost = (req: Request) => callback(req, 1).catch(() => callbackReply(-7, "Internal error"));
