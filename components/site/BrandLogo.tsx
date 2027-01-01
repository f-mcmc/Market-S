import { BRAND } from "@/lib/brand";

/** Знак: кирпичная кладка под крышей. */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="11" fill="#2563eb" />
      <path d="M9 22 24 10l15 12" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="11" y="26" width="15" height="5.5" rx="1.4" fill="#fff" />
      <rect x="28.5" y="26" width="8.5" height="5.5" rx="1.4" fill="#fbbf24" />
      <rect x="11" y="34" width="8.5" height="5.5" rx="1.4" fill="#fbbf24" />
      <rect x="22" y="34" width="15" height="5.5" rx="1.4" fill="#fff" />
    </svg>
  );
}

export function BrandLogo() {
  return (
    <span className="flex items-center gap-2 2xl:gap-3">
      <BrandMark className="size-9 shrink-0 2xl:size-12" />
      <span className="text-xl font-extrabold leading-none tracking-tight text-neutral-900 2xl:text-[28px]">
        Build<span className="text-blue-600">Mart</span>
        <span className="sr-only"> — {BRAND.tagline}</span>
      </span>
    </span>
  );
}
