"use client";

import { useMemo } from "react";
import { DEMO_MODE } from "@/lib/demo/mode";
import { toResolvedProduct, type ResolvedProduct } from "@/lib/resolveProduct";
import { useGetProductsQuery } from "@/lib/store/api";

/**
 * Серверные страницы в демо-режиме знают только исходный каталог, а правки из админки
 * лежат в браузере. Хук накладывает их на список с сервера: обновляет изменённые товары,
 * убирает удалённые, а если передать `categoryIds` — добавляет новые из этих разделов.
 * С настоящим backend возвращает список как есть.
 */
export function useLiveProducts(initial: ResolvedProduct[], categoryIds?: number[]): ResolvedProduct[] {
  const { data } = useGetProductsQuery(undefined, { skip: !DEMO_MODE });

  return useMemo(() => {
    if (!DEMO_MODE || !data) return initial;
    const byId = new Map(data.map((product) => [String(product.id), product]));
    const known = new Set(initial.map((product) => product.id));
    const added = categoryIds
      ? data.filter((p) => !known.has(String(p.id)) && p.category && categoryIds.includes(p.category.id))
      : [];
    return [...initial.flatMap((product) => byId.get(product.id) ?? []), ...added].map(toResolvedProduct);
  }, [data, initial, categoryIds]);
}
