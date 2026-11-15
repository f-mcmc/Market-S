"use client";

import { PaymentMethod } from "@/types/order";
import { CardFields, type CardInput } from "./CardFields";

const paymentOptions: { id: PaymentMethod; label: string; terms?: string }[] = [
  { id: "card", label: "Картой на сайте" },
  { id: "cash", label: "Наличными или картой при получении" },
];

interface PaymentSectionProps {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  card: CardInput;
  onCardChange: (card: CardInput) => void;
  submitted: boolean;
  disabled?: boolean;
}

export function PaymentSection({ value, onChange, card, onCardChange, submitted, disabled }: PaymentSectionProps) {
  return (
    <section>
      <h2 className="text-lg font-bold text-neutral-900">Оплата</h2>
      <div className="mt-4 space-y-3">
        {paymentOptions.map((option) => (
          <label
            key={option.id}
            className="flex cursor-pointer items-center gap-3 text-sm text-neutral-700"
          >
            <input
              type="radio"
              name="payment-method"
              checked={value === option.id}
              onChange={() => onChange(option.id)}
              className="size-4 accent-blue-600"
            />
            <span>
              {option.label}
              {option.terms && (
                <>
                  {" "}
                  <span className="text-blue-600 underline-offset-2 hover:underline">
                    {option.terms}
                  </span>
                </>
              )}
            </span>
          </label>
        ))}
      </div>
      {value === "card" && <CardFields value={card} onChange={onCardChange} submitted={submitted} disabled={disabled} />}
    </section>
  );
}
