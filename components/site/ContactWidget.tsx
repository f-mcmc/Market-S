"use client";

import { useEffect, useState, type ReactNode } from "react";
import { BRAND } from "@/lib/brand";
import { FileText, MessagesSquare, X } from "lucide-react";

/**
 * Плавающая кнопка связи в левом нижнем углу.
 * По нажатию раскрывается столбик каналов: форма обратной связи, звонок.
 */

interface Channel {
  label: string;
  href: string;
  external: boolean;
  className: string;
  icon: ReactNode;
}

const channels: Channel[] = [
  {
    label: "Обратная связь",
    href: "/contacts#consult",
    external: false,
    className: "bg-[#0070bf]",
    icon: <FileText className="h-5 w-5" />,
  },
  {
    label: "Позвонить консультанту",
    href: `tel:${BRAND.phone.tel}`,
    external: false,
    className: "bg-[#0070bf]",
    icon: <MessagesSquare className="h-5 w-5" />,
  },
];

export default function ContactWidget() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="fixed bottom-4 left-4 z-50 flex flex-col items-center gap-3 sm:bottom-[50px] sm:left-[50px]">
      <ul
        className={`flex flex-col items-center gap-3 transition-all duration-300 ${
          open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
        aria-hidden={!open}
      >
        {channels.map((channel) => (
          <li key={channel.label} className="group relative">
            <a
              href={channel.href}
              target={channel.external ? "_blank" : undefined}
              rel={channel.external ? "noopener noreferrer" : undefined}
              aria-label={channel.label}
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              className={`flex h-12 w-12 items-center justify-center rounded-full text-white shadow-md transition-transform hover:scale-110 ${channel.className}`}
            >
              {channel.icon}
            </a>
            <span className="pointer-events-none absolute left-full top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 opacity-0 shadow-md transition-opacity group-hover:opacity-100">
              {channel.label}
            </span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? "Закрыть" : "Связаться с нами"}
        className={`relative flex h-[60px] w-[60px] items-center justify-center rounded-full shadow-lg transition-colors ${
          open ? "bg-neutral-200 text-white" : "bg-[#0070bf] text-white"
        }`}
      >
        {!open && <span className="absolute inset-0 animate-ping rounded-full bg-[#0070bf]/40" aria-hidden />}
        {open ? (
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-300">
            <X className="h-6 w-6" strokeWidth={3} />
          </span>
        ) : (
          <MessagesSquare className="relative h-7 w-7" />
        )}
      </button>
    </div>
  );
}
