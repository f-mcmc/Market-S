# BuildMart — sayt va admin panel

Bitta Next.js loyiha: do'kon sayti (`/`) va admin panel (`/admin`).

```bash
npm install
npm run dev     # http://localhost:3000 va http://localhost:3000/admin
npm run build
```

**BuildMart — o'ylab topilgan do'kon.** Bu o'quv/portfolio loyihasi: kontaktlar, narxlar va sharhlar shartli.
Sahifalar joylashuvi mavjud qurilish mollari do'konlaridan o'rganib yasalgan, matnlar va logotip o'ziniki.

## Demo rejim (backend kerak emas)

`NEXT_PUBLIC_API_URL` bo'sh bo'lsa sayt demo rejimda ishlaydi (`lib/demo/`):

- katalog — `lib/demo/seed.ts` (47 mahsulot), rasmlari `public/images/demo/`;
- savat, buyurtmalar va admin o'zgarishlari — shu brauzerning localStorage'ida, boshqalar ko'rmaydi;
- kirish — istalgan email va parol (parol saqlanmaydi), tasdiqlash kodi formada ko'rsatiladi;
- `/admin` — parolsiz, rol tanlab kirish; "Demoni tiklash" tugmasi hammasini qaytaradi;
- karta bilan to'lov o'chiq (server ham rad etadi).

Haqiqiy backend uchun `.env.example` dan `.env.local` yarating va `NEXT_PUBLIC_API_URL` ni yozing.
Katalogni backendga yuklash: `node scripts/seed-backend.ts`.

## Tuzilma

| Joy | Nima |
|---|---|
| `app/layout.tsx` | Umumiy root: `<html>`, `<body>`, Redux (RTK Query) |
| `app/(site)/` | Sayt sahifalari. Oformleniyasi `components/site/SiteShell.tsx` da (stillar, shapka, footer, savat) |
| `app/admin/` | Admin panel. O'z stillari (`admin.css`), shrifti va provayderlari bor |
| `app/admin/(panel)/` | Kirishdan keyingi sahifalar: sidebar, topbar va rol tekshiruvi (`components/admin/AdminShell.tsx`) |
| `app/api/admin/` | Admin serveri: `auth` (login/sessiya), `fhp` (Fintechhub proxy) |
| `components/ui/` | shadcn komponentlari (base-ui). Sayt va admin uchun umumiy |
| `components/admin/` | Admin bloklari: jadval, forma oynalari, status badge, … |
| `lib/admin/` | Admin: rollar (`rbac.ts`), sessiya, til (uz/ru/en), tema, format |
| `lib/admin/server/` | Faqat server: cookie sessiya, Fintechhub imzosi (`server-only`) |
| `lib/store/api/` | **Yagona API qatlami** (RTK Query): sayt ham, admin ham shu hook'lardan foydalanadi |

Sayt va admin turli root stillarga ega (admin.css ↔ globals.css), shuning uchun ular o'rtasida
`<Link>` emas, oddiy `<a>` (to'liq sahifa yuklanishi) ishlatiladi.

## API

- **Do'kon backendi** (`NEXT_PUBLIC_API_URL`; bo'sh bo'lsa demo rejim): mahsulotlar, kategoriyalar,
  brendlar, savat, buyurtmalar. Endpoint'lar `lib/store/api/*Api.ts` da. Admin ham shularni ishlatadi:
  mahsulot, kategoriya va brend CRUD, buyurtmalar ro'yxati va statusni o'zgartirish (`PATCH /orders/:id/`).
- **Fintechhub-payment** ([hujjat](https://fhp-docs.example.com)): Merchant API har so'rovda
  `Auth: <merchant_user_id>:sha1(timestamp + secret):<timestamp>` talab qiladi. Kalitlar faqat serverda turadi:
  brauzer `/api/admin/fhp` ga murojaat qiladi, imzoni `lib/admin/server/fhp.ts` qo'yadi. Imkoniyatlar: ulanish
  holati, to'lov statusi (payment ID yoki buyurtma raqami bo'yicha), refund, invoice.
  Hook'lari `lib/store/api/adminApi.ts` da.
- **Saytda karta bilan to'lov** (checkout → «Картой на сайте»): karta raqami + muddati → bank SMS-kod yuboradi →
  kod tasdiqlanadi → buyurtma summasi yechiladi (`card_token/request → verify → payment`). Brauzer `/api/pay` ga
  murojaat qiladi (`lib/shop/server/payment.ts`); summa brauzerdan emas, backend'dagi buyurtmadan olinadi, karta
  raqami saqlanmaydi. Muvaffaqiyatli to'lovdan so'ng buyurtma statusi `paid` bo'ladi.
  Fintechhub callback'lari shu saytning o'zida: servis sozlamalarida `prepare_url = /api/pay/prepare`,
  `complete_url = /api/pay/complete` (imzo `FHP_SERVICE_SECRET_KEY` bilan tekshiriladi).
- **Oformit zakaz** (`/checkout`): buyurtmani server yaratadi (`/api/checkout?op=place`,
  `lib/shop/server/checkout.ts`) — narxlar backend'dagi mahsulotlardan, chegirma (promokodlar `PROMO_CODES` da,
  brauzerga chiqmaydi) va yetkazish narxi (`data/checkout-data.ts`, `lib/checkout/pricing.ts`) serverda
  hisoblanadi. Karta uchun summa HMAC bilan imzolanadi va to'lovda tekshiriladi. 30 daqiqada to'lanmagan
  buyurtmalar (`awaiting_payment`) keyingi buyurtmada avtomatik `cancelled` bo'ladi.
  Hududlar — O'zbekiston viloyatlari, valyuta — `lib/currency.ts` (so'm). Ism/email/telefon/manzil
  brauzerda eslab qolinadi (`lib/customerProfile.ts`), chunki backend'da "joriy foydalanuvchi" endpointi yo'q.
  **Cheklov:** backend `POST /orders/` faqat `number/subtotal/total/status/user` saqlaydi — tarkib, manzil va
  mijoz ma'lumotlari serverga yozilmaydi (backend'ga maydon qo'shish kerak).

## Admin panelga kirish

- **Server akkauntlari**: `ADMIN_USERS="login:parol:ROL,…"` + `ADMIN_SESSION_SECRET` (kamida 32 belgi).
  Sessiya HttpOnly imzolangan cookie'da (12 soat). Fintechhub faqat shu akkauntlar bilan ishlaydi.
- **Demo rejim** (backend ham, server akkauntlari ham sozlanmagan): login sahifasida rol tanlanadi, parol kerak emas.
- **Xodimlar** (ro'yxatdan o'tish va Super admin tasdig'i) hozircha brauzer localStorage'ida (mock),
  chunki backendda xodimlar uchun endpoint yo'q.

Rollar: `SUPER_ADMIN`, `MANAGER`, `WAREHOUSE`, `ACCOUNTANT`, `CONTENT` (matritsa: `lib/admin/rbac.ts`). Refund faqat
`SUPER_ADMIN` va `ACCOUNTANT` uchun, server ham tekshiradi.

## Backendda yetishmayotganlar

- Foydalanuvchilar ro'yxati yo'q: "Mijozlar" buyurtmalardagi `user` id bo'yicha yig'iladi.
- Buyurtma tarkibi, yetkazish va mijoz ma'lumotlari API'da saqlanmaydi (`POST /orders/` faqat `number`/`subtotal`/`total`/`user` oladi).
- Fintechhub Shop API callback'lari (`prepare_url` / `complete_url`) do'kon backendida bo'lishi kerak.
  Merchant API'da to'lovlar ro'yxati endpointi yo'q.
