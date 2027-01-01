"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { LoginForm } from "@/components/auth/LoginForm";
import { DeliverySection, type AddressFields } from "@/components/checkout/DeliverySection";
import { PaymentSection } from "@/components/checkout/PaymentSection";
import { cardErrors, emptyCard, type CardInput } from "@/components/checkout/CardFields";
import { CardPaymentDialog } from "@/components/checkout/CardPaymentDialog";
import { CustomerInfoForm, isEmail, isUzPhone } from "@/components/checkout/CustomerInfoForm";
import { OrderSummarySidebar, type CartLine } from "@/components/checkout/OrderSummarySidebar";
import type { ResolvedProduct } from "@/lib/resolveProduct";
import { useProductsByIds } from "@/hooks/useProductsByIds";
import { DEMO_MODE } from "@/lib/demo/mode";
import { baseApi, getCurrentUserId, isAuthenticated, subscribeAuth, useCreateOrderMutation, useGetProductsQuery } from "@/lib/store/api";
import { useAppDispatch } from "@/lib/store/hooks";
import { placeOrder, requestCardToken, type CardTokenInfo } from "@/lib/payment";
import { readCustomerProfile, saveCustomerProfile } from "@/lib/customerProfile";
import { availableMethods, deliveryCost as calcDeliveryCost, discountAmount } from "@/lib/checkout/pricing";
import { formatPrice } from "@/lib/currency";
import { checkoutRegions, deliveryMethodMeta, pickupAddress } from "@/data/checkout-data";
import { useShop } from "@/context/ShopContext";
import { styles } from "@/styles/index.styles";
import type { DeliveryMethod, OrderCustomer, PaymentMethod, SubmittedOrder } from "@/types/order";

const paymentLabels: Record<PaymentMethod, string> = {
  card: "Оплата картой на сайте",
  cash: "Оплата при получении",
};

const initialCustomer: OrderCustomer = {
  firstName: "",
  lastName: "",
  company: "",
  email: "",
  phone: "",
  comment: "",
};

const emptyAddress: AddressFields = { street: "", house: "", apartment: "" };

/** Неоплаченный заказ живёт на сервере 30 минут — переиспользуем его чуть меньше. */
const PENDING_REUSE_MS = 25 * 60 * 1000;
const now = () => Date.now();

interface PendingOrder {
  order: SubmittedOrder;
  payToken: string;
  /** Слепок того, из чего заказ посчитан: изменилось — нужен новый заказ. */
  key: string;
  createdAt: number;
}

/** Оформить заказ можно только после входа — гость видит форму входа и ссылку на регистрацию. */
function CheckoutAuthGate() {
  return (
    <div className="mt-6 grid grid-cols-1 gap-8 rounded-lg border border-neutral-200 p-6 sm:p-8 lg:grid-cols-2">
      <div>
        <h2 className="text-lg font-bold text-neutral-900 sm:text-xl">Войдите, чтобы оформить заказ</h2>
        <p className="mt-2 text-sm text-neutral-500">
          Оформление заказа доступно только зарегистрированным пользователям. Товары в корзине сохранятся.
        </p>
        <div className="mt-5 max-w-sm">
          <LoginForm redirectTo="/checkout" />
        </div>
      </div>
      <div className="flex flex-col justify-center rounded-lg bg-neutral-50 p-6">
        <h3 className="text-base font-bold text-neutral-900">Ещё нет аккаунта?</h3>
        <p className="mt-2 text-sm text-neutral-500">
          Зарегистрируйтесь — это займёт минуту, а в кабинете вы сможете следить за статусом заказов.
        </p>
        <Link
          href="/registraciya"
          className="mt-5 w-fit rounded-lg bg-neutral-900 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-neutral-700"
        >
          Зарегистрироваться
        </Link>
      </div>
    </div>
  );
}

