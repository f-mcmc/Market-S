import { BRANDS, CATEGORIES, PRODUCTS } from "./seed";
import type { ApiBrand, ApiCategory, ApiProduct } from "@/types/api";

/** Товар «как в таблице»: категория и бренд хранятся ссылками, а не вложенными объектами. */
export type ProductRow = Omit<ApiProduct, "category" | "brand"> & {
  category_id: number | null;
  brand_id: number | null;
};

export interface DemoCatalog {
  categories: ApiCategory[];
  brands: ApiBrand[];
  products: ProductRow[];
}

/** Исходный каталог. Детерминированный: на сервере и в браузере получаются одинаковые id и даты. */
export function seedCatalog(): DemoCatalog {
  const categories: ApiCategory[] = CATEGORIES.map(({ name, slug }, sort) => ({
    id: sort + 1,
    name,
    slug,
    sort,
    is_active: true,
    parent: null,
  }));
  for (const [i, root] of CATEGORIES.entries()) {
    for (const [sort, { name, slug }] of (root.children ?? []).entries()) {
      categories.push({ id: categories.length + 1, name, slug, sort, is_active: true, parent: i + 1 });
    }
  }

  const brands: ApiBrand[] = BRANDS.map(({ name, slug }, i) => ({ id: i + 1, name, slug, logo: null }));
  const idBySlug = (rows: { id: number; slug: string }[], slug?: string) =>
    rows.find((row) => row.slug === slug)?.id ?? null;

  const products = PRODUCTS.map((p, i): ProductRow => {
    // Дата добавления идёт вразнобой, чтобы «Хиты продаж» не состояли из одного раздела.
    const day = ((i * 17) % PRODUCTS.length) + 1;
    return {
      id: i + 1,
      category_id: idBySlug(categories, p.category),
      brand_id: idBySlug(brands, p.brand),
      name: p.name,
      slug: p.slug,
      article: p.article,
      price: p.price.toFixed(2),
      old_price: p.old_price?.toFixed(2) ?? null,
      attrs_json: p.attrs_json ?? {},
      description: p.description ?? null,
      is_active: true,
      created_at: new Date(Date.UTC(2026, 8, day, 9)).toISOString(),
    };
  });

  return { categories, brands, products };
}

export function toApiProduct(row: ProductRow, { categories, brands }: DemoCatalog): ApiProduct {
  const { category_id, brand_id, ...rest } = row;
  return {
    ...rest,
    category: categories.find((c) => c.id === category_id) ?? null,
    brand: brands.find((b) => b.id === brand_id) ?? null,
  };
}

export function seedProducts(): ApiProduct[] {
  const catalog = seedCatalog();
  return catalog.products.map((row) => toApiProduct(row, catalog));
}
