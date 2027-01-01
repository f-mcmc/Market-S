/**
 * Клиент для серверных маршрутов оформления заказа:
 *  - /api/checkout — промокод и создание заказа (сумму считает сервер);
 *  - /api/pay      — оплата картой через Fintechhub (ключи магазина только на сервере).
 */

import type { DeliveryMethod, OrderItemLine, PaymentMethod } from "@/types/order";

export interface CardTokenInfo {
  card_token: string;
  card_number: string;
  phone_number: string;
  /** Только в тестовом окружении Fintechhub и не в production-сборке. */
  debug_otp?: string;
}

export interface PlacedOrder {
  number: string;
  items: OrderItemLine[];
  subtotal: number;
  discount: number;
  promoCode: string | null;
  deliveryCost: number;
  total: number;
  /** Подпись суммы — нужна для списания с карты. */
  payToken: string | null;
}

async function call<T>(url: string, body: Record<string, unknown>): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Нет связи с сервером. Проверьте интернет и попробуйте снова");
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) throw new Error(data.error || `Ошибка сервера (HTTP ${res.status})`);
  return data;
}

export function applyPromoCode(code: string) {
  return call<{ code: string; percent: number }>("/api/checkout?op=promo", { code });
}

export function placeOrder(input: {
  items: { id: string; qty: number }[];
  deliveryMethod: DeliveryMethod;
  regionId: string;
  paymentMethod: PaymentMethod;
  promoCode: string | null;
  user: number | null;
  /** Только демо-режим: товары, изменённые в админке этого браузера. */
  demoProducts?: { id: number; name: string; price: string; is_active: boolean }[];
}) {
  return call<PlacedOrder>("/api/checkout?op=place", input);
}

export function requestCardToken(card: { number: string; expiry: string }) {
  return call<CardTokenInfo>("/api/pay?op=card_request", { card_number: card.number, expire_date: card.expiry });
}

export function verifyCardToken(cardToken: string, smsCode: string) {
  return call<{ status: string }>("/api/pay?op=card_verify", { card_token: cardToken, sms_code: smsCode });
}

export function chargeCardToken(cardToken: string, orderNumber: string, payToken: string) {
  return call<{ payment_id: number | string; amount: string; status: string }>("/api/pay?op=charge", {
    card_token: cardToken,
    order_number: orderNumber,
    pay_token: payToken,
  });
}
