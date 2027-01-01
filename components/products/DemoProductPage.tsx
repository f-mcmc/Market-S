"use client";

import Link from "next/link";
import CatalogProductDetail from "@/components/catalog/CatalogProductDetail";
import { useGetProductQuery } from "@/lib/store/api";
import { toResolvedProduct } from "@/lib/resolveProduct";
import { styles } from "@/styles/index.styles";

/** Товар, созданный в демо-админке: есть только в этом браузере, сервер его не знает. */
export function DemoProductPage({ id }: { id: number }) {
  const { data, isLoading, isUninitialized } = useGetProductQuery(id);

  if (isLoading || isUninitialized) {
    return <p className={`${styles.container} py-20 text-center text-sm text-neutral-500`}>Загрузка товара…</p>;
  }
  if (!data) {
    return (
      <div className={`${styles.container} py-20 text-center`}>
        <h1 className="text-xl font-bold text-neutral-900">Товар не найден</h1>
        <Link href="/catalog" className="mt-4 inline-block text-sm text-blue-600 hover:underline">
          Перейти в каталог
        </Link>
      </div>
    );
  }
  const product = toResolvedProduct(data);
  return (
    <CatalogProductDetail
      product={product}
      attrs={data.attrs_json}
      similar={[]}
      breadcrumbItems={[{ label: "Каталог", href: "/catalog" }, { label: product.title }]}
    />
  );
}
