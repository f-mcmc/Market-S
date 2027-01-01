import { PRODUCTS } from "@/lib/demo/seed";
/**
 * Статичный контент главной страницы: баннеры, промо-плитки, популярные категории,
 * бренды и блок «О магазине». Рисунки лежат в public/images/* и повторяют
 * размеры макета (баннер 1620×506, промо 390×176 и т.д.).
 */

export interface HeroSlide {
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  /** 1620×506 */
  image: string;
  /** Какую часть фото держать в кадре, когда баннер обрезается на узких экранах. */
  focus: "left" | "center" | "right";
}

export const heroSlides: HeroSlide[] = [
  {
    title: "Электроинструмент для любых нужд",
    subtitle: "Профессиональные и бытовые инструменты ведущих брендов по доступным ценам",
    ctaLabel: "Смотреть каталог",
    ctaHref: "/catalog/elektroinstrument",
    image: "/images/banners/homeR.png",
    focus: "right",
  },
  {
    title: "Всё для сантехнических работ",
    subtitle: "Смесители, трубы и фитинги — подберём под ваш объект",
    ctaLabel: "Перейти в раздел",
    ctaHref: "/catalog/santehnika",
    image: "/images/banners/santexnika.jpg",
    focus: "center",
  },
  {
    title: "Стройматериалы со склада",
    subtitle: "Сухие смеси, крепёж и лакокрасочные материалы для ремонта и стройки",
    ctaLabel: "Смотреть подборку",
    ctaHref: "/catalog/stroymaterialy",
    image: "/images/banners/sss.jpg",
    focus: "right",
  },
];

export interface PromoTile {
  title: string;
  href: string;
  /** 390×176 */
  image: string;
}

export const promoTiles: PromoTile[] = [
  { title: "Крепёж и метизы", href: "/catalog/stroymaterialy/krepezh-i-metizy", image: "/images/promo/home.png" },
  { title: "Материалы для пола и стен", href: "/catalog/stroymaterialy", image: "/images/promo/home2.png" },
  { title: "Трубы и фитинги", href: "/catalog/santehnika/truby-i-fitingi", image: "/images/promo/home3.png" },
  {
    title: "Лакокрасочные материалы",
    href: "/catalog/stroymaterialy/lakokrasochnye-materialy",
    image: "/images/promo/home4.png",
  },
];

export interface PopularCategory {
  title: string;
  href: string;
  image: string;
  width: number;
  height: number;
}

/** Разделы верхнего уровня с картинкой товара. */
export const popularCategories: PopularCategory[] = [
  { title: "Электроинструмент", href: "/catalog/elektroinstrument", image: "/images/demo/bosch-gsr-180-li.svg", width: 100, height: 100 },
  { title: "Электрика", href: "/catalog/elektrika", image: "/images/demo/kabel-vvgng-3-25-100.svg", width: 100, height: 100 },
  { title: "Стройматериалы", href: "/catalog/stroymaterialy", image: "/images/demo/kraska-interernaya-14.svg", width: 100, height: 100 },
  { title: "Сантехника", href: "/catalog/santehnika", image: "/images/demo/vira-smesitel-kuhnya.svg", width: 100, height: 100 },
  { title: "Ручной инструмент", href: "/catalog/ruchnoy-instrument", image: "/images/demo/zubr-molotok-500.svg", width: 100, height: 100 },
  { title: "Сад и огород", href: "/catalog/sad-i-ogorod", image: "/images/demo/makita-elm3720.svg", width: 100, height: 100 },
];

export interface BrandLogo {
  name: string;
  image: string;
  width: number;
  height: number;
}

export const brandLogos: BrandLogo[] = [
  { name: "Bauproffe", image: "/images/brands/bauproffe.png", width: 134, height: 42 },
  { name: "Bosch", image: "/images/brands/bosch.png", width: 124, height: 38 },
  { name: "Ceresit", image: "/images/brands/ceresit.png", width: 162, height: 30 },
  { name: "Electrolux", image: "/images/brands/electolux.png", width: 156, height: 30 },
  { name: "Керамин", image: "/images/brands/keramin.png", width: 152, height: 32 },
  { name: "Kinplast", image: "/images/brands/kinplast.png", width: 154, height: 36 },
  { name: "Oasis", image: "/images/brands/oasis.png", width: 100, height: 52 },
];

export const aboutStats = [
  { value: String(PRODUCTS.length), label: "демо-товаров в каталоге" },
  { value: "6", label: "разделов и 16 подразделов" },
  { value: "3", label: "способа доставки" },
  { value: "5", label: "ролей в админ-панели" },
];
