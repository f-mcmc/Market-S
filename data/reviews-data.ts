import { RatingSummary, Review } from "@/types/review";

export const REVIEWS_PAGE_SIZE = 6;

/** Отзывы вымышленные — это наполнение демо-магазина. */
const rawReviews: Review[] = [
  {
    id: "r-1",
    author: "Иван К.",
    rating: 5,
    date: "23.11.2025",
    sortDate: "2025-11-23",
    subject: "Электроинструмент",
    text: "Брал перфоратор для ремонта кухни. По характеристикам в карточке сразу понял, что подойдёт, в сравнении выбрал из двух моделей."
  },
  {
    id: "r-2",
    author: "Гульнара Д.",
    rating: 5,
    date: "22.10.2025",
    sortDate: "2025-10-22",
    subject: "Сухие смеси",
    text: "Удобно, что у смесей указан расход на квадратный метр: посчитала мешки и не ошиблась."
  },
  {
    id: "r-3",
    author: "Фарход А.",
    rating: 5,
    date: "15.10.2025",
    sortDate: "2025-10-15",
    subject: "Доставка",
    text: "Выбрал курьера и интервал вечером после работы. Стоимость доставки видна до оформления."
  },
  {
    id: "r-4",
    author: "Андрей Г.",
    rating: 4,
    date: "30.08.2025",
    sortDate: "2025-08-30",
    subject: "Отделочные материалы",
    text: "Хороший набор красок и грунтовок. Хотелось бы больше оттенков."
  },
  {
    id: "r-5",
    author: "Сергей П.",
    rating: 5,
    date: "14.08.2025",
    sortDate: "2025-08-14",
    subject: "Сухие смеси",
    text: "Добавил всё в корзину за пять минут, промокод сработал с первого раза."
  },
  {
    id: "r-6",
    author: "Марина С.",
    rating: 5,
    date: "02.08.2025",
    sortDate: "2025-08-02",
    subject: "Электроинструмент",
    text: "Искала шуруповёрт в подарок. Помог фильтр по бренду и цене."
  },
  {
    id: "r-7",
    author: "Дмитрий Л.",
    rating: 4,
    date: "19.07.2025",
    sortDate: "2025-07-19",
    subject: "Крепёж",
    text: "Саморезы и анкеры в одном разделе, найти легко. Не хватает фото упаковки."
  },
  {
    id: "r-8",
    author: "Ольга Т.",
    rating: 5,
    date: "08.07.2025",
    sortDate: "2025-07-08",
    subject: "Сад и огород",
    text: "Газонокосилка со скидкой, старая цена показана рядом — сразу видна выгода."
  },
  {
    id: "r-9",
    author: "Рустам К.",
    rating: 5,
    date: "27.06.2025",
    sortDate: "2025-06-27",
    subject: "Кабинет",
    text: "Все заказы видны в кабинете, статус понятен без звонков."
  },
  {
    id: "r-10",
    author: "Елена М.",
    rating: 3,
    date: "11.06.2025",
    sortDate: "2025-06-11",
    subject: "Отделочные материалы",
    text: "Ассортимент пока небольшой, но страницы открываются быстро."
  },
  {
    id: "r-11",
    author: "Тимур С.",
    rating: 5,
    date: "21.04.2025",
    sortDate: "2025-04-21",
    subject: "Ручной инструмент",
    text: "Нашёл набор бит через поиск по артикулу. Мелочь, а приятно."
  },
  {
    id: "r-12",
    author: "Светлана К.",
    rating: 5,
    date: "09.04.2025",
    sortDate: "2025-04-09",
    subject: "Сантехника",
    text: "Смеситель, трубы и муфты собрала в один заказ. Удобно с телефона."
  }
];

export const reviews: Review[] = [...rawReviews].sort((a, b) =>
  b.sortDate.localeCompare(a.sortDate)
);

export type ReviewSort = "new" | "old";

export function parseSort(value?: string | string[]): ReviewSort {
  return value === "old" ? "old" : "new";
}

export function getSortedReviews(sort: ReviewSort): Review[] {
  return sort === "old" ? [...reviews].reverse() : reviews;
}

export function getReviewsPage(page: number, sort: ReviewSort = "new"): Review[] {
  return getSortedReviews(sort).slice((page - 1) * REVIEWS_PAGE_SIZE, page * REVIEWS_PAGE_SIZE);
}

export function getRatingSummary(): RatingSummary {
  const breakdown: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let sum = 0;

  for (const review of reviews) {
    breakdown[review.rating] = (breakdown[review.rating] ?? 0) + 1;
    sum += review.rating;
  }

  return {
    average: reviews.length ? sum / reviews.length : 0,
    total: reviews.length,
    breakdown,
  };
}
