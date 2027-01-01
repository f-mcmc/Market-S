"use client";

import { useMemo, useState } from "react";
import CatalogFilters, { PriceRange } from "./CatalogFilters";
import CatalogToolbar from "./CatalogToolbar";
import CatalogPagination from "./CatalogPagination";
import CatalogEmptyState from "./CatalogEmptyState";
import CatalogProductCard from "./CatalogProductCard";
import { useLiveProducts } from "@/hooks/useLiveProducts";
import { ResolvedProduct } from "@/lib/resolveProduct";
import {
  DEFAULT_PER_PAGE,
  DEFAULT_SORT,
  PerPageValue,
  SortValue,
  pluralizeTovar,
  sortProducts,
} from "@/lib/catalog/list-controls";

/**
 * Сетка товаров категории: сортировка, пагинация и фильтры по цене и бренду.
 * Серверных фильтров у backend нет, поэтому всё считается по загруженному списку.
 */
export default function CategoryProductGrid({
  products: serverProducts,
  categoryIds,
  title,
  showTitle = true,
}: {
  products: ResolvedProduct[];
  /** Раздел и его подразделы — чтобы в демо-режиме показать товары, созданные в админке. */
  categoryIds?: number[];
  title: string;
  /** false — заголовок рисует вызывающая страница (иначе на разделе с подкатегориями было бы два h1). */
  showTitle?: boolean;
}) {
  const products = useLiveProducts(serverProducts, categoryIds);
  const [sort, setSort] = useState<SortValue>(DEFAULT_SORT);
  const [perPage, setPerPage] = useState<PerPageValue>(DEFAULT_PER_PAGE);
  const [page, setPage] = useState(1);

  const priceBounds: PriceRange = useMemo(
    () => ({
      min: products.length ? Math.min(...products.map((p) => p.price)) : 0,
      max: products.length ? Math.max(...products.map((p) => p.price)) : 0,
    }),
    [products]
  );
  // null — фильтр не тронут: границы могут измениться вместе со списком товаров.
  const [customPrice, setPrice] = useState<PriceRange | null>(null);
  const price = customPrice ?? priceBounds;

  const brandOptions = useMemo(
    () => [...new Set(products.flatMap((p) => p.brandName ?? []))].sort((a, b) => a.localeCompare(b, "ru")),
    [products]
  );
  const [brands, setBrands] = useState<Set<string>>(new Set());

  const toggleBrand = (brand: string) => {
    setBrands((prev) => {
      const next = new Set(prev);
      if (!next.delete(brand)) next.add(brand);
      return next;
    });
    setPage(1);
  };

  const resetToFirstPage = () => setPage(1);

  const handlePriceChange = (range: PriceRange) => {
    setPrice(range);
    resetToFirstPage();
  };

  const resetFilters = () => {
    setPrice(null);
    setBrands(new Set());
    setSort(DEFAULT_SORT);
    setPerPage(DEFAULT_PER_PAGE);
    setPage(1);
  };

  const isPriceActive = price.min !== priceBounds.min || price.max !== priceBounds.max;
  const activeFilterCount = (isPriceActive ? 1 : 0) + brands.size;

  const filteredProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          product.price >= price.min &&
          product.price <= price.max &&
          (brands.size === 0 || (product.brandName != null && brands.has(product.brandName)))
      ),
    [products, price.min, price.max, brands]
  );

  const sortedProducts = useMemo(() => sortProducts(filteredProducts, sort), [filteredProducts, sort]);

  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / perPage));
  const currentPage = Math.min(page, totalPages);

  const visibleProducts = useMemo(
    () => sortedProducts.slice((currentPage - 1) * perPage, currentPage * perPage),
    [sortedProducts, currentPage, perPage]
  );

  return (
    <div>
      {showTitle && (
        <div className="mb-6 flex flex-wrap items-baseline gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">{title}</h1>
          <span className="text-sm text-neutral-400">
            {products.length} {pluralizeTovar(products.length)}
          </span>
        </div>
      )}

      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Сайдбар показываем всегда: фильтр цены работает в любой категории, потому
            что цена есть у каждого товара. */}
        <CatalogFilters
          priceBounds={priceBounds}
          price={price}
          onPriceChange={handlePriceChange}
          categories={[
            { id: "brand", title: "Бренд", options: brandOptions, selected: brands, onToggle: toggleBrand, initialVisible: 8 },
          ]}
          activeFilterCount={activeFilterCount}
          onReset={resetFilters}
        />

        <div className="min-w-0 flex-1">
          <CatalogToolbar
            sort={sort}
            onSortChange={(next) => {
              setSort(next);
              resetToFirstPage();
            }}
            perPage={perPage}
            onPerPageChange={(next) => {
              setPerPage(next);
              resetToFirstPage();
            }}
          />

          {visibleProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
              {visibleProducts.map((product) => (
                <CatalogProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <CatalogEmptyState onReset={resetFilters} />
          )}

          {totalPages > 1 && (
            <CatalogPagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
          )}

          <p className="mt-4 text-center text-xs text-neutral-400">
            Показаны {visibleProducts.length} из {sortedProducts.length} {pluralizeTovar(sortedProducts.length)}
          </p>
        </div>
      </div>
    </div>
  );
}
