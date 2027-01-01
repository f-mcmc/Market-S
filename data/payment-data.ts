import type { PaymentBlock, PaymentPromoCard, PaymentSubscribeConfig } from "@/types/payment";
import { BRAND } from "@/lib/brand";

/** Контент страницы «Способы оплаты». */

export const paymentTitle = "Способы оплаты";

export const paymentBlocks: PaymentBlock[] = [
  {
    type: "paragraph-lead",
    lead: "Демо-режим. ",
    text: `${BRAND.name} не принимает настоящих платежей: оплата картой на сайте отключена, деньги нигде не списываются.`,
  },

  { type: "heading", text: "При получении" },
  { type: "list", items: ["Наличными", "Банковской картой через терминал у курьера или на кассе пункта выдачи"] },
  { type: "paragraph", text: "Этот способ доступен при оформлении демо-заказа для любого варианта доставки." },

  { type: "heading", text: "Картой на сайте" },
  {
    type: "paragraph",
    text: "В рабочей версии покупатель вводит номер и срок карты, подтверждает платёж кодом из SMS, а сумму заказа рассчитывает и подписывает сервер. Для этого нужны ключи платёжного сервиса, поэтому в демо способ недоступен.",
  },

  { type: "heading", text: "Из чего складывается сумма" },
  { type: "list", items: ["Стоимость товаров", "Минус скидка по промокоду", "Плюс доставка по выбранному тарифу"] },

  { type: "heading", text: "Возврат" },
  {
    type: "paragraph-link",
    text: "Условия возврата товара описаны на странице ",
    linkText: "«Возврат товара и гарантия»",
    href: "/return",
  },
];

/** Две промо-карточки правой колонки. */
export const paymentPromos: PaymentPromoCard[] = [
  { id: "pipes", href: "/catalog/santehnika/truby-i-fitingi", image: "/images/promo/home3.png", title: "Трубы и фитинги", badge: "каталог" },
  { id: "paints", href: "/catalog/stroymaterialy/lakokrasochnye-materialy", image: "/images/promo/home4.png", title: "Лакокрасочные материалы", badge: "каталог" },
];

export const paymentSubscribe: PaymentSubscribeConfig = {
  title: "Подпишитесь на рассылку",
  description: "Скидки, спецпредложения и новости магазина.",
  placeholder: "Email",
  submitLabel: "Подписаться",
  consentText: "Согласен с обработкой персональных данных в соответствии с",
  consentLinkLabel: "политикой конфиденциальности",
  consentLinkHref: "/privacy-policy",
};
