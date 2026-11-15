"use client";

import { ChangeEvent, useState } from "react";
import { FormField } from "@/components/auth/FormField";
import { phoneInputProps, sanitizePhone } from "@/lib/input";
import { OrderCustomer } from "@/types/order";

/** Узбекский мобильный: +998 и 9 цифр. */
export function isUzPhone(phone: string): boolean {
  return /^\+998\d{9}$/.test(phone);
}

export function isEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

interface CustomerInfoFormProps {
  fields: OrderCustomer;
  onChange: (field: keyof OrderCustomer, value: string) => void;
  submitted: boolean;
  /** Поля заполнены из сохранённых данных — показываем подсказку. */
  prefilled: boolean;
}

export function CustomerInfoForm({ fields, onChange, submitted, prefilled }: CustomerInfoFormProps) {
  const [showCompany, setShowCompany] = useState(Boolean(fields.company));
  const [showComment, setShowComment] = useState(Boolean(fields.comment));

  function handle(field: keyof OrderCustomer) {
    return (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(field, e.target.value);
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-neutral-900">Получатель</h2>
        {prefilled && (
          <p className="mt-1 text-xs text-neutral-500">Мы подставили данные из прошлого раза — проверьте их.</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Ваше имя"
          required
          placeholder="Как вас зовут"
          autoComplete="given-name"
          value={fields.firstName}
          onChange={handle("firstName")}
          error={submitted && !fields.firstName.trim()}
        />
        <FormField
          label="Фамилия"
          required
          placeholder="Введите вашу фамилию"
          autoComplete="family-name"
          value={fields.lastName}
          onChange={handle("lastName")}
          error={submitted && !fields.lastName.trim()}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Номер телефона"
          required
          {...phoneInputProps}
          placeholder="+998 90 123 45 67"
          value={fields.phone}
          onFocus={() => !fields.phone && onChange("phone", "+998")}
          onChange={(e) => onChange("phone", sanitizePhone(e.target.value).slice(0, 13))}
          error={submitted && !isUzPhone(fields.phone)}
        />
        <FormField
          label="Email"
          required
          type="email"
          autoComplete="email"
          placeholder="Для чека и статуса заказа"
          value={fields.email}
          onChange={handle("email")}
          error={submitted && !isEmail(fields.email)}
        />
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {!showCompany && (
          <button type="button" onClick={() => setShowCompany(true)} className="text-blue-600 hover:underline">
            + Покупаю как компания
          </button>
        )}
        {!showComment && (
          <button type="button" onClick={() => setShowComment(true)} className="text-blue-600 hover:underline">
            + Комментарий к заказу
          </button>
        )}
      </div>

      {showCompany && (
        <FormField
          label="Название компании"
          placeholder="Введите название вашей компании"
          autoComplete="organization"
          value={fields.company ?? ""}
          onChange={handle("company")}
        />
      )}

      {showComment && (
        <label className="block">
          <span className="mb-1.5 block text-sm text-neutral-700">Комментарий к заказу:</span>
          <textarea
            placeholder="Например, позвонить за час до доставки"
            rows={3}
            value={fields.comment ?? ""}
            onChange={handle("comment")}
            className="w-full resize-none rounded-lg border border-neutral-300 px-4 py-2.5 text-sm text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-blue-500"
          />
        </label>
      )}
    </div>
  );
}
