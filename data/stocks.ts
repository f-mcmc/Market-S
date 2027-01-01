import { Stock } from "../types/stock";

/** Демо-акции. Промокоды рабочие: их проверяет lib/shop/server/checkout.ts. */
export const stocks: Stock[] = [
  {
    id: "skidka-na-pervyy-zakaz",
    title: "Скидка 10% по промокоду BUILD10",
    badge: "АКЦИЯ",
    discountLabel: "-10%",
    validUntil: "бессрочно",
    image: "/images/promo/home.png",
    description: ["Попробуйте, как работает скидка: добавьте любые товары в корзину и введите промокод при оформлении."],
    offerTitle: "Что мы предлагаем:",
    offerText: ["Скидка 10% на всю корзину. Сумму пересчитывает сервер, доставка считается от цены со скидкой."],
    promoCode: "BUILD10",
  },
  {
    id: "lakokrasochnye-materialy",
    title: "Время ремонта: скидка 15% по промокоду PAINT15",
    badge: "АКЦИЯ",
    discountLabel: "-15%",
    validUntil: "бессрочно",
    image: "/images/promo/home4.png",
    description: ["Краски, эмали и грунтовки для обновления стен, а заодно и всё остальное в корзине."],
    offerTitle: "Что мы предлагаем:",
    offerText: ["Промокод действует на весь заказ. В одном заказе можно применить один промокод."],
    promoCode: "PAINT15",
  },
  {
    id: "sad-i-ogorod",
    title: "Готовим сад к сезону: скидка 5% по промокоду GARDEN5",
    badge: "АКЦИЯ",
    discountLabel: "-5%",
    validUntil: "бессрочно",
    image: "/images/news/news1.png",
    description: ["Газонокосилки, триммеры и садовый инвентарь — в разделе «Сад и огород»."],
    offerTitle: "Что мы предлагаем:",
    offerText: ["Скидка 5% на весь заказ при вводе промокода на странице оформления."],
    promoCode: "GARDEN5",
  },
];
