import { BlogCategory, BlogPost } from "@/types/blog";

export const blogCategories: BlogCategory[] = [
  { slug: "novosti", label: "Новости", href: "/novosti" },
  { slug: "obzory", label: "Обзоры", href: "/obzory" },
  { slug: "sovety", label: "Советы", href: "/sovety" },
  { slug: "stati", label: "Статьи", href: "/stati" },
];

/** Тексты написаны для демо-магазина. */
export const blogPosts: BlogPost[] = [
  {
    slug: "gotovim-gazon-k-sezonu",
    category: "novosti",
    title: "Готовим газон к сезону",
    excerpt: "Как выбрать технику для участка: аккумуляторная или сетевая косилка, триммер или оба сразу.",
    date: "29 апреля 2026",
    sortDate: "2026-04-29",
    image: "/images/news/news1.png",
    content: [
      "Весной первым делом нужна косилка: сухую прошлогоднюю траву убирают до начала активного роста.",
      "**Сетевая косилка** легче и дешевле, но её держит длина кабеля. Она хороша для ровного участка рядом с домом.",
      "**Аккумуляторный триммер** нужен там, где косилка не пройдёт: вдоль забора, у деревьев, на склоне.",
      "Для небольшого участка обычно хватает косилки с шириной захвата 35–40 см."
    ]
  },
  {
    slug: "demo-rezhim-magazina",
    category: "novosti",
    title: "В магазине включён демо-режим",
    excerpt: "Каталог, корзина, оформление заказа и админ-панель работают без подключения к внешнему серверу.",
    date: "10 апреля 2026",
    sortDate: "2026-04-10",
    image: "/images/news/news4.png",
    content: [
      "Магазин можно попробовать целиком: выбрать товар, применить промокод и оформить демо-заказ.",
      "Все данные остаются в вашем браузере, настоящие заказы и платежи не создаются."
    ]
  },
  {
    slug: "razdel-suhih-smesey",
    category: "novosti",
    title: "Раздел сухих смесей: что внутри",
    excerpt: "Штукатурка, шпаклёвка, плиточный клей и цемент — в одном разделе с расходом на квадратный метр.",
    date: "2 апреля 2026",
    sortDate: "2026-04-02",
    image: "/images/news/news2.png",
    content: [
      "В карточках сухих смесей указан расход и рекомендуемая толщина слоя — этого достаточно, чтобы прикинуть число мешков.",
      "Пример: при расходе 8,5 кг/м² одного мешка гипсовой штукатурки на 30 кг хватает примерно на 3,5 м² стены."
    ]
  },
  {
    slug: "kak-vybrat-elektrodrel",
    category: "stati",
    title: "Как выбрать электродрель",
    excerpt: "Мощность, патрон, ударный режим и вес: на что смотреть в характеристиках.",
    date: "18 марта 2026",
    sortDate: "2026-03-18",
    image: "/images/news/news4.png",
    content: [
      "Для сборки мебели и редких отверстий хватает компактного шуруповёрта на 12–18 В.",
      "Если нужно сверлить кирпич, берите дрель с **ударным режимом**; для бетона лучше перфоратор.",
      "**Патрон 13 мм** универсальнее, чем 10 мм: в него встают и толстые свёрла, и насадки.",
      "Вес важен при работе над головой: разница между 1,3 и 1,9 кг хорошо заметна уже через десять минут."
    ]
  },
  {
    slug: "perforator-ili-udarnaya-drel",
    category: "obzory",
    title: "Перфоратор или ударная дрель",
    excerpt: "Сравниваем два инструмента по задачам, а не по ваттам.",
    date: "5 марта 2026",
    sortDate: "2026-03-05",
    image: "/images/news/news2.png",
    content: [
      "Ударная дрель создаёт частую, но слабую вибрацию — её хватает для кирпича.",
      "Перфоратор бьёт поршнем, поэтому бетон сверлит заметно легче и умеет долбить.",
      "Ориентир для дома — энергия удара 2–3 Дж и патрон SDS-plus."
    ]
  },
  {
    slug: "chem-otkrutit-prikipevshiy-bolt",
    category: "sovety",
    title: "Чем открутить прикипевший болт",
    excerpt: "Четыре способа — от самого бережного к самому решительному.",
    date: "20 февраля 2026",
    sortDate: "2026-02-20",
    image: "/images/news/news3.png",
    content: [
      "Сначала нанесите проникающую смазку и подождите 15–20 минут.",
      "Возьмите ключ точно в размер: рожковый ключ легче срывает грани, чем накидной.",
      "Попробуйте сдвинуть болт на затяжку и только потом откручивать.",
      "Если не помогло, аккуратно простучите головку молотком или прогрейте соединение."
    ]
  },
  {
    slug: "kak-rasschitat-krasku",
    category: "sovety",
    title: "Как рассчитать количество краски",
    excerpt: "Простая формула и частая ошибка со вторым слоем.",
    date: "11 февраля 2026",
    sortDate: "2026-02-11",
    image: "/images/news/news1.png",
    content: [
      "Посчитайте площадь стен и вычтите окна и двери.",
      "Умножьте площадь на расход с этикетки и на число слоёв — почти всегда их два.",
      "Пример: 40 м² × 150 г/м² × 2 слоя = 12 кг. Банки 14 кг хватит с запасом."
    ]
  }
];

export const BLOG_PAGE_SIZE = 12;

export function getPostHref(post: Pick<BlogPost, "category" | "slug">): string {
  return `/${post.category}/${post.slug}`;
}

export function getPostsByCategory(category?: BlogPost["category"]): BlogPost[] {
  const posts = category ? blogPosts.filter((p) => p.category === category) : blogPosts;
  return [...posts].sort((a, b) => (a.sortDate < b.sortDate ? 1 : -1));
}

export function getCategoryCounts(): Record<BlogPost["category"], number> {
  const counts = { novosti: 0, obzory: 0, sovety: 0, stati: 0 } as Record<
    BlogPost["category"],
    number
  >;
  for (const post of blogPosts) counts[post.category] += 1;
  return counts;
}

export function findPost(category: string, slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.category === category && p.slug === slug);
}

export function getRelatedPosts(current: BlogPost, count = 8): BlogPost[] {
  return blogPosts.filter((p) => p.slug !== current.slug).slice(0, count);
}