function EmptyCheckoutCart() {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-neutral-200 px-4 py-20 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
        <ShoppingCart size={28} />
      </div>
      <h2 className="mt-5 text-lg font-bold text-neutral-900 sm:text-xl">Ваша корзина пуста</h2>
      <p className="mt-2 max-w-sm text-sm text-neutral-500">
        Чтобы оформить заказ, сначала добавьте товары в корзину из каталога.
      </p>
      <Link
        href="/catalog"
        className="mt-6 whitespace-nowrap rounded-lg bg-blue-600 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-blue-700"
      >
        Перейти в каталог
      </Link>
    </div>
  );
}

export default function CheckoutPage() {
  const { cart, cartLoading, clearCart } = useShop();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [createOrder] = useCreateOrderMutation();
  const { data: catalog = [] } = useGetProductsQuery(undefined, { skip: !DEMO_MODE });

  // Ключуем по отсортированному списку id, а не по cart целиком, чтобы изменение
  // количества не вызывало повторный запрос товаров.
  const idsKey = useMemo(() => Object.keys(cart).sort().join(","), [cart]);

  const productIds = useMemo(() => (idsKey ? idsKey.split(",") : []), [idsKey]);
  const {
    products,
    isLoading: productsLoading,
    errorMessage: productsError,
  } = useProductsByIds(productIds, "Не удалось загрузить товары корзины. Попробуйте обновить страницу.");

  const productMap = useMemo(() => {
    const map: Record<string, ResolvedProduct> = {};
    for (const product of products) map[product.id] = product;
    return map;
  }, [products]);

  const items: CartLine[] = useMemo(
    () =>
      Object.entries(cart).flatMap(([id, qty]) => {
        const product = productMap[id];
        if (!product) return [];
        return [
          {
            id,
            name: product.title,
            price: product.price,
            oldPrice: product.oldPrice,
            image: product.image ?? undefined,
            article: product.article,
            qty,
          },
        ];
      }),
    [cart, productMap]
  );

  const [regionId, setRegionId] = useState("");
  const [city, setCity] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("pickup");
  const [address, setAddress] = useState<AddressFields>(emptyAddress);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliverySlot, setDeliverySlot] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(DEMO_MODE ? "cash" : "card");
  const [card, setCard] = useState<CardInput>(emptyCard);
  const [cardToken, setCardToken] = useState<CardTokenInfo | null>(null);
  const [payDialogOpen, setPayDialogOpen] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingOrder | null>(null);

  const [customer, setCustomer] = useState<OrderCustomer>(initialCustomer);
  const [prefilled, setPrefilled] = useState(false);
  const [consent, setConsent] = useState(false);

  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [discountPercent, setDiscountPercent] = useState(0);

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Токен и сохранённые данные покупателя живут в localStorage — читаем после монтирования
  // (null = ещё не проверили, чтобы не мигать формой входа залогиненному).
  const [authed, setAuthed] = useState<boolean | null>(null);
  useEffect(() => {
    const load = () => {
      setAuthed(isAuthenticated());
      const profile = readCustomerProfile();
      setCustomer((prev) => ({
        ...prev,
        firstName: profile.firstName ?? "",
        lastName: profile.lastName ?? "",
        email: profile.email ?? "",
        phone: profile.phone ?? "",
        company: profile.company ?? "",
      }));
      setPrefilled(Boolean(profile.firstName || profile.phone));
      const saved = profile.address;
      if (saved && checkoutRegions.some((r) => r.id === saved.regionId)) {
        setRegionId(saved.regionId);
        setCity(saved.city);
        setAddress({ street: saved.street, house: saved.house, apartment: saved.apartment });
      }
    };
    void Promise.resolve().then(load);
    // Вход выполняется прямо на этой странице — после него показываем форму заказа.
    return subscribeAuth(load);
  }, []);

  const loading = cartLoading || productsLoading || authed === null;

  function handleRegionChange(nextRegionId: string) {
    setRegionId(nextRegionId);
    setCity("");
    if (!availableMethods(nextRegionId).includes(deliveryMethod)) setDeliveryMethod("pickup");
  }

  function handleAddressChange(field: keyof AddressFields, value: string) {
    setAddress((prev) => ({ ...prev, [field]: value }));
  }

  function handleCustomerChange(field: keyof OrderCustomer, value: string) {
    setCustomer((prev) => ({ ...prev, [field]: value }));
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = discountAmount(subtotal, discountPercent);
  const deliveryCost = calcDeliveryCost(deliveryMethod, subtotal - discount);
  const needsAddress = deliveryMethod !== "pickup";

  const errors = [
    !regionId && "Выберите область",
    !city && "Выберите город",
    needsAddress && !address.street.trim() && "Укажите улицу для доставки",
    needsAddress && !address.house.trim() && "Укажите номер дома",
    deliveryMethod === "courier" && !deliveryDate && "Выберите день доставки",
    deliveryMethod === "courier" && !deliverySlot && "Выберите время доставки",
    ...(paymentMethod === "card" ? cardErrors(card) : []),
    !customer.firstName.trim() && "Заполните поле «Ваше имя»",
    !customer.lastName.trim() && "Заполните поле «Фамилия»",
    !isUzPhone(customer.phone) && "Телефон в формате +998 XX XXX XX XX",
    !isEmail(customer.email) && "Укажите корректный Email",
    !consent && "Вы должны согласиться с обработкой персональных данных",
  ].filter((error): error is string => Boolean(error));

  function resolveAddress() {
    if (deliveryMethod === "pickup") return pickupAddress;
    const regionName = checkoutRegions.find((r) => r.id === regionId)?.name;
    const parts = [
      regionName,
      city,
      address.street.trim(),
      address.house.trim() && `д. ${address.house.trim()}`,
      address.apartment.trim(),
    ];
    return parts.filter(Boolean).join(", ");
  }

  function rememberCustomer() {
    saveCustomerProfile({
      firstName: customer.firstName.trim(),
      lastName: customer.lastName.trim(),
      email: customer.email.trim(),
      phone: customer.phone,
      company: customer.company?.trim(),
      address: { regionId, city, ...address },
    });
  }

  function finish(order: SubmittedOrder) {
    // Состав, адрес и покупатель — только на фронтенде: у POST /orders/ нет для них полей,
    // страница подтверждения читает sessionStorage.
    sessionStorage.setItem("lastOrder", JSON.stringify(order));
    rememberCustomer();
    const user = getCurrentUserId();
    dispatch(
      baseApi.util.invalidateTags([
        { type: "Order", id: "LIST" },
        ...(user != null ? [{ type: "Order" as const, id: user }] : []),
      ])
    );
    clearCart();
    router.push("/order-confirmation");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    if (!isAuthenticated()) {
      setAuthed(false);
      return;
    }
    setSubmitted(true);
    if (errors.length > 0) return;

    setSubmitting(true);
    setPayError(null);
    try {
      const cartItems = items.map((item) => ({ id: item.id, qty: item.qty }));
      const key = JSON.stringify([cartItems, deliveryMethod, regionId, appliedPromoCode, paymentMethod]);
      let order: SubmittedOrder;
      let payToken: string | null = null;

      if (paymentMethod === "card" && pending && pending.key === key && now() - pending.createdAt < PENDING_REUSE_MS) {
        // Тот же заказ уже создан и ждёт оплаты — не плодим дубли.
        order = { ...pending.order, customer, address: resolveAddress() };
        payToken = pending.payToken;
      } else {
        // Сумму считает сервер по актуальным ценам — то же число потом списывается с карты.
        const placed = await placeOrder({
          items: cartItems,
          deliveryMethod,
          regionId,
          paymentMethod,
          promoCode: appliedPromoCode,
          user: getCurrentUserId(),
          ...(DEMO_MODE && {
            demoProducts: catalog
              .filter((p) => String(p.id) in cart)
              .map(({ id, name, price, is_active }) => ({ id, name, price, is_active })),
          }),
        });
        // Сервер демо-режима ничего не хранит: посчитанный им заказ записываем в базу браузера.
        if (DEMO_MODE) {
          await createOrder({
            number: placed.number,
            subtotal: placed.subtotal,
            total: placed.total,
            user: getCurrentUserId() ?? undefined,
          }).unwrap();
        }
        payToken = placed.payToken;
        order = {
          number: placed.number,
          date: new Date().toISOString(),
          items: placed.items,
          subtotal: placed.subtotal,
          discount: placed.discount,
          promoCode: placed.promoCode,
          deliveryCost: placed.deliveryCost,
          total: placed.total,
          deliveryMethod,
          deliveryLabel: deliveryMethodMeta[deliveryMethod].title,
          ...(deliveryMethod === "courier" ? { deliveryDate, deliverySlot } : {}),
          paymentMethod,
          paymentLabel: paymentLabels[paymentMethod],
          customer,
          address: resolveAddress(),
        };
      }

      if (paymentMethod === "cash") {
        finish(order);
        return;
      }

      if (!payToken) throw new Error("Оплата картой временно недоступна");
      setPending({ order, payToken, key, createdAt: pending?.key === key ? pending.createdAt : now() });
      setCardToken(await requestCardToken(card));
      setPayDialogOpen(true);
    } catch (err) {
      setPayError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  function handlePaid(paymentId: number | string) {
    if (!pending) return;
    setPayDialogOpen(false);
    setPending(null);
    finish({ ...pending.order, paid: true, paymentId, paymentLabel: `${paymentLabels.card} — оплачено` });
  }

  return (
    <div className={`${styles.container} py-8 sm:py-12`}>
      <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Оформление заказа" }]} />
      <h1 className="text-2xl font-bold text-neutral-900 sm:text-3xl">Оформление заказа</h1>

      {loading ? (
        <div className="mt-6 rounded-lg border border-neutral-200 px-4 py-20 text-center text-sm text-neutral-500">
          Загрузка корзины...
        </div>
      ) : productsError ? (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-20 text-center text-sm text-red-600">
          {productsError}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6">
          <EmptyCheckoutCart />
        </div>
      ) : !authed ? (
        <CheckoutAuthGate />
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            {payError && (
              <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-600">{payError}</div>
            )}

            {submitted && errors.length > 0 && (
              <div className="space-y-1 rounded-lg border border-dashed border-red-300 bg-red-50 p-4 text-sm text-red-600">
                {errors.map((error) => (
                  <p key={error}>{error}</p>
                ))}
              </div>
            )}

            <section>
              <CustomerInfoForm
                fields={customer}
                onChange={handleCustomerChange}
                submitted={submitted}
                prefilled={prefilled}
              />
            </section>

            <DeliverySection
              regionId={regionId}
              city={city}
              onRegionChange={handleRegionChange}
              onCityChange={setCity}
              method={deliveryMethod}
              onMethodChange={setDeliveryMethod}
              address={address}
              onAddressChange={handleAddressChange}
              deliveryDate={deliveryDate}
              onDeliveryDateChange={setDeliveryDate}
              deliverySlot={deliverySlot}
              onDeliverySlotChange={setDeliverySlot}
              goodsTotal={subtotal - discount}
              submitted={submitted}
            />

            <PaymentSection
              value={paymentMethod}
              onChange={setPaymentMethod}
              card={card}
              onCardChange={(next) => {
                setCard(next);
                setCardToken(null);
              }}
              submitted={submitted}
              disabled={submitting}
            />
          </div>

          <div className="lg:col-span-1">
            <OrderSummarySidebar
              items={items}
              subtotal={subtotal}
              discountPercent={discountPercent}
              deliveryCost={deliveryCost}
              appliedPromoCode={appliedPromoCode}
              onApplyPromo={(code, percent) => {
                setAppliedPromoCode(code);
                setDiscountPercent(percent);
              }}
              onClearPromo={() => {
                setAppliedPromoCode(null);
                setDiscountPercent(0);
              }}
              consent={consent}
              onConsentChange={setConsent}
              submitted={submitted}
              submitting={submitting}
              submitLabel={paymentMethod === "card" ? "Перейти к оплате" : "Оформить заказ"}
            />
          </div>
        </form>
      )}

      {pending && (
        <CardPaymentDialog
          open={payDialogOpen}
          tokenInfo={cardToken}
          card={card}
          orderNumber={pending.order.number}
          payToken={pending.payToken}
          total={formatPrice(pending.order.total)}
          onTokenInfo={setCardToken}
          onPaid={handlePaid}
          onClose={() => setPayDialogOpen(false)}
        />
      )}
    </div>
  );
}
