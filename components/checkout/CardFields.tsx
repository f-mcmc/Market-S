"use client";

import { CreditCard } from "lucide-react";

export interface CardInput {
  number: string; // только цифры
  expiry: string; // только цифры, MMYY
}

export const emptyCard: CardInput = { number: "", expiry: "" };

/** Ошибки полей карты (пустой список — всё верно). */
export function cardErrors(card: CardInput): string[] {
  const errors: string[] = [];
  if (card.number.length !== 16) errors.push("Введите 16 цифр номера карты");
  if (card.expiry.length !== 4) {
    errors.push("Укажите срок действия карты (ММ/ГГ)");
  } else {
    const month = Number(card.expiry.slice(0, 2));
    const year = 2000 + Number(card.expiry.slice(2));
    const now = new Date();
    if (month < 1 || month > 12) errors.push("Неверный месяц в сроке действия карты");
    else if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
      errors.push("Срок действия карты истёк");
    }
  }
  return errors;
}

export function cardBrand(number: string): string | null {
  if (number.startsWith("8600") || number.startsWith("5614")) return "Uzcard";
  if (number.startsWith("9860")) return "Humo";
  if (number.startsWith("4")) return "Visa";
  if (/^5[1-5]/.test(number) || /^2[2-7]/.test(number)) return "Mastercard";
  return null;
}

const formatNumber = (digits: string) => digits.replace(/(\d{4})(?=\d)/g, "$1 ");
const formatExpiry = (digits: string) => (digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);

interface CardFieldsProps {
  value: CardInput;
  onChange: (value: CardInput) => void;
  submitted: boolean;
  disabled?: boolean;
}

export function CardFields({ value, onChange, submitted, disabled }: CardFieldsProps) {
  const brand = cardBrand(value.number);
  const numberInvalid = submitted && value.number.length !== 16;
  const expiryInvalid = submitted && cardErrors({ ...value, number: "0".repeat(16) }).length > 0;
  const inputClass = (invalid: boolean) =>
    `w-full rounded-lg border bg-white px-3 py-2.5 text-sm tracking-wide text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:border-blue-500 disabled:bg-neutral-50 ${
      invalid ? "border-red-400 ring-1 ring-red-400" : "border-neutral-300"
    }`;

  return (
    <div className="mt-4 max-w-md rounded-lg border border-neutral-200 bg-neutral-50 p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-neutral-800">
        <CreditCard size={18} className="text-blue-600" />
        Данные карты
      </div>

      <label className="mt-3 block text-xs font-medium text-neutral-600">
        Номер карты
        <div className="relative mt-1">
          <input
            type="text"
            inputMode="numeric"
            autoComplete="cc-number"
            name="cc-number"
            placeholder="0000 0000 0000 0000"
            maxLength={19}
            disabled={disabled}
            value={formatNumber(value.number)}
            onChange={(e) => onChange({ ...value, number: e.target.value.replace(/\D/g, "").slice(0, 16) })}
            className={`${inputClass(numberInvalid)} pr-24`}
          />
          {brand && (
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-bold text-neutral-500">
              {brand}
            </span>
          )}
        </div>
      </label>

      <label className="mt-3 block w-32 text-xs font-medium text-neutral-600">
        Срок действия
        <input
          type="text"
          inputMode="numeric"
          autoComplete="cc-exp"
          name="cc-exp"
          placeholder="ММ/ГГ"
          maxLength={5}
          disabled={disabled}
          value={formatExpiry(value.expiry)}
          onChange={(e) => onChange({ ...value, expiry: e.target.value.replace(/\D/g, "").slice(0, 4) })}
          className={`${inputClass(expiryInvalid)} mt-1`}
        />
      </label>

      <p className="mt-3 text-xs text-neutral-500">
        После нажатия «Оформить заказ» банк отправит SMS-код на номер, привязанный к карте. Данные карты не
        сохраняются на сайте.
      </p>
    </div>
  );
}
