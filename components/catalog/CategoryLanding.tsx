import Link from "next/link";
import Image from "next/image";
import { findCategoryImage } from "@/data/product-images";
import { CategoryTreeNode } from "@/lib/catalog/categoryTree";
import styles from "@/app/(site)/catalog/catalog.module.css";

/**
 * Сетка дочерних категорий (работает на любой глубине — компонент не знает, на каком
 * он уровне, просто рендерит node.children под переданным basePath). Картинки
 * подбираются по slug раздела (data/product-images.ts).
 */
export default function CategoryLanding({ node, basePath }: { node: CategoryTreeNode; basePath: string }) {
  return (
    <>
      <h1 className={styles.pageTitle}>{node.name}</h1>

      {node.children.length > 0 && (
        <div className={styles.grid}>
          {node.children.map((child) => (
            <Link key={child.slug} href={`${basePath}/${child.slug}`} className={styles.cardLink}>
              <Image src={findCategoryImage(child.slug)} alt="" width={128} height={128} className="h-32 w-full object-contain" />
              <p className={styles.title2}>{child.name}</p>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
