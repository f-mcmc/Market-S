import type { FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { getCurrentUserId } from "@/lib/store/api/token";
import type { ApiCart, ApiCartItem } from "@/types/api";
import { toApiProduct, type ProductRow } from "./catalog";
import { naiveIso, readDb, writeDb, type DemoDb, type DemoUser } from "./db";
import { DEMO_CODE } from "./mode";

/**
 * Демо-замена backend: отвечает на те же адреса и в той же форме, что Django REST,
 * поэтому страницы и хуки RTK Query не знают, с кем разговаривают.
 */

type Body = Record<string, unknown>;
type Result = { data: unknown } | { error: FetchBaseQueryError };

class DemoError extends Error {
  constructor(
    readonly status: number,
    readonly data: unknown
  ) {
    super("demo error");
  }
}

const notFound = () => new DemoError(404, { detail: "Запись не найдена" });
const invalid = (detail: string) => new DemoError(400, { detail });

function findById<T extends { id: number }>(rows: T[], id: number): T {
  const row = rows.find((item) => item.id === id);
  if (!row) throw notFound();
  return row;
}

function requireUnique<T extends { id: number }>(rows: T[], field: keyof T, value: unknown, selfId?: number) {
  if (rows.some((row) => row.id !== selfId && row[field] === value)) {
    throw invalid(`Запись с таким значением уже есть: ${String(value)}`);
  }
}

const page = <T>(results: T[]) => ({ count: results.length, pages: 1, results });

// ─── Каталог ──────────────────────────────────────────────────────────────────

const money = (value: unknown) => Number(value).toFixed(2);

/** Поля товара, пришедшие из формы (POST и PATCH принимают одно и то же). */
function productPatch(body: Body): Partial<ProductRow> {
  const patch: Body = { ...body };
  if ("price" in body) {
    if (!(Number(body.price) > 0)) throw invalid("Цена должна быть больше нуля");
    patch.price = money(body.price);
  }
  if ("old_price" in body) patch.old_price = body.old_price == null ? null : money(body.old_price);
  return patch as Partial<ProductRow>;
}

function products(db: DemoDb, method: string, id: number | null, body: Body): unknown {
  if (id === null) {
    if (method === "GET") return page(db.products.map((row) => toApiProduct(row, db)));
    requireUnique(db.products, "slug", body.slug);
    const row: ProductRow = {
      category_id: null,
      brand_id: null,
      name: "",
      slug: "",
      article: "",
      price: "0.00",
      old_price: null,
      attrs_json: {},
      description: null,
      is_active: true,
      ...productPatch(body),
      id: db.nextId++,
      created_at: new Date().toISOString(),
    };
    db.products.push(row);
    return toApiProduct(row, db);
  }
  const row = findById(db.products, id);
  if (method === "DELETE") {
    db.products = db.products.filter((p) => p.id !== id);
    db.cartItems = db.cartItems.filter((item) => item.product_id !== id);
    return null;
  }
  if (method === "PATCH") {
    if ("slug" in body) requireUnique(db.products, "slug", body.slug, id);
    Object.assign(row, productPatch(body));
  }
  return toApiProduct(row, db);
}

function categories(db: DemoDb, method: string, id: number | null, body: Body): unknown {
  if (id === null) {
    if (method === "GET") return page(db.categories);
    requireUnique(db.categories, "slug", body.slug);
    const row = { name: "", slug: "", sort: 0, is_active: true, parent: null, ...body, id: db.nextId++ };
    db.categories.push(row);
    return row;
  }
  const row = findById(db.categories, id);
  if (method === "DELETE") {
    if (db.categories.some((c) => c.parent === id) || db.products.some((p) => p.category_id === id)) {
      throw invalid("В категории есть товары или подкатегории — сначала перенесите или удалите их");
    }
    db.categories = db.categories.filter((c) => c.id !== id);
    return null;
  }
  if (method === "PATCH") {
    if ("slug" in body) requireUnique(db.categories, "slug", body.slug, id);
    // Категория не может оказаться внутри самой себя — дерево каталога зациклилось бы.
    for (let p = body.parent as number | null | undefined; p != null; p = db.categories.find((c) => c.id === p)?.parent) {
      if (p === id) throw invalid("Категорию нельзя вложить в саму себя");
    }
    Object.assign(row, body);
  }
  return row;
}

function brands(db: DemoDb, method: string, id: number | null, body: Body): unknown {
  if (id === null) {
    if (method === "GET") return page(db.brands);
    requireUnique(db.brands, "slug", body.slug);
    const row = { name: "", slug: "", logo: null, ...body, id: db.nextId++ };
    db.brands.push(row);
    return row;
  }
  const row = findById(db.brands, id);
  if (method === "DELETE") {
    db.brands = db.brands.filter((b) => b.id !== id);
    for (const product of db.products) if (product.brand_id === id) product.brand_id = null;
    return null;
  }
  if (method === "PATCH") {
    if ("slug" in body) requireUnique(db.brands, "slug", body.slug, id);
    Object.assign(row, body);
  }
  return row;
}

// ─── Корзина и заказы ─────────────────────────────────────────────────────────

function toCartItem(db: DemoDb, item: DemoDb["cartItems"][number]): ApiCartItem {
  const product = toApiProduct(findById(db.products, item.product_id), db);
  return {
    id: item.id,
    cart: item.cart,
    product,
    quantity: item.quantity,
    price: product.price,
    total_price: Number(product.price) * item.quantity,
  };
}

function carts(db: DemoDb, method: string, id: number | null): unknown {
  if (id === null) {
    const cart = db.nextId++;
    db.carts.push(cart);
    return toCart(db, cart);
  }
  if (!db.carts.includes(id)) throw notFound();
  if (method === "DELETE") {
    db.carts = db.carts.filter((cart) => cart !== id);
    db.cartItems = db.cartItems.filter((item) => item.cart !== id);
    return null;
  }
  return toCart(db, id);
}

function toCart(db: DemoDb, id: number): ApiCart {
  const items = db.cartItems.filter((item) => item.cart === id).map((item) => toCartItem(db, item));
  return {
    id,
    user: null,
    session_key: null,
    items,
    total_price: items.reduce((sum, item) => sum + item.total_price, 0),
    updated_at: naiveIso(new Date()),
  };
}

function cartItems(db: DemoDb, method: string, id: number | null, body: Body): unknown {
  if (id === null) {
    if (method === "GET") return page(db.cartItems.map((item) => toCartItem(db, item)));
    const cart = Number(body.cart);
    const product_id = Number(body.product_id);
    if (!db.carts.includes(cart)) throw invalid("Корзина не найдена");
    findById(db.products, product_id);
    const item = { id: db.nextId++, cart, product_id, quantity: Number(body.quantity ?? 1) };
    db.cartItems.push(item);
    return toCartItem(db, item);
  }
  const item = findById(db.cartItems, id);
  if (method === "DELETE") {
    db.cartItems = db.cartItems.filter((row) => row.id !== id);
    return null;
  }
  if (method === "PATCH") item.quantity = Number(body.quantity);
  return toCartItem(db, item);
}

function orders(db: DemoDb, method: string, id: number | null, body: Body): unknown {
  if (id === null) {
    if (method === "GET") return page(db.orders);
    const order = {
      id: db.nextId++,
      number: String(body.number),
      status: "pending",
      subtotal: money(body.subtotal),
      total: money(body.total),
      created_at: naiveIso(new Date()),
      user: body.user == null ? null : Number(body.user),
    };
    db.orders.push(order);
    return order;
  }
  const order = findById(db.orders, id);
  if (method === "PATCH") order.status = String(body.status);
  return order;
}

// ─── Вход покупателя ──────────────────────────────────────────────────────────

/** Токен той же формы, что SimpleJWT, но без подписи: нужен только claim user_id. */
function demoToken(user: DemoUser) {
  const part = (value: unknown) => btoa(JSON.stringify(value)).replace(/=+$/, "");
  return { access: `${part({ alg: "none" })}.${part({ user_id: user.id })}.demo`, refresh: "demo" };
}

const normalizeEmail = (value: unknown) => String(value ?? "").trim().toLowerCase();

function userByEmail(db: DemoDb, value: unknown, names?: Pick<DemoUser, "first_name" | "last_name">): DemoUser {
  const email = normalizeEmail(value);
  if (!/^\S+@\S+\.\S+$/.test(email)) throw invalid("Укажите корректный email");
  let user = db.users.find((u) => u.email === email);
  if (!user) {
    user = { id: db.nextId++, email, first_name: "", last_name: "" };
    db.users.push(user);
  }
  if (names) Object.assign(user, names);
  return user;
}

function requireCode(code: unknown) {
  if (String(code ?? "").trim() !== DEMO_CODE) throw invalid(`Неверный код. В демо-режиме подходит ${DEMO_CODE}`);
}

/** Пароли в демо нигде не сохраняются и не проверяются — подходит любой. */
function auth(db: DemoDb, path: string, method: string, body: Body): unknown {
  const ok = { message: "ok" };
  switch (path) {
    case "login":
      return demoToken(userByEmail(db, body.email));
    case "register":
      userByEmail(db, body.email, {
        first_name: String(body.first_name ?? "").trim(),
        last_name: String(body.last_name ?? "").trim(),
      });
      return ok;
    case "register/otp/verify":
      requireCode(body.code);
      return demoToken(userByEmail(db, body.email));
    case "forget-password/otp":
      userByEmail(db, body.email);
      return ok;
    case "forget-password/otp/verify":
      requireCode(body.code);
      return ok;
    case "forget-password/set":
      return demoToken(userByEmail(db, body.email));
    case "resend/otp":
    case "change-password":
    case "change-email/verification/resend/otp":
      return ok;
    case "change-email": {
      if (method === "GET") return ok;
      const email = normalizeEmail(body.email);
      if (!/^\S+@\S+\.\S+$/.test(email)) throw invalid("Укажите корректный email");
      requireUnique(db.users, "email", email);
      pendingEmail = email;
      return ok;
    }
    case "change-email/verification": {
      requireCode(body.code);
      const user = db.users.find((u) => u.id === getCurrentUserId());
      if (!user || !pendingEmail) throw invalid("Сначала запросите смену email");
      user.email = pendingEmail;
      pendingEmail = null;
      return ok;
    }
    default:
      throw notFound();
  }
}
let pendingEmail: string | null = null;

// ─── Маршрутизация ────────────────────────────────────────────────────────────

function route(db: DemoDb, url: string, method: string, body: Body): unknown {
  const segments = url.split("?")[0].split("/").filter(Boolean);
  if (segments[0] === "user") return auth(db, segments.slice(2).join("/"), method, body);

  const id = segments[1] === undefined ? null : Number(segments[1]);
  switch (segments[0]) {
    case "products":
      return products(db, method, id, body);
    case "categories":
      return categories(db, method, id, body);
    case "brands":
      return brands(db, method, id, body);
    case "carts":
      return carts(db, method, id);
    case "cart-items":
      return cartItems(db, method, id, body);
    case "orders":
      return orders(db, method, id, body);
    default:
      throw notFound();
  }
}

export function demoRequest(request: FetchArgs): Result {
  const method = (request.method ?? "GET").toUpperCase();
  const db = readDb();
  try {
    const data = route(db, request.url, method, (request.body ?? {}) as Body);
    if (method !== "GET") writeDb(db);
    // Копия: RTK Query замораживает ответы, а db ещё может измениться.
    return { data: structuredClone(data) };
  } catch (error) {
    if (error instanceof DemoError) return { error: { status: error.status, data: error.data } };
    throw error;
  }
}
