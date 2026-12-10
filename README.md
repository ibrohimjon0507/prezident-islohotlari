# Islohotdan natijaga — Next.js

"Prezident islohotlarining 10 yilligi" sayti. Next.js 15 (App Router) + React 19 + TypeScript.
Dizayn boʻyicha noldan kod bilan yozilgan: bezaklar, ikonkalar, xarita, kitob muqovalari va
siluet — vektor (SVG), matnlar — haqiqiy matn. Shuning uchun sayt istalgan ekranda tiniq.

## Ishga tushirish

```bash
npm install
npm run dev        # http://localhost:3000
```

## Admin panel — `/admin`

Boʻlimlar: Bosh qism (Prezident suratini yoqish/oʻchirish va almashtirish), Prezident soʻzi,
Natijalar boʻlimlari (har biri alohida sahifa `/natijalar/<manzil>`, ichida koʻrsatkichlar roʻyxati),
10 yil solnomasi (2016–2026, har bir yil uchun sarlavha, matn, rasm), video muqovalari,
“Inson hayotida” videolari (YouTube havolasi sayt ichida ochiladi), “Siz uchun imkoniyatlar” havolalari,
Prezident asarlari, ijtimoiy tarmoqlar, “Aloqa” formasi va Telegram bot holati (chat ID ni topish, sinov xabari),
bosh qism iqtibosi, 7 milliy dastur matnlari, sayt yaratuvchisi va saqlash tarixi.


Saytdagi 11 ta fotoni (bosh qism, “Avval va hozir”, solnoma, videolar muqovasi) almashtirish.
Har bir rasm yonida tavsiya etilgan oʻlcham, eng kichik oʻlcham, nisbat va jonli koʻrinish bor;
yuklangan rasm oʻlchami avtomatik tekshiriladi. Har bir saqlash — alohida versiya,
oxirgi 30 tasi “Saqlash tarixi”da, istalganini tiklash mumkin.

| Rasm | Tavsiya | Eng kami |
|---|---|---|
| Bosh qism (Prezident va Registon) | 2000 × 1650 px | 1300 × 1070 px |
| “Avval va hozir” kartochkalari (3 ta) | 820 × 1110 px (tik) | 540 × 730 px |
| “10 yil solnomasi” (11 yil) | 2400 × 920 px | 1600 × 615 px |
| “Islohotlar inson hayotida” (3 ta) | 1300 × 600 px | 870 × 400 px |

### Muhit oʻzgaruvchilari

| Nomi | Vazifasi |
|---|---|
| `ADMIN_PASSWORD` | Admin paneliga kirish paroli |
| `SESSION_SECRET` | Sessiya cookie imzosi (uzun tasodifiy satr) |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob ombori — Storage → Blob yaratib loyihaga ulaganda avtomatik qoʻshiladi |
| `TELEGRAM_BOT_TOKEN` | “Aloqa” formasi xabarlari keladigan bot tokeni (@BotFather) |
| `TELEGRAM_CHAT_ID` | Xabarlar tushadigan chat ID — admin paneldagi “Aloqa va Telegram” boʻlimida topiladi |
| `NEXT_PUBLIC_SITE_URL` | Ixtiyoriy: oʻz domeningiz (sitemap, canonical, Open Graph uchun) |

Ombor ulanmagan boʻlsa sayt `public/photos/` dagi standart rasmlar bilan ishlaydi.

## Tuzilma

```
app/
  page.tsx               bosh sahifa (kontentni ombordan oladi)
  globals.css            barcha uslublar; kompyuterda 1u = maketdagi 1px
  admin/                 admin panel (kirish, saqlash amallari)
  api/admin/upload/      rasm yuklash uchun token
components/
  site/Site.tsx          sahifaning barcha boʻlimlari
  site/UzMap.tsx         Oʻzbekiston viloyatlari xaritasi (interaktiv)
  ornaments/Ornaments.tsx  bezaklar: logo, medalyonlar, gul naqshlari, ramkalar, siluet
  icons/Icons.tsx        ikonkalar
  admin/                 admin panel komponentlari
  ui/                    modal, xabar (toast), yuklanish ekrani
lib/
  data.ts                matnlar: dasturlar, raqamlar, solnoma, kitoblar
  content.ts             admin paneldan oʻzgaradigan fotolar va ularning oʻlchamlari
  store.ts               Vercel Blob ombori
  uzmap.ts               xarita konturlari (@svg-maps/uzbekistan, CC BY 4.0)
public/
  photos/                standart fotolar (dizayndan, sunʼiy intellekt bilan tiniqlashtirilgan)
  fonts/                 Noto Serif / Noto Serif Display (oʻzgaruvchan kenglik)
```

## Matnlarni oʻzgartirish

Deyarli barcha matnlar admin paneldan oʻzgaradi. Standart qiymatlar — `lib/content.ts` (`DEFAULT_CONTENT`),
menyu — `lib/data.ts`.
