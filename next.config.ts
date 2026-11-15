import type { NextConfig } from "next";

/** Настоящий адрес backend API (без завершающего "/"). Браузер к нему напрямую не ходит — см. rewrites ниже. */
const BACKEND_API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  // DRF требует завершающий "/" (PATCH /orders/1/) — не даём Next его срезать при проксировании.
  skipTrailingSlashRedirect: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'unsplash.com',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: 'www.stroiopttorg.ru',
        pathname: '**',
      },
    ],
  },
  /**
   * Навбар и футер ссылаются на /about и /contacts, а у эталонного сайта те же
   * страницы живут по адресам /o-kompanii и /kontakty. Держим оба адреса рабочими:
   * ссылки внутри приложения не трогаем, а «оригинальные» URL уводим редиректом,
   * чтобы не заводить вторую копию страницы.
   */
  /**
   * Backend отдаётся по http://, а сайт на хостинге — по https://: браузер блокирует такие
   * запросы (mixed content), плюс CORS. Поэтому браузер ходит на свой же /backend-api/*,
   * а сервер Next перенаправляет запрос на backend. Работает на любом компьютере и хостинге.
   */
  rewrites() {
    return [
      { source: '/backend-api/:path*/', destination: `${BACKEND_API}/:path*/` },
      { source: '/backend-api/:path*', destination: `${BACKEND_API}/:path*` },
    ];
  },
  redirects() {
    return [
      { source: '/o-kompanii', destination: '/about', permanent: true },
      { source: '/kontakty', destination: '/contacts', permanent: true },
      // Навбар и футер ссылаются на /payment, а страница живёт по адресу оригинала.
      { source: '/payment', destination: '/oplata', permanent: true },
      // То же самое для «Вопрос-ответ»: ссылки ведут на /faq, страница — /vopros-otvet.
      { source: '/faq', destination: '/vopros-otvet', permanent: true },
      // Избранное: ссылки в навбаре ведут на /favorites, у оригинала адрес /izbrannoe.
      { source: '/izbrannoe', destination: '/favorites', permanent: true },
    ];
  },
};

export default nextConfig;
