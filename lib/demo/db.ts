import { seedCatalog, type DemoCatalog } from "./catalog";
import type { ApiOrder } from "@/types/api";

/**
 * «База данных» демо-режима. В браузере лежит в localStorage — у каждого посетителя
 * своя, правки в админке видит только он. На сервере всегда исходный каталог.
 */
export interface DemoUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
}

export interface DemoDb extends DemoCatalog {
  version: number;
  nextId: number;
  carts: number[];
  cartItems: { id: number; cart: number; product_id: number; quantity: number }[];
  orders: ApiOrder[];
  users: DemoUser[];
}

const KEY = "buildmart:demo-db";
const VERSION = 1;
/** Ниже этого числа — id исходных записей, новые начинаются отсюда. */
const FIRST_FREE_ID = 1000;

/** Backend отдаёт локальное время без пояса — демо делает так же. */
export function naiveIso(date: Date): string {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 19);
}

const DEMO_DISCOUNTS = [0, 0, 10, 0, 15, 0, 5];

/** История заказов за последние 14 дней — чтобы дашборд админки не был пустым. */
function seedOrders({ products }: DemoCatalog): ApiOrder[] {
  const now = Date.now();
  return Array.from({ length: 26 }, (_, i): ApiOrder => {
    // i = 0 — самый свежий. Шаг ~13 часов.
    const created = new Date(now - (i * 13 + ((i * 7) % 5) + 1) * 3_600_000);
    const lines = [0, 1, 2].slice(0, 1 + (i % 3)).map((n) => products[(i * 11 + n * 17) % products.length]);
    const subtotal = lines.reduce((sum, p, n) => sum + Number(p.price) * (1 + ((i + n) % 2)), 0);
    const total = Math.round(subtotal * (1 - DEMO_DISCOUNTS[i % DEMO_DISCOUNTS.length] / 100));
    const status =
      i === 9 || i === 20 ? "cancelled" : i === 15 ? "returned" : i < 4 ? "pending" : i < 8 ? "processing" : i < 12 ? "shipped" : "delivered";
    return {
      id: 26 - i,
      number: `BM-${1026 - i}`,
      status,
      subtotal: subtotal.toFixed(2),
      total: total.toFixed(2),
      created_at: naiveIso(created),
      user: i % 6 === 5 ? null : 101 + ((i * 5) % 9),
    };
  });
}

export function freshDb(): DemoDb {
  const catalog = seedCatalog();
  return { version: VERSION, nextId: FIRST_FREE_ID, ...catalog, carts: [], cartItems: [], orders: [], users: [] };
}

/** Копия на случай, если localStorage недоступен (приватный режим): демо живёт до перезагрузки. */
let memory: DemoDb | null = null;

export function readDb(): DemoDb {
  if (typeof window === "undefined") return freshDb();
  try {
    const stored = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as DemoDb | null;
    if (stored?.version === VERSION) return stored;
  } catch {
    if (memory) return memory;
  }
  const db = freshDb();
  db.orders = seedOrders(db);
  writeDb(db);
  return db;
}

export function writeDb(db: DemoDb): void {
  memory = db;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    // Квота или приватный режим — остаётся копия в памяти.
  }
}

/** Вернуть демо в исходное состояние (кнопка в админке). */
export function resetDb(): void {
  memory = null;
  try {
    window.localStorage.removeItem(KEY);
    window.localStorage.removeItem("mini19:cart_id");
  } catch {
    /* ignore */
  }
}
