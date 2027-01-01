import type { NextConfig } from "next";

/** Адрес backend API (без завершающего "/"). Пусто — демо-режим без backend, см. lib/demo/mode.ts. */
const BACKEND_API = (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");

/** Базовая защита браузера: сайт нельзя встроить в чужой iframe, тип файлов не угадывается. */
const SECURITY_HEADERS = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers() {
    return [{ source: '/:path*', headers: SECURITY_HEADERS }];
  },
  // DRF требует завершающий "/" (PATCH /orders/1/) — не даём Next его срезать при проксировании.
  skipTrailingSlashRedirect: true,
  /**
   * Backend отдаётся по http://, а сайт на хостинге — по https://: браузер блокирует такие
   * запросы (mixed content), плюс CORS. Поэтому браузер ходит на свой же /backend-api/*,
   * а сервер Next перенаправляет запрос на backend. Работает на любом компьютере и хостинге.
   */
  rewrites() {
    if (!BACKEND_API) return [];
    return [
      { source: '/backend-api/:path*/', destination: `${BACKEND_API}/:path*/` },
      { source: '/backend-api/:path*', destination: `${BACKEND_API}/:path*` },
    ];
  },
  redirects() {
    return [
      { source: '/o-kompanii', destination: '/about', permanent: true },
      { source: '/kontakty', destination: '/contacts', permanent: true },
      // Навбар и футер ссылаются на /payment, а страница живёт по адресу /oplata.
      { source: '/payment', destination: '/oplata', permanent: true },
      // То же самое для «Вопрос-ответ»: ссылки ведут на /faq, страница — /vopros-otvet.
      { source: '/faq', destination: '/vopros-otvet', permanent: true },
      // Избранное: ссылки в навбаре ведут на /favorites, /izbrannoe — старый адрес.
      { source: '/izbrannoe', destination: '/favorites', permanent: true },
    ];
  },
};

export default nextConfig;
