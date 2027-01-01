import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { DemoProductPage } from "@/components/products/DemoProductPage";
import ProductPurchaseCard from "@/components/catalog/ProductPurchaseCard";
import { PRODUCT_PLACEHOLDER_IMAGE } from "@/data/product-images";
import { DEMO_MODE } from "@/lib/demo/mode";
import { catalogApi, getErrorMessage, getErrorStatus } from "@/lib/store/api";
import { serverQuery } from "@/lib/store/server";
import { toResolvedProduct } from "@/lib/resolveProduct";
import ProductCard from "@/components/ui/ProductCard";
import ProductTabs from "@/components/ui/ProductTabs";
import { styles } from "@/styles/index.styles";

interface ProductDetailProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: ProductDetailProps) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isFinite(numericId)) notFound();

  const { data: apiProduct, error } = await serverQuery(catalogApi.endpoints.getProduct.initiate(numericId));
  if (!apiProduct) {
    if (DEMO_MODE) return <DemoProductPage id={numericId} />;
    if (getErrorStatus(error) === 404) notFound();
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-sm text-red-600">{getErrorMessage(error, "Не удалось загрузить товар. Попробуйте позже.")}</p>
      </div>
    );
  }

  const product = toResolvedProduct(apiProduct);

  // Похожие — товары той же категории из общего (уже загруженного) списка.
  const { data: allProducts = [] } = await serverQuery(catalogApi.endpoints.getProducts.initiate());
  const otherProducts = allProducts
    .filter((p) => p.id !== apiProduct.id && p.category != null && p.category.id === product.categoryId)
    .slice(0, 4)
    .map(toResolvedProduct);

  const specEntries = Object.entries(apiProduct.attrs_json ?? {}).filter(
    ([, value]) => value !== null && value !== undefined && value !== ""
  );

  return (
    <div className={`${styles.container} min-w-0 py-6 bg-white font-sans text-gray-900`}>

      {/* Хлебные крошки */}
      <nav className="text-xs text-gray-500 mb-4 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap py-1">
        <Link href="/catalog" className="hover:text-blue-600">Каталог</Link>
        {product.categoryName && (
          <>
            <span>/</span>
            <span className="hover:text-blue-600 cursor-pointer">{product.categoryName}</span>
          </>
        )}
        <span>/</span>
        <span className="text-gray-400 truncate">{product.title}</span>
      </nav>

      {/* Название товара */}
      <h1 className="text-xl sm:text-2xl font-bold tracking-tight border-b border-dashed border-gray-300 pb-3 mb-6">
        {product.title}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">

        {/* Фото */}
        <div className="lg:col-span-5">
          <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
            <Image
              src={product.image ?? PRODUCT_PLACEHOLDER_IMAGE}
              alt={product.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-contain p-8"
            />
          </div>
        </div>

        {/* Краткие характеристики */}
        <div className="lg:col-span-4 flex flex-col gap-5 text-sm">
          <div>
            {product.categoryName && (
              <div className="flex justify-between py-1.5 border-b border-dotted border-gray-200">
                <span className="text-gray-500">Тип товара</span>
                <span className="font-medium text-right">{product.categoryName}</span>
              </div>
            )}
            {specEntries.slice(0, 6).map(([label, value]) => (
              <div key={label} className="flex justify-between py-1.5 border-b border-dotted border-gray-200">
                <span className="text-gray-500">{label}</span>
                <span className="font-medium text-right">{String(value)}</span>
              </div>
            ))}
          </div>

          {specEntries.length > 6 && (
            <a href="#full-specs" className="text-blue-600 font-semibold text-xs hover:underline flex items-center gap-1">
              Больше характеристик &darr;
            </a>
          )}

          <div className="mt-2 space-y-2 text-xs text-gray-600 border-t border-gray-100 pt-4">
            <div className="flex items-center gap-2">
              <span className="text-blue-500 text-lg">💳</span><span>Оплата любым удобным способом</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-500 text-lg">📦</span><span>Большой выбор товаров в каталоге</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-500 text-lg">🚚</span><span>Осуществляем быструю доставку</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-500 text-lg">🏷️</span><span>Делаем скидки на крупные покупки</span>
            </div>
          </div>
        </div>

        {/* Коммерческий блок */}
        <ProductPurchaseCard product={product} />

      </div>

      {/* Табы */}
      <ProductTabs
        title={product.title}
        specs={specEntries.map(([label, value]) => ({ label, value: String(value) }))}
        description={product.description ?? undefined}
      />

      {/* Похожие товары */}
      <div className="border-t border-gray-200 pt-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-gray-900">
            Похожие товары
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {otherProducts.length > 0 ? (
            otherProducts.map((otherProduct) => (
              <ProductCard key={otherProduct.id} product={otherProduct} />
            ))
          ) : (
            <p className="text-xs text-gray-400 col-span-full">Нет похожих товаров.</p>
          )}
        </div>
      </div>

    </div>
  );
}
