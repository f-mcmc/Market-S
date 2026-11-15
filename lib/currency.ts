/**
 * Валюта магазина. Оплата идёт через Fintechhub (Узбекистан) — списание в сумах,
 * поэтому и цены показываем в сумах. Сменить валюту — только здесь.
 */
export const CURRENCY = "сум";

export function formatPrice(value: number): string {
  return `${Math.round(value).toLocaleString("ru-RU")} ${CURRENCY}`;
}
