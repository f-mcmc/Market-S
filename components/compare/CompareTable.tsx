"use client";

import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import AddToCartButton from "@/components/ui/AddToCartButton";
import { PRODUCT_PLACEHOLDER_IMAGE } from "@/data/product-images";
import { formatPrice } from "@/lib/currency";
import type { ResolvedProduct } from "@/lib/resolveProduct";

/** Товары в колонках, характеристики в строках; строки с разными значениями подсвечены. */
export function CompareTable({ products, onRemove }: { products: ResolvedProduct[]; onRemove: (id: string) => void }) {
  const specLabels = [...new Set(products.flatMap((product) => Object.keys(product.attrs)))];
  const rows: [label: string, values: string[]][] = [
    ["Раздел", products.map((product) => product.categoryName ?? "—")],
    ["Бренд", products.map((product) => product.brandName ?? "—")],
    ...specLabels.map((label): [string, string[]] => [label, products.map((p) => String(p.attrs[label] ?? "—"))]),
  ];

  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-200">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="align-top">
            <th scope="col" className="sticky left-0 z-10 w-32 min-w-32 bg-white p-4 text-left font-medium text-neutral-500 sm:w-44">
              Товар
            </th>
            {products.map((product) => (
              <th key={product.id} scope="col" className="w-60 min-w-52 border-l border-neutral-100 p-4 text-left font-normal">
                <div className="relative">
                  <Link href={product.href} className="relative mx-auto block size-36">
                    <Image src={product.image ?? PRODUCT_PLACEHOLDER_IMAGE} alt="" fill sizes="144px" className="object-contain" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => onRemove(product.id)}
                    aria-label={`Убрать из сравнения: ${product.title}`}
                    className="absolute right-0 top-0 rounded-full border border-neutral-200 bg-white p-1.5 text-neutral-500 hover:text-red-500"
                  >
                    <X size={14} />
                  </button>
                </div>
                <Link href={product.href} className="mt-3 line-clamp-2 min-h-10 font-semibold text-neutral-900 hover:text-blue-600">
                  {product.title}
                </Link>
                <p className="mb-3 mt-2 text-base font-bold text-neutral-900">{formatPrice(product.price)}</p>
                <AddToCartButton productId={product.id} inStock={product.inStock} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, values]) => {
            const differs = new Set(values).size > 1;
            return (
              <tr key={label} className={`border-t border-neutral-100 ${differs ? "bg-amber-50" : "bg-white"}`}>
                <th scope="row" className="sticky left-0 bg-inherit p-4 text-left font-medium text-neutral-500">
                  {label}
                </th>
                {values.map((value, i) => (
                  <td key={products[i].id} className="border-l border-neutral-100 p-4 text-neutral-900">
                    {value}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
