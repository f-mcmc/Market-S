/**
 * Данные покупателя для автозаполнения оформления заказа.
 *
 * У backend нет эндпоинта «текущий пользователь», поэтому запоминаем то, что человек
 * сам ввёл: email — при входе, имя и фамилию — при регистрации, телефон и адрес —
 * после первого заказа. Хранится только в этом браузере (localStorage).
 */

export interface SavedAddress {
  regionId: string;
  city: string;
  street: string;
  house: string;
  apartment: string;
}

export interface CustomerProfile {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  company?: string;
  address?: SavedAddress;
}

const KEY = "mini19:customer_profile";

export function readCustomerProfile(): CustomerProfile {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    const data = raw ? (JSON.parse(raw) as unknown) : null;
    return data && typeof data === "object" ? (data as CustomerProfile) : {};
  } catch {
    return {};
  }
}

/** Сливает с уже сохранённым; пустые строки не затирают известные значения. */
export function saveCustomerProfile(patch: CustomerProfile): void {
  if (typeof window === "undefined") return;
  const clean = Object.fromEntries(
    Object.entries(patch).filter(([, v]) => v !== undefined && v !== null && v !== ""),
  ) as CustomerProfile;
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...readCustomerProfile(), ...clean }));
  } catch {
    // Приватный режим / квота — автозаполнение просто не сработает.
  }
}

/** Если вошёл другой человек (другой email) — старые данные не подставляем. */
export function rememberLoginEmail(email: string): void {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return;
  const current = readCustomerProfile();
  if (current.email && current.email.toLowerCase() !== normalized) {
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }
  saveCustomerProfile({ email: normalized });
}
