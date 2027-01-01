"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ChevronDown, Send } from "lucide-react";
import { BrandLogo } from "@/components/site/BrandLogo";
import { BRAND } from "@/lib/brand";
import { useSubscribeToNewsletterMutation } from "@/lib/store/api";
import { styles } from "@/styles/index.styles";

const infoLinks = [
  ["О магазине", "/about"],
  ["Оплата", "/oplata"],
  ["Доставка", "/dostavka"],
  ["Возврат", "/return"],
  ["Отзывы", "/reviews"],
];

const infoLinksSecond = [
  ["Вопрос-ответ", "/vopros-otvet"],
  ["Новости", "/novosti"],
  ["Контакты", "/contacts"],
  ["Вход \\ Регистрация", "/my-account"],
  ["Все акции", "/stocks"],
];

const catalogLinks = [
  ["Электроинструмент", "/catalog/elektroinstrument"],
  ["Ручной инструмент", "/catalog/ruchnoy-instrument"],
  ["Стройматериалы", "/catalog/stroymaterialy"],
  ["Сантехника", "/catalog/santehnika"],
  ["Электрика", "/catalog/elektrika"],
  ["Сад и огород", "/catalog/sad-i-ogorod"],
];

// Каталог в 3 колонки (desktop)
const catalogColumnsDesktop = [catalogLinks.slice(0, 2), catalogLinks.slice(2, 4), catalogLinks.slice(4)];

/** Вместо реквизитов: магазин вымышленный. */
function DemoNotice() {
  return (
    <p>
      © 2026 {BRAND.name}. Демонстрационный проект: товары и цены условные, заказы не выполняются, оплата не
      принимается.
    </p>
  );
}

function Logo() {
  return (
    <Link href="/" className="flex items-center">
      <BrandLogo />
    </Link>
  );
}

function SubscribeForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [subscribe, { isLoading }] = useSubscribeToNewsletterMutation();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const result = await subscribe({ email: email.trim() });
    setMessage(result.data?.message ?? "Не удалось оформить подписку. Попробуйте ещё раз.");
    if (result.data?.ok) setEmail("");
  }

  return (
    <div className="w-full sm:min-w-72">
      <form
        onSubmit={handleSubmit}
        className="flex w-full items-center overflow-hidden rounded border border-neutral-300 bg-white"
      >
        <input
          type="email"
          required
          aria-label="Email для рассылки"
          placeholder="Ваш email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full min-w-0 bg-transparent px-4 py-2.5 text-sm placeholder:text-neutral-400 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Подписаться"
          disabled={isLoading}
          className="flex shrink-0 items-center justify-center bg-blue-600 px-4 py-2.5 text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
        >
          <Send size={16} />
        </button>
      </form>
      {message && (
        <p role="status" className="mt-2 text-xs text-neutral-600">
          {message}
        </p>
      )}
    </div>
  );
}

