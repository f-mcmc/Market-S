import { DeliveryBlock, DeliveryImage, DeliveryPromo } from "@/types/delivery";
import { BRAND } from "@/lib/brand";
import { deliveryTariffs } from "@/data/checkout-data";
import { formatPrice } from "@/lib/currency";

/** Тарифы берём оттуда же, откуда их берёт оформление заказа, — чтобы цифры не расходились. */
const { courier, regional } = deliveryTariffs;

export const deliveryContent: DeliveryBlock[] = [
  {
    type: "hint",
    text: `${BRAND.name} — демо-магазин: заказы не собираются и не доставляются. Ниже описано, как работает расчёт доставки при оформлении.`,
  },
  { type: "heading", level: 2, text: "Способы получения заказа" },

  { type: "heading", level: 3, text: "1. Самовывоз — бесплатно" },
  { type: "paragraph", text: "Доступен для всех областей. Заказ собирают на складе, менеджер сообщает о готовности." },
  { type: "label", text: "Режим работы склада:" },
  { type: "list", items: [BRAND.hours] },

  { type: "heading", level: 3, text: `2. Курьер магазина — ${formatPrice(courier.price)}` },
  {
    type: "paragraph-lead",
    lead: "По Ташкенту и Ташкентской области.",
    text: ` При заказе от ${formatPrice(courier.freeFrom ?? 0)} (после скидки) доставка бесплатна.`,
  },
  {
    type: "list",
    items: [
      "День и интервал доставки выбираются при оформлении заказа.",
      "Просим обеспечить свободный подъезд к месту разгрузки.",
      "Подъём на этаж в стоимость не входит.",
    ],
  },

  { type: "heading", level: 3, text: `3. Доставка по Узбекистану — ${formatPrice(regional.price)}` },
  { type: "paragraph", text: "Курьерской службой до двери во все остальные области, 2–5 рабочих дней." },

  { type: "heading", level: 2, text: "Приём товара" },
  {
    type: "paragraph",
    text: "При получении проверьте внешний вид, комплектацию и отсутствие механических повреждений.",
  },
  { type: "contact", text: "Вопросы по доставке — по телефону (номер для примера)", phone: BRAND.phone.label, phoneHref: `tel:${BRAND.phone.tel}` },
];

export const deliveryPromo: DeliveryPromo = {
  image: "/images/promo/home3.png",
  label: "Трубы и фитинги",
  badge: "каталог",
  href: "/catalog/santehnika/truby-i-fitingi",
};

export const deliveryImages: DeliveryImage[] = [
  "/images/promo/home2.png",
  "/images/news/news3.png",
  "/images/promo/home4.png",
  "/images/news/news2.png",
].map((src) => ({ thumb: src, full: src }));
