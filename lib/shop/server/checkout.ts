import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { HttpError, assertSameOrigin, json, readJson, wrap } from "@/lib/admin/server/http";
import { availableMethods, deliveryCost, discountAmount } from "@/lib/checkout/pricing";
import { DEMO_MODE } from "@/lib/demo/mode";
import type { ApiProduct } from "@/types/api";
import type { DeliveryMethod, PaymentMethod } from "@/types/order";
import { ORDER_STATUS, createBackendOrder, listOrders, listProducts, setOrderStatus } from "./backend";

// Оформление заказа на сервере: цены товаров, скидка по промокоду и доставка считаются
// здесь, а не в браузере. Для оплаты картой сумма подписывается (payToken) — списание
// (lib/shop/server/payment.ts) проверяет подпись, поэтому подменить сумму нельзя.

// ─── Промокоды ────────────────────────────────────────────────────────────────

/** PROMO_CODES="BUILD10:10,PAINT15:15,GARDEN5:5" (код:процент). Без переменной — коды по умолчанию. */
function promoCodes(): Record<string, number> {
  const raw = process.env.PROMO_CODES ?? "BUILD10:10,PAINT15:15,GARDEN5:5";
  const codes: Record<string, number> = {};
  for (const pair of raw.split(",")) {
    const [code, percent] = pair.split(":").map((s) => s.trim());
    const n = Number(percent);
    if (code && Number.isFinite(n) && n > 0 && n < 100) codes[code.toUpperCase()] = n;
  }
  return codes;
}

function promoPercent(code: unknown): { code: string; percent: number } | null {
  const c = String(code ?? "").trim().toUpperCase();
  if (!c) return null;
  const percent = promoCodes()[c];
  return percent ? { code: c, percent } : null;
}

// ─── Подпись суммы ────────────────────────────────────────────────────────────

function signingKey(): string | null {
  return process.env.ORDER_SIGNING_SECRET || process.env.ADMIN_SESSION_SECRET || process.env.FHP_MERCHANT_SECRET_KEY || null;
}

export function signOrder(number: string, total: number): string | null {
  const key = signingKey();
  if (!key) return null;
  return createHmac("sha256", key).update(`${number}|${total.toFixed(2)}`).digest("base64url");
}

