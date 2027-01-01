"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { AccountTab, DeliveryAddress, UserProfile } from "@/types/account";
import { checkoutRegions } from "@/data/checkout-data";
import { readCustomerProfile, type CustomerProfile } from "@/lib/customerProfile";
import { skipToken } from "@reduxjs/toolkit/query";
import { useGetUserOrdersQuery } from "@/lib/store/api";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { OverviewPanel } from "@/components/account/OverviewPanel";
import { OrdersPanel } from "@/components/account/OrdersPanel";
import { ProfileForm } from "@/components/account/ProfileForm";
import { AddressPanel } from "@/components/account/AddressPanel";
import { ChangePasswordForm } from "@/components/account/ChangePasswordForm";
import { FavoritesPanel } from "@/components/account/FavoritesPanel";
import { clearAuthTokens, getCurrentUserId, isAuthenticated } from "@/lib/store/api";

/** Данные кабинета: профиля на backend нет, берём введённое при регистрации и заказе. */
function toAccountData(profile: CustomerProfile): { user: UserProfile; address: DeliveryAddress | null } {
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(" ");
  const region = checkoutRegions.find((r) => r.id === profile.address?.regionId)?.name;
  const user = {
    firstName: profile.firstName || "покупатель",
    fullName: fullName || "—",
    email: profile.email ?? "",
    phone: profile.phone || "—",
    region: region ?? "—",
  };
  const { city, street, house, apartment } = profile.address ?? {};
  const address = street
    ? { ...user, address: [region, city, street, house && `д. ${house}`, apartment].filter(Boolean).join(", ") }
    : null;
  return { user, address };
}

export function AccountDashboard() {
  const [tab, setTab] = useState<AccountTab>("overview");
  const router = useRouter();

  // Заказы — с бэкенда (GET /orders/), отобранные по id пользователя из JWT.
  // Читаем id в эффекте, а не при рендере: на сервере токена нет.
  const [userId, setUserId] = useState<number | null>(null);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  useEffect(() => {
    void Promise.resolve().then(() => {
      setUserId(getCurrentUserId());
      setProfile(readCustomerProfile());
    });
  }, []);
  const ordersQuery = useGetUserOrdersQuery(userId ?? skipToken);
  const orders = ordersQuery.data ?? [];
  const ordersEmptyText = ordersQuery.isError
    ? "Не удалось загрузить заказы. Попробуйте обновить страницу."
    : ordersQuery.isLoading
      ? "Загрузка заказов..."
      : undefined;

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/my-account");
    }
  }, [router]);

  const { user, address } = toAccountData(profile ?? {});

  function handleLogout() {
    clearAuthTokens();
    router.push("/my-account");
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
      <AccountSidebar active={tab} onSelect={setTab} onLogout={handleLogout} />

      <div>
        {tab === "overview" && (
          <OverviewPanel
            user={user}
            recentOrders={orders.slice(0, 5)}
            emptyText={ordersEmptyText}
            onSelect={setTab}
            onLogout={handleLogout}
          />
        )}
        {tab === "orders" && <OrdersPanel orders={orders} emptyText={ordersEmptyText} onSelect={setTab} onLogout={handleLogout} />}
        {tab === "profile" && <ProfileForm user={user} />}
        {tab === "address" && <AddressPanel address={address} />}
        {tab === "favorites" && <FavoritesPanel />}
        {tab === "password" && <ChangePasswordForm />}
      </div>
    </div>
  );
}
