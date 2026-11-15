"use client";

import { Store, Truck, Package, MapPin } from "lucide-react";
import {
  checkoutRegions,
  deliveryDaysAhead,
  deliveryMethodMeta,
  deliveryTariffs,
  deliveryTimeSlots,
  pickupAddress,
} from "@/data/checkout-data";
import { availableMethods, deliveryCost } from "@/lib/checkout/pricing";
import { formatPrice } from "@/lib/currency";
import type { DeliveryMethod } from "@/types/order";

const methodIcons: Record<DeliveryMethod, typeof Store> = { pickup: Store, courier: Truck, regional: Package };
const methodOrder: DeliveryMethod[] = ["pickup", "courier", "regional"];

export interface AddressFields {
  street: string;
  house: string;
  apartment: string;
}

/** Ближайшие дни доставки курьером, начиная с завтра; воскресенье — выходной. */
export function deliveryDays(from = new Date()): { value: string; label: string }[] {
  const days: { value: string; label: string }[] = [];
  for (let i = 1; days.length < deliveryDaysAhead && i < 15; i += 1) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    if (d.getDay() === 0) continue;
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const label = d.toLocaleDateString("ru-RU", { weekday: "short", day: "numeric", month: "long" });
    days.push({ value, label: i === 1 ? `Завтра, ${label}` : label });
  }
  return days;
}

function costLabel(value: number) {
  return value === 0 ? "Бесплатно" : formatPrice(value);
}

interface DeliverySectionProps {
  regionId: string;
  city: string;
  onRegionChange: (regionId: string) => void;
  onCityChange: (city: string) => void;

  method: DeliveryMethod;
  onMethodChange: (method: DeliveryMethod) => void;

  address: AddressFields;
  onAddressChange: (field: keyof AddressFields, value: string) => void;

  deliveryDate: string;
  onDeliveryDateChange: (date: string) => void;
  deliverySlot: string;
  onDeliverySlotChange: (slot: string) => void;

  /** Сумма товаров после скидки — от неё зависит бесплатная доставка. */
  goodsTotal: number;
  submitted: boolean;
}

const selectClass = (invalid: boolean) =>
  `w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none disabled:bg-neutral-50 disabled:text-neutral-400 ${
    invalid ? "border-red-400 text-red-500" : "border-neutral-300 text-neutral-800 focus:border-blue-500"
  }`;

export function DeliverySection({
  regionId,
  city,
  onRegionChange,
  onCityChange,
  method,
  onMethodChange,
  address,
  onAddressChange,
  deliveryDate,
  onDeliveryDateChange,
  deliverySlot,
  onDeliverySlotChange,
  goodsTotal,
  submitted,
}: DeliverySectionProps) {
  const region = checkoutRegions.find((r) => r.id === regionId);
  const cities = region?.cities ?? [];
  const allowed = availableMethods(regionId);
  const needsAddress = method !== "pickup";
  const days = deliveryDays();
  const courierFreeFrom = deliveryTariffs.courier.freeFrom;

  return (
    <section>
      <h2 className="text-lg font-bold text-neutral-900">Доставка</h2>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <select value={regionId} onChange={(e) => onRegionChange(e.target.value)} className={selectClass(submitted && !regionId)}>
          <option value="">Выберите область</option>
          {checkoutRegions.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>

        <select
          value={city}
          onChange={(e) => onCityChange(e.target.value)}
          disabled={!region}
          className={selectClass(submitted && !city)}
        >
          <option value="">Выберите город</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {methodOrder.map((id) => {
          const meta = deliveryMethodMeta[id];
          const Icon = methodIcons[id];
          const selected = method === id;
          const enabled = allowed.includes(id);
          return (
            <button
              key={id}
              type="button"
              disabled={!enabled}
              onClick={() => onMethodChange(id)}
              className={`flex flex-col items-start gap-2 rounded-lg border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                selected ? "border-blue-500 ring-1 ring-blue-500" : "border-neutral-200 hover:border-neutral-300"
              }`}
            >
              <div className="flex w-full items-center gap-2">
                <span
                  className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
                    selected ? "border-blue-600" : "border-neutral-300"
                  }`}
                >
                  {selected && <span className="size-2 rounded-full bg-blue-600" />}
                </span>
                <Icon size={16} className="text-neutral-500" />
                <span className="text-sm font-semibold text-neutral-900">{meta.title}</span>
              </div>
              <p className="text-xs leading-relaxed text-neutral-500">{meta.description}</p>
              <p className="text-xs font-semibold text-neutral-700">{costLabel(deliveryCost(id, goodsTotal))}</p>

              {id === "pickup" && (
                <div className="mt-1 flex items-start gap-1.5 rounded-md bg-neutral-50 px-2.5 py-2 text-xs text-neutral-600">
                  <MapPin size={14} className="mt-0.5 shrink-0 text-neutral-400" />
                  <span>{pickupAddress}</span>
                </div>
              )}
              {!enabled && (
                <p className="text-xs text-neutral-500">
                  {id === "courier" ? "Только по Ташкенту и области" : "Для Ташкента — курьер магазина"}
                </p>
              )}
            </button>
          );
        })}
      </div>

      {needsAddress && (
        <div className="mt-4 space-y-4 rounded-lg border border-neutral-200 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-xs text-neutral-700">Улица / махалля *:</span>
              <input
                value={address.street}
                onChange={(e) => onAddressChange("street", e.target.value)}
                placeholder="Например, ул. Амира Темура"
                autoComplete="address-line1"
                className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none ${
                  submitted && !address.street.trim()
                    ? "border-red-400 placeholder:text-red-400"
                    : "border-neutral-300 text-neutral-800 placeholder:text-neutral-400 focus:border-blue-500"
                }`}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs text-neutral-700">Дом *:</span>
              <input
                value={address.house}
                onChange={(e) => onAddressChange("house", e.target.value)}
                placeholder="Номер дома"
                className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none ${
                  submitted && !address.house.trim()
                    ? "border-red-400 placeholder:text-red-400"
                    : "border-neutral-300 text-neutral-800 placeholder:text-neutral-400 focus:border-blue-500"
                }`}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs text-neutral-700">Квартира / ориентир:</span>
              <input
                value={address.apartment}
                onChange={(e) => onAddressChange("apartment", e.target.value)}
                placeholder="Кв., подъезд, ориентир"
                className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-blue-500"
              />
            </label>
          </div>

          {method === "courier" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs text-neutral-700">День доставки *:</span>
                <select
                  value={deliveryDate}
                  onChange={(e) => onDeliveryDateChange(e.target.value)}
                  className={selectClass(submitted && !deliveryDate)}
                >
                  <option value="">Выберите день</option>
                  {days.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs text-neutral-700">Время *:</span>
                <select
                  value={deliverySlot}
                  onChange={(e) => onDeliverySlotChange(e.target.value)}
                  className={selectClass(submitted && !deliverySlot)}
                >
                  <option value="">Выберите время</option>
                  {deliveryTimeSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>
      )}

      <p className="mt-3 text-xs text-neutral-500">
        Стоимость доставки:{" "}
        <span className="font-semibold text-neutral-700">{costLabel(deliveryCost(method, goodsTotal))}</span>
        {method === "courier" && courierFreeFrom != null && deliveryCost(method, goodsTotal) > 0 && (
          <> · бесплатно от {formatPrice(courierFreeFrom)}</>
        )}
      </p>
    </section>
  );
}
