import type {
  CompanyAdvantage,
  CompanyHistoryEntry,
  CompanyIntro,
  CompanyReviewsBlock,
  CompanyToday,
} from "@/types/company";
import { PRODUCTS } from "@/lib/demo/seed";
import { BRAND } from "@/lib/brand";
import { getRatingSummary, reviews } from "@/data/reviews-data";

/**
 * Контент страницы «О компании». BuildMart — вымышленный магазин, поэтому страница
 * честно рассказывает о демо-проекте, а не о компании с историей.
 */

export const companyIntro: CompanyIntro = {
  title: "О магазине",
  lead: `${BRAND.name} — демонстрационный интернет-магазин строительных материалов и инструмента.`,
  paragraphs: [
    "Это учебный проект, а не действующая компания: товары, цены, контакты и отзывы на сайте условные, заказы не собираются и не доставляются.",
    "На нём можно пройти весь путь покупателя: найти товар в многоуровневом каталоге, отфильтровать по цене и бренду, сравнить, сложить в корзину, применить промокод и оформить демо-заказ.",
    "Оформленный заказ сразу появляется в личном кабинете и в админ-панели, где можно сменить его статус. Все изменения сохраняются только в вашем браузере.",
  ],
  image: "/images/about.png",
  imageMobile: "/images/about.png",
  imageAlt: "Строительные инструменты: рулетка, уровень и кисть",
};

export const companyAdvantages: CompanyAdvantage[] = [
  {
    id: "payment",
    icon: "/about/why-icon-payment.svg",
    title: "Расчёт суммы на сервере",
    text: "Цены, скидку по промокоду и доставку считает сервер, а не браузер покупателя.",
  },
  {
    id: "catalog",
    icon: "/about/why-icon-catalog.svg",
    title: "Многоуровневый каталог",
    text: "Разделы и подразделы, фильтры по цене и бренду, сортировка, поиск и сравнение.",
  },
  {
    id: "delivery",
    icon: "/about/why-icon-delivery.svg",
    title: "Доставка по областям",
    text: "Самовывоз, курьер по Ташкенту и доставка по Узбекистану — с разными тарифами.",
  },
  {
    id: "discount",
    icon: "/about/why-icon-discount.svg",
    title: "Промокоды",
    text: "Промокод проверяется на сервере, скидка сразу видна в итогах заказа.",
  },
];

export const companyHistoryTitle = "Как устроен демо-магазин";

export const companyHistory: CompanyHistoryEntry[] = [
  {
    id: "storefront",
    year: "01",
    title: "Витрина для покупателя",
    facts: [
      { text: "Каталог: ", value: "разделы, фильтры, поиск" },
      { text: "Списки: ", value: "избранное и сравнение" },
      { text: "Кабинет: ", value: "история заказов" },
    ],
  },
  {
    id: "checkout",
    year: "02",
    title: "Оформление заказа",
    facts: [
      { text: "Доставка: ", value: "3 способа" },
      { text: "Скидки: ", value: "промокоды" },
      { text: "Оплата: ", value: "при получении, карты в демо отключены" },
    ],
  },
  {
    id: "admin",
    year: "03",
    title: "Админ-панель",
    facts: [
      { text: "Управление: ", value: "товары, категории, бренды, заказы" },
      { text: "Роли сотрудников: ", value: "5" },
      { text: "Языки: ", value: "узбекский, русский, английский" },
    ],
  },
];

export const companyToday: CompanyToday = {
  title: "В цифрах",
  stats: [
    { id: "products", value: String(PRODUCTS.length), label: "- демо-товаров" },
    { id: "sections", value: "6", label: "- разделов каталога" },
    { id: "roles", value: "5", label: "- ролей в админке" },
    { id: "langs", value: "3", label: "- языка админки" },
  ],
};

const summary = getRatingSummary();

export const companyReviews: CompanyReviewsBlock = {
  summary: {
    average: summary.average.toFixed(1).replace(".", ","),
    stars: 5,
    countLabel: `${summary.total} демо-отзывов`,
    reviewsUrl: "/reviews",
    addReviewUrl: "/reviews",
  },
  items: reviews.slice(0, 8).map(({ id, author, date, rating, text }) => ({ id, author, date, rating, text })),
};

/** Сколько новостей показывает нижний слайдер. */
export const ABOUT_NEWS_LIMIT = 8;
