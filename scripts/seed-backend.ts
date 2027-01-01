/**
 * Наполнение РЕАЛЬНОГО backend (Django REST, http://localhost:8000/api) каталогом
 * через документированные в Postman эндпоинты:
 *
 *   POST /categories/   { name, slug, sort?, is_active?, parent? }
 *   POST /brands/       { name, slug, logo? }
 *   POST /products/     { name, slug, article, price, old_price?, category_id, brand_id?, description?, attrs_json? }
 *
 * Схема полей взята не "на глаз", а из ответа DRF на OPTIONS-запрос к каждому
 * списку (см. отчёт по миграции) — у товара, например, вообще нет поля с
 * изображением, поэтому картинки здесь не задаются.
 *
 * Скрипт идемпотентный: перед созданием читает существующие записи и пропускает
 * те, чей slug уже есть на сервере. Запуск (Node 24 исполняет TypeScript нативно):
 *
 *   node scripts/seed-backend.ts
 *   NEXT_PUBLIC_API_URL=http://host/api node scripts/seed-backend.ts
 */
import type { ApiBrand, ApiCategory, ApiProduct, ListResponse } from "../types/api";
import { BRANDS, CATEGORIES, PRODUCTS } from "../lib/demo/seed.ts";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api").replace(/\/+$/, "");


interface RequestOptions {
  method?: "GET" | "POST";
  body?: unknown;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, method = "GET" } = options;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers:
      body === undefined
        ? { Accept: "application/json" }
        : { Accept: "application/json", "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    throw new Error(
      `${method} ${path} → ${response.status}: ${typeof data === "string" ? data.slice(0, 200) : JSON.stringify(data)}`
    );
  }
  return data as T;
}

async function listAll<T>(resource: string): Promise<T[]> {
  const items: T[] = [];
  let page = 1;
  for (;;) {
    const data = await request<ListResponse<T>>(`/${resource}/?page=${page}`);
    const results = Array.isArray(data) ? data : data.results;
    items.push(...results);
    const pages = Array.isArray(data) ? 1 : data.pages;
    if (page >= pages || results.length === 0) break;
    page += 1;
  }
  return items;
}

interface ProductCreateBody {
  name: string;
  slug: string;
  article: string;
  price: number;
  category_id: number;
  is_active: boolean;
  old_price?: number;
  description?: string;
  attrs_json?: Record<string, string>;
  brand_id?: number;
}

async function main(): Promise<void> {
  console.log(`Backend: ${API_BASE_URL}`);

  // ── Категории ───────────────────────────────────────────────────────────────
  const existingCategories = await listAll<ApiCategory>("categories");
  const categoryBySlug = new Map<string, ApiCategory>(existingCategories.map((item) => [item.slug, item]));
  let createdCategories = 0;

  for (const [index, parent] of CATEGORIES.entries()) {
    let parentRecord = categoryBySlug.get(parent.slug);
    if (!parentRecord) {
      parentRecord = await request<ApiCategory>("/categories/", {
        method: "POST",
        body: { name: parent.name, slug: parent.slug, sort: index, is_active: true },
      });
      categoryBySlug.set(parent.slug, parentRecord);
      createdCategories += 1;
    }

    for (const [childIndex, child] of (parent.children ?? []).entries()) {
      if (categoryBySlug.has(child.slug)) continue;
      const childRecord = await request<ApiCategory>("/categories/", {
        method: "POST",
        body: { name: child.name, slug: child.slug, sort: childIndex, is_active: true, parent: parentRecord.id },
      });
      categoryBySlug.set(child.slug, childRecord);
      createdCategories += 1;
    }
  }
  console.log(`Категории: создано ${createdCategories}, всего ${categoryBySlug.size}`);

  // ── Бренды ──────────────────────────────────────────────────────────────────
  const existingBrands = await listAll<ApiBrand>("brands");
  const brandBySlug = new Map<string, ApiBrand>(existingBrands.map((item) => [item.slug, item]));
  let createdBrands = 0;

  for (const brand of BRANDS) {
    if (brandBySlug.has(brand.slug)) continue;
    const record = await request<ApiBrand>("/brands/", {
      method: "POST",
      body: { name: brand.name, slug: brand.slug },
    });
    brandBySlug.set(brand.slug, record);
    createdBrands += 1;
  }
  console.log(`Бренды: создано ${createdBrands}, всего ${brandBySlug.size}`);

  // ── Товары ──────────────────────────────────────────────────────────────────
  const existingProducts = await listAll<ApiProduct>("products");
  const productSlugs = new Set(existingProducts.map((item) => item.slug));
  let createdProducts = 0;
  const failures: string[] = [];

  for (const product of PRODUCTS) {
    if (productSlugs.has(product.slug)) continue;

    const category = categoryBySlug.get(product.category);
    if (!category) {
      failures.push(`${product.slug}: нет категории ${product.category}`);
      continue;
    }

    const body: ProductCreateBody = {
      name: product.name,
      slug: product.slug,
      article: product.article,
      price: product.price,
      category_id: category.id,
      is_active: true,
    };
    if (product.old_price !== undefined) body.old_price = product.old_price;
    if (product.description) body.description = product.description;
    if (product.attrs_json) body.attrs_json = product.attrs_json;
    if (product.brand) {
      const brand = brandBySlug.get(product.brand);
      if (brand) body.brand_id = brand.id;
    }

    try {
      await request<ApiProduct>("/products/", { method: "POST", body });
      createdProducts += 1;
    } catch (error) {
      failures.push(`${product.slug}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  const finalProducts = await listAll<ApiProduct>("products");
  console.log(`Товары: создано ${createdProducts}, всего на бэкенде ${finalProducts.length}`);
  if (failures.length > 0) {
    console.log(`Ошибки (${failures.length}):`);
    for (const failure of failures) console.log(`  - ${failure}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
