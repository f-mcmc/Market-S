import Link from "next/link";
import Image from "next/image";
import { NewsletterForm } from "@/components/blog/NewsletterForm";

interface PromoBanner {
  title: string;
  discount: string;
  href: string;
  image: string;
}

const banners: PromoBanner[] = [
  {
    title: "Сантехника",
    discount: "каталог",
    href: "/catalog/santehnika",
    image: "/images/promo/home3.png",
  },
  {
    title: "Лакокрасочные материалы",
    discount: "каталог",
    href: "/catalog/stroymaterialy/lakokrasochnye-materialy",
    image: "/images/promo/home4.png",
  },
];

export function ReviewsSidebar() {
  return (
    <aside className="space-y-6">
      {banners.map((banner) => (
        <Link
          key={banner.title}
          href={banner.href}
          className="group relative block aspect-4/3 overflow-hidden rounded-lg"
        >
          <Image
            src={banner.image}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 360px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <span className="pointer-events-none absolute inset-0 bg-linear-to-t from-white/85 via-white/25 to-transparent" />

          <span className="absolute inset-x-5 bottom-5">
            <span className="block max-w-40 text-base font-bold leading-snug text-neutral-900">
              {banner.title}
            </span>
            <span className="mt-2 inline-block rounded bg-neutral-900 px-2.5 py-1 text-[11px] font-semibold text-white">
              {banner.discount}
            </span>
          </span>
        </Link>
      ))}

      <NewsletterForm />
    </aside>
  );
}