export function verifyOrderSignature(number: string, total: number, token: unknown): boolean {
  const expected = signOrder(number, total);
  if (!expected || typeof token !== "string") return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

// ─── Брошенные неоплаченные заказы ────────────────────────────────────────────

const UNPAID_TTL_MS = 30 * 60 * 1000;

/**
 * Backend отдаёт created_at без часового пояса ("2026-11-06T01:11:28") — это время Ташкента.
 * На хостинге в UTC Date.parse сдвинул бы его на 5 часов, поэтому пояс указываем явно.
 */
const BACKEND_TZ = process.env.BACKEND_TZ_OFFSET || "+05:00";
function parseBackendDate(value: string): number {
  return Date.parse(/(Z|[+-]\d{2}:?\d{2})$/.test(value) ? value : `${value}${BACKEND_TZ}`);
}

/** Заказы, не оплаченные картой за 30 минут, отменяем (без cron — при каждом новом заказе). */
export async function cancelStaleOrders(now = Date.now()): Promise<number> {
  const stale = (await listOrders()).filter(
    (o) => o.status === ORDER_STATUS.awaitingPayment && now - parseBackendDate(o.created_at) > UNPAID_TTL_MS,
  );
  await Promise.all(stale.map((o) => setOrderStatus(o.id, ORDER_STATUS.cancelled)));
  return stale.length;
}

// ─── Валидация ────────────────────────────────────────────────────────────────

const DELIVERY: DeliveryMethod[] = ["pickup", "courier", "regional"];
const PAYMENT: PaymentMethod[] = ["card", "cash"];

function parseItems(v: unknown): { id: string; qty: number }[] {
  if (!Array.isArray(v) || v.length === 0 || v.length > 100) throw new HttpError(400, "Корзина пуста");
  return v.map((raw) => {
    const item = (raw ?? {}) as Record<string, unknown>;
    const id = String(item.id ?? "");
    const qty = Number(item.qty);
    if (!/^\d{1,12}$/.test(id) || !Number.isInteger(qty) || qty < 1 || qty > 999) {
      throw new HttpError(400, "Неверный состав корзины");
    }
    return { id, qty };
  });
}

/**
 * Только демо: правки товаров из админки лежат в браузере посетителя, сервер их не видит,
 * поэтому страница присылает изменённые товары вместе с заказом. С настоящим backend
 * цены всегда берутся из него, а это поле игнорируется.
 */
function applyDemoEdits(products: Map<string, ApiProduct>, edits: unknown) {
  if (!DEMO_MODE || !Array.isArray(edits)) return;
  for (const edit of edits.slice(0, 100) as Partial<ApiProduct>[]) {
    const id = String(edit?.id ?? "");
    const current = products.get(id);
    products.set(id, { ...current, name: String(edit.name), price: String(edit.price), is_active: edit.is_active !== false } as ApiProduct);
  }
}

function newOrderNumber(): string {
  return `${Date.now().toString(36)}${randomBytes(2).toString("hex")}`.toUpperCase();
}

// ─── POST /api/checkout?op=... ────────────────────────────────────────────────

const op = (req: Request) => new URL(req.url).searchParams.get("op") ?? "";

export const checkoutPost = wrap(async (req) => {
  assertSameOrigin(req);
  const body = await readJson(req);

  switch (op(req)) {
    case "promo": {
      const promo = promoPercent(body.code);
      if (!promo) throw new HttpError(404, "Такого промокода не существует");
      return json(promo);
    }

    case "place": {
      const items = parseItems(body.items);
      const method = String(body.deliveryMethod) as DeliveryMethod;
      const payment = String(body.paymentMethod) as PaymentMethod;
      const regionId = String(body.regionId ?? "");
      if (!DELIVERY.includes(method) || !availableMethods(regionId).includes(method)) {
        throw new HttpError(400, "Этот способ доставки недоступен для выбранной области");
      }
      if (!PAYMENT.includes(payment)) throw new HttpError(400, "Неверный способ оплаты");
      if (payment === "card" && DEMO_MODE) throw new HttpError(403, "В демо-режиме оплата картой отключена");
      const userId = Number(body.user);

      const products = new Map((await listProducts()).map((p) => [String(p.id), p]));
      applyDemoEdits(products, body.demoProducts);
      const lines = items.map(({ id, qty }) => {
        const product = products.get(id);
        if (!product || product.is_active === false) {
          throw new HttpError(409, `Товар ${product?.name ?? `#${id}`} больше не продаётся — удалите его из корзины`);
        }
        const price = Number.parseFloat(String(product.price));
        if (!Number.isFinite(price) || price <= 0) throw new HttpError(409, `У товара «${product.name}» не указана цена`);
        return { id, name: product.name, price, qty };
      });

      const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
      const promo = promoPercent(body.promoCode);
      const discount = promo ? discountAmount(subtotal, promo.percent) : 0;
      const delivery = deliveryCost(method, subtotal - discount);
      const total = subtotal - discount + delivery;

      if (payment === "card" && !signingKey()) throw new HttpError(503, "Оплата картой временно недоступна");

      const number = newOrderNumber();
      await createBackendOrder({
        number,
        subtotal,
        total,
        status: payment === "card" ? ORDER_STATUS.awaitingPayment : ORDER_STATUS.new,
        user: Number.isInteger(userId) && userId > 0 ? userId : undefined,
      });

      void cancelStaleOrders().catch((e) => console.error("[checkout] stale cleanup failed:", e));

      return json({
        number,
        items: lines,
        subtotal,
        discount,
        promoCode: promo?.code ?? null,
        deliveryCost: delivery,
        total,
        payToken: payment === "card" ? signOrder(number, total) : null,
      });
    }

    default:
      throw new HttpError(404, "Неизвестная операция");
  }
});
