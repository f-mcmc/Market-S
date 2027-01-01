import type {
  ConsultFormConfig,
  ContactDepartment,
  ContactRegionsBlock,
  ContactRequisites,
  ContactsCard,
  ContactsMap,
} from "@/types/contacts";
import { BRAND } from "@/lib/brand";

/**
 * Контент страницы «Контакты». Магазин вымышленный: адрес и телефоны заведомо
 * ненастоящие, карта показывает просто центр Ташкента.
 */

/** Заголовок H1 и последняя крошка. */
export const contactsTitle = "Контакты";

export const contactsMap: ContactsMap = {
  embedUrl:
    "https://www.openstreetmap.org/export/embed.html?bbox=69.2200%2C41.2900%2C69.3400%2C41.3350&layer=mapnik",
  title: "Карта: центр Ташкента (у демо-магазина нет настоящего адреса)",
};

export const contactsCard: ContactsCard = {
  legalName: `${BRAND.name} — демо-магазин`,
  address: {
    postalCode: "000000",
    region: "Узбекистан",
    locality: "г. Ташкент",
    street: "ул. Примерная, 1 (вымышленный адрес)",
  },
  phone: BRAND.phone,
  email: BRAND.email,
  schedule: {
    label: BRAND.hours,
    note: "Без перерыва и выходных",
    machine: "Mo-Su 08:00-18:00",
  },
  callButtonLabel: "Написать нам",
};

/** Карточки отделов под картой. */
export const contactDepartments: ContactDepartment[] = [
  { id: "sales", title: "Отдел продаж:", phone: { label: "+998 00 000-00-01", tel: "+998000000001" } },
  { id: "delivery", title: "Отдел доставки:", phone: { label: "+998 00 000-00-02", tel: "+998000000002" } },
  { id: "returns", title: "Возврат и гарантия:", phone: { label: "+998 00 000-00-03", tel: "+998000000003" } },
  { id: "wholesale", title: "Оптовый отдел:", phone: { label: "+998 00 000-00-04", tel: "+998000000004" } },
];

export const contactRequisites: ContactRequisites = {
  title: "О реквизитах:",
  text:
    `${BRAND.name} — учебный проект, а не юридическое лицо, поэтому реквизитов и расчётного счёта у магазина нет. ` +
    "Телефоны и адрес на этой странице показаны для примера.",
};

const region = (id: string, city: string, address: string) => ({
  id,
  city,
  address,
  phone: BRAND.phone,
  email: BRAND.email,
});

export const contactRegions: ContactRegionsBlock = {
  title: "Пункты выдачи (пример):",
  items: [
    region("tashkent", "Ташкент", "ул. Примерная, 1"),
    region("samarkand", "Самарканд", "ул. Примерная, 2"),
    region("bukhara", "Бухара", "ул. Примерная, 3"),
    region("fergana", "Фергана", "ул. Примерная, 4"),
    region("namangan", "Наманган", "ул. Примерная, 5"),
    region("nukus", "Нукус", "ул. Примерная, 6"),
  ],
};

export const consultForm: ConsultFormConfig = {
  titleLine1: "У вас есть вопросы?",
  titleLine2: "С радостью ответим на них!",
  fields: [
    { name: "name", label: "Ваше имя", placeholder: "Введите ваше имя", required: true },
    { name: "phone", label: "Номер телефона", placeholder: "+998 __ ___ __ __", required: true },
    { name: "message", label: "Текст сообщения", placeholder: "Введите ваш вопрос", required: true },
  ],
  submitLabel: "Отправить",
  consentText: "Согласен с обработкой персональных данных в соответствии с",
  consentLinkLabel: "политикой конфиденциальности",
  consentLinkHref: "/privacy-policy",
};