function AccordionSection({
  title,
  children,
  defaultOpen = false,
}: {
  title: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-neutral-200">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between py-4 text-left text-base font-semibold text-neutral-900"
      >
        {title}
        <ChevronDown
          size={18}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && <div className="pb-4">{children}</div>}
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-neutral-50 font-sans text-sm md:bg-white">
      {/* ================= MOBILE (< md) ================= */}
      <div className="block px-4 py-6 md:hidden">
        <div className="flex items-start justify-between gap-3">
          <Logo />
          <div className="text-right text-xs text-neutral-600">
            <div>Email:</div>
            <a href={`mailto:${BRAND.email}`} className="text-blue-600 hover:underline">
              {BRAND.email}
            </a>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="text-xs text-neutral-600">
            <a href={`tel:${BRAND.phone.tel}`} className="block text-base font-semibold text-neutral-900">
              {BRAND.phone.label}
            </a>
            <div>{BRAND.hours}</div>
          </div>
          <Link href="/contacts#consult" className="whitespace-nowrap rounded border border-red-500 px-3 py-2 text-xs font-medium text-red-500 hover:bg-red-500 hover:text-white">
              НАПИСАТЬ НАМ
            </Link>
        </div>

        <div className="mt-4 border-t border-neutral-200">
          <AccordionSection title="Информация" defaultOpen>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              {[...infoLinks, ...infoLinksSecond].map(([label, href]) => (
                <Link key={href} href={href} className="text-neutral-600 hover:text-blue-600">
                  {label}
                </Link>
              ))}
            </div>
          </AccordionSection>

          <AccordionSection title="Каталог">
            <div className="grid grid-cols-1 gap-y-2">
              {catalogLinks.map(([label, href]) => (
                <Link key={href} href={href} className="text-neutral-600 hover:text-blue-600">
                  {label}
                </Link>
              ))}
            </div>
          </AccordionSection>
        </div>

        <p className="mt-6 text-sm font-medium text-neutral-900">
          Подпишитесь на рассылку и будьте в курсе!
        </p>
        <div className="mt-3">
          <SubscribeForm />
        </div>

        <div className="mt-6 border-t border-neutral-200 pt-4 text-xs text-neutral-500">
          <DemoNotice />
          <Link href="/privacy-policy" className="mt-2 inline-block hover:text-blue-600 hover:underline">
            Политика конфиденциальности
          </Link>
        </div>
      </div>


      {/* ================= TABLET (md - lg) ================= */}
      <div className="hidden md:block lg:hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 px-4 py-6">
          <Logo />
          <div className="text-xs text-neutral-600">
            <div>Email:</div>
            <a href={`mailto:${BRAND.email}`} className="text-blue-600 hover:underline">
              {BRAND.email}
            </a>
          </div>
          <div className="text-xs text-neutral-600">
            <a href={`tel:${BRAND.phone.tel}`} className="block text-base font-semibold text-neutral-900">
              {BRAND.phone.label}
            </a>
            <div>{BRAND.hours}</div>
          </div>
          <Link href="/contacts#consult" className="whitespace-nowrap rounded border border-red-500 px-3 py-2 text-xs font-medium text-red-500 hover:bg-red-500 hover:text-white">
              НАПИСАТЬ НАМ
            </Link>
        </div>

        <div className="grid grid-cols-2 gap-8 px-4 py-8">
          <div>
            <h3 className="mb-3 text-sm font-semibold text-neutral-900">Информация</h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2">
              {[...infoLinks, ...infoLinksSecond].map(([label, href]) => (
                <Link key={href} href={href} className="text-neutral-600 hover:text-blue-600">
                  {label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-neutral-900">Каталог</h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2">
              {catalogLinks.map(([label, href]) => (
                <Link key={href} href={href} className="text-neutral-600 hover:text-blue-600">
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-neutral-200 px-4 py-6">
          <p className="mb-3 text-sm font-medium text-neutral-900">
            Подпишитесь на рассылку и будьте в курсе!
          </p>
          <div className="max-w-md">
            <SubscribeForm />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 px-4 py-4 text-xs text-neutral-500">
          <div>
            <DemoNotice />
          </div>
          <div className="flex items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-blue-600 hover:underline">
              Политика конфиденциальности
            </Link>
          </div>
        </div>
      </div>

      {/* ================= DESKTOP (lg+) ================= */}
      <div className="hidden lg:block">
        <div className={`${styles.container} flex flex-wrap items-center justify-between gap-6 border-b border-neutral-200 py-6`}>
          <Logo />

          <div className="text-xs text-neutral-600">{BRAND.tagline}</div>

          <div className="text-xs text-neutral-600">
            <div>Email:</div>
            <a href={`mailto:${BRAND.email}`} className="text-blue-600 hover:underline">
              {BRAND.email}
            </a>
          </div>

          <div className="text-xs text-neutral-600">
            <a href={`tel:${BRAND.phone.tel}`} className="text-base font-semibold text-neutral-900">
              {BRAND.phone.label}
            </a>
            <div>{BRAND.hours}</div>
          </div>


          <Link href="/contacts#consult" className="whitespace-nowrap rounded border border-red-500 px-3 py-2 text-xs font-medium text-red-500 transition-colors hover:bg-red-500 hover:text-white">
              НАПИСАТЬ НАМ
            </Link>
        </div>

        <div className={`${styles.container} grid grid-cols-6 gap-8 py-8`}>
          <div>
            <h3 className="mb-3 text-sm font-semibold text-neutral-900">Информация</h3>
            <ul className="space-y-2">
              {infoLinks.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-neutral-600 hover:text-blue-600">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-transparent select-none">.</h3>
            <ul className="space-y-2">
              {infoLinksSecond.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-neutral-600 hover:text-blue-600">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-neutral-900">Каталог</h3>
            <ul className="space-y-2">
              {catalogColumnsDesktop[0].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-neutral-600 hover:text-blue-600">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-transparent select-none">.</h3>
            <ul className="space-y-2">
              {catalogColumnsDesktop[1].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-neutral-600 hover:text-blue-600">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2">
            <h3 className="mb-3 text-sm font-semibold text-transparent select-none">.</h3>
            <ul className="space-y-2">
              {catalogColumnsDesktop[2].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-neutral-600 hover:text-blue-600">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={`${styles.container} flex flex-wrap items-center justify-between gap-6 border-t border-neutral-200 py-6`}>
          <p className="text-sm text-neutral-600">
            Попробуйте промокод <strong className="text-neutral-900">BUILD10</strong> при оформлении заказа
          </p>

          <div className="flex items-center gap-4">
            <span className="shrink-0 text-sm font-medium leading-tight text-neutral-900">
              Подпишитесь на рассылку
              <br />и будьте в курсе!
            </span>
            <SubscribeForm />
          </div>
        </div>

        <div className={`${styles.container} flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 py-4 text-xs text-neutral-500`}>
          <div>
            <DemoNotice />
          </div>
          <div className="flex items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-blue-600 hover:underline">
              Политика конфиденциальности
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
