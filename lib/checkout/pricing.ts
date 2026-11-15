import { checkoutRegions, deliveryTariffs } from "@/data/checkout-data";
import type { DeliveryMethod } from "@/types/order";

/**
 * Стоимость доставки — общая для страницы оформления (показ) и сервера (расчёт суммы,
 * которую реально списываем), чтобы цифры не расходились.
 */

export function regionZone(regionId: string): "capital" | "regions" | null {
  return checkoutRegions.find((r) => r.id === regionId)?.zone ?? null;
}

/** Способы доставки, доступные для области: курьер магазина — только по Ташкенту. */
export function availableMethods(regionId: string): DeliveryMethod[] {
  const zone = regionZone(regionId);
  if (zone === "capital") return ["pickup", "courier"];
  if (zone === "regions") return ["pickup", "regional"];
  return ["pickup", "courier", "regional"];
}

export function deliveryCost(method: DeliveryMethod, subtotalAfterDiscount: number): number {
  const tariff = deliveryTariffs[method];
  if (tariff.freeFrom != null && subtotalAfterDiscount >= tariff.freeFrom) return 0;
  return tariff.price;
}

export function discountAmount(subtotal: number, percent: number): number {
  return Math.round((subtotal * percent) / 100);
}
