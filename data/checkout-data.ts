import type { DeliveryMethod } from "@/types/order";

/**
 * Справочники оформления заказа. Промокодов здесь нет: они проверяются на сервере
 * (lib/shop/server/checkout.ts), чтобы их нельзя было подсмотреть в коде страницы.
 */

export interface CheckoutRegion {
  id: string;
  name: string;
  cities: string[];
  /** capital — Ташкент и область (работает курьер магазина), regions — остальная страна. */
  zone: "capital" | "regions";
}

export const checkoutRegions: CheckoutRegion[] = [
  { id: "tashkent-city", name: "г. Ташкент", cities: ["Ташкент"], zone: "capital" },
  { id: "tashkent-region", name: "Ташкентская область", cities: ["Чирчик", "Алмалык", "Ангрен", "Нурафшан", "Янгиюль", "Бекабад"], zone: "capital" },
  { id: "andijan", name: "Андижанская область", cities: ["Андижан", "Асака", "Ханабад"], zone: "regions" },
  { id: "bukhara", name: "Бухарская область", cities: ["Бухара", "Каган", "Гиждуван"], zone: "regions" },
  { id: "jizzakh", name: "Джизакская область", cities: ["Джизак"], zone: "regions" },
  { id: "kashkadarya", name: "Кашкадарьинская область", cities: ["Карши", "Шахрисабз"], zone: "regions" },
  { id: "navoi", name: "Навоийская область", cities: ["Навои", "Зарафшан"], zone: "regions" },
  { id: "namangan", name: "Наманганская область", cities: ["Наманган", "Чуст"], zone: "regions" },
  { id: "samarkand", name: "Самаркандская область", cities: ["Самарканд", "Каттакурган"], zone: "regions" },
  { id: "surkhandarya", name: "Сурхандарьинская область", cities: ["Термез", "Денау"], zone: "regions" },
  { id: "syrdarya", name: "Сырдарьинская область", cities: ["Гулистан", "Янгиер", "Ширин"], zone: "regions" },
  { id: "fergana", name: "Ферганская область", cities: ["Фергана", "Коканд", "Маргилан"], zone: "regions" },
  { id: "khorezm", name: "Хорезмская область", cities: ["Ургенч", "Хива"], zone: "regions" },
  { id: "karakalpakstan", name: "Республика Каракалпакстан", cities: ["Нукус", "Ходжейли"], zone: "regions" },
];

/** Цены в сумах. freeFrom — бесплатно от этой суммы заказа (после скидки), null — всегда платно. */
export const deliveryTariffs: Record<DeliveryMethod, { price: number; freeFrom: number | null }> = {
  pickup: { price: 0, freeFrom: null },
  courier: { price: 30_000, freeFrom: 1_000_000 },
  regional: { price: 50_000, freeFrom: null },
};

export const deliveryMethodMeta: Record<DeliveryMethod, { title: string; description: string }> = {
  pickup: {
    title: "Самовывоз",
    description: "Заберите заказ со склада — к вашему приезду он будет собран.",
  },
  courier: {
    title: "Курьер магазина",
    description: "По Ташкенту и Ташкентской области. Выберите удобные день и время.",
  },
  regional: {
    title: "Доставка по Узбекистану",
    description: "Курьерской службой до двери, 2–5 рабочих дней.",
  },
};

// TODO: укажите реальный адрес склада.
export const pickupAddress = "г. Ташкент — точный адрес склада сообщит менеджер";

export const deliveryTimeSlots = ["10:00–14:00", "14:00–18:00", "18:00–21:00"] as const;

/** Сколько дней вперёд можно выбрать дату доставки курьером. */
export const deliveryDaysAhead = 7;
