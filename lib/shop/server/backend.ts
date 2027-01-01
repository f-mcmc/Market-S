import "server-only";
import { HttpError } from "@/lib/admin/server/http";
import { seedProducts } from "@/lib/demo/catalog";
import { BACKEND_URL, DEMO_MODE } from "@/lib/demo/mode";
import type { ApiOrder, ApiProduct, ListResponse } from "@/types/api";

// Серверные запросы к backend магазина (без браузера и без rewrite /backend-api).
// В демо-режиме товары берутся из lib/demo, а заказ сохраняет браузер (см. checkout/page.tsx).

export async function backend(path: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(`${BACKEND_URL}${path}`, {
      ...init,
      headers: { Accept: "application/json", ...(init?.body ? { "Content-Type": "application/json" } : {}), ...init?.headers },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch (e) {
    throw new HttpError(502, `Сервер магазина недоступен: ${(e as Error).message}`);
  }
}

/** Вся коллекция: фильтров backend не поддерживает — листаем страницы по 100. */
async function listAll<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; page <= 100; page += 1) {
    const res = await backend(`${path}?page_size=100&page=${page}`);
    if (!res.ok) throw new HttpError(502, `Сервер магазина вернул ошибку (HTTP ${res.status})`);
    const data = (await res.json()) as ListResponse<T>;
    if (Array.isArray(data)) return data;
    items.push(...data.results);
    if (page >= data.pages) break;
  }
  return items;
}

export const listOrders = async () => (DEMO_MODE ? [] : listAll<ApiOrder>("/orders/"));
export const listProducts = async () => (DEMO_MODE ? seedProducts() : listAll<ApiProduct>("/products/"));

export async function findOrder(number: string): Promise<ApiOrder | null> {
  return (await listOrders()).find((o) => String(o.number) === number) ?? null;
}

export async function setOrderStatus(id: number, status: string): Promise<void> {
  if (DEMO_MODE) return;
  const res = await backend(`/orders/${id}/`, { method: "PATCH", body: JSON.stringify({ status }) });
  if (!res.ok) console.error(`[shop] failed to set order ${id} status=${status}: HTTP ${res.status}`);
}

export async function createBackendOrder(input: {
  number: string;
  subtotal: number;
  total: number;
  status: string;
  user?: number;
}): Promise<void> {
  if (DEMO_MODE) return;
  const res = await backend("/orders/", {
    method: "POST",
    body: JSON.stringify({
      number: input.number,
      subtotal: input.subtotal.toFixed(2),
      total: input.total.toFixed(2),
      status: input.status,
      ...(input.user ? { user: input.user } : {}),
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new HttpError(res.status === 400 ? 400 : 502, `Не удалось создать заказ (HTTP ${res.status}) ${text.slice(0, 200)}`);
  }
}

export const ORDER_STATUS = {
  new: "pending",
  awaitingPayment: "awaiting_payment",
  paid: "paid",
  cancelled: "cancelled",
} as const;
