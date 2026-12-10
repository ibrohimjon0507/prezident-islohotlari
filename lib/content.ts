/**
 * Admin paneldan oʻzgartiriladigan kontent.
 * Fayl ham serverda, ham brauzerda (admin panel) ishlatiladi.
 */
import { z } from "zod";

/** Rasm manzili: saytdagi yoʻl (/photos/...) yoki https (Vercel Blob) */
const asset = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || v.startsWith("/") || v.startsWith("https://"), "Rasm manzili notoʻgʻri");
const link = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || v.startsWith("/") || /^https:\/\/\S+$/.test(v), "Havola https:// bilan boshlanishi kerak");
const req = (max: number, what: string) => z.string().trim().min(1, `${what} boʻsh boʻlmasin`).max(max, `${what} juda uzun`);
const opt = (max: number) => z.string().trim().max(max);
/** Raqam matn sifatida: "70", "1,535", "268" */
const num = z
  .string()
  .trim()
  .max(20)
  .refine((v) => v === "" || /^-?\d[\d\s]*([.,]\d+)?$/.test(v), "Faqat raqam yozing (masalan 1,535)");

/* ------------------------------------------------------------------ */
/* Rasm oʻlchamlari                                                    */
/* ------------------------------------------------------------------ */
export type PhotoSpec = {
  label: string;
  /** Tavsiya etilgan oʻlcham, px */
  size: [number, number];
  /** Eng kichik ruxsat etilgan oʻlcham, px */
  min: [number, number];
  /** Saytdagi koʻrinish nisbati (kenglik / balandlik) */
  ratio: number;
  note: string;
  fallback?: string;
};

export const SPEC = {
  hero: { label: "Prezident va Registon (fon)", size: [2400, 1300], min: [1600, 870], ratio: 1.85, fallback: "/photos/hero.jpg",
    note: "Bosh qismning oʻng tomonini egallaydi. Chap 20% qismi toʻq koʻk fonga silliq singib ketadi. Yuzni yuqori-oʻrta qismga joylang — pastki qismi keng ekranda kesilishi mumkin." },
  category: { label: "Boʻlim rasmi", size: [820, 1110], min: [540, 730], ratio: 0.74,
    note: "Kartochkaning oʻng qismida chiqadi, chap cheti oq rangga singib ketadi. Boʻlim sahifasida ham katta qilib koʻrsatiladi. Tik (portret) rasm." },
  timeline: { label: "Yil rasmi", size: [2400, 920], min: [1600, 615], ratio: 2.6,
    note: "Solnoma kartasining butun foniga chiqadi, chap qismi matn uchun toʻq rangga singadi. Rasm yuklanmasa, shu yil uchun tayyor foto (Wikimedia Commons) koʻrsatiladi." },
  life: { label: "Video muqovasi", size: [1300, 600], min: [870, 400], ratio: 2.16,
    note: "Oʻrtasiga “play” tugmasi tushadi — markazda yuz boʻlmagani maʼqul." },
} satisfies Record<string, PhotoSpec>;

/* ------------------------------------------------------------------ */
/* Sxema                                                               */
/* ------------------------------------------------------------------ */
export const ICONS = ["oliy", "talaba", "nodavlat", "bilim", "salomatlik", "iqtisodiyot", "tabiat", "adolat", "mahalla", "tinchlik", "grant", "kredit", "xizmat"] as const;
export const ICON_LABELS: Record<(typeof ICONS)[number], string> = {
  oliy: "Universitet binosi", talaba: "Odamlar", nodavlat: "Bitiruvchi qalpogʻi", bilim: "Kitob", salomatlik: "Yurak", iqtisodiyot: "Grafik",
  tabiat: "Barg", adolat: "Tarozi", mahalla: "Mahalla", tinchlik: "Kabutar", grant: "Grant", kredit: "Tangalar", xizmat: "Hujjat",
};

export const ItemSchema = z.object({
  label: req(120, "Koʻrsatkich nomi"),
  from: opt(30),
  to: req(30, "Hozirgi qiymat"),
  unit: opt(20),
  years: opt(40),
  note: opt(240),
});

export const CategorySchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, "Manzil (slug) kamida 2 belgi")
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Manzil faqat lotin kichik harf, raqam va “-” dan iborat boʻlsin"),
  title: req(40, "Boʻlim nomi"),
  sub: opt(60),
  icon: z.enum(ICONS),
  photo: asset,
  intro: opt(600),
  /** Kartochkadagi asosiy raqam */
  from: num,
  fromUnit: opt(10),
  to: num.refine((v) => v !== "", "Hozirgi qiymat boʻsh boʻlmasin"),
  toUnit: opt(10),
  years: opt(40),
  source: opt(60),
  sourceUrl: link,
  items: z.array(ItemSchema).max(40),
});

export const YearSchema = z.object({
  year: z.string().trim().regex(/^\d{4}$/, "Yil 4 xonali raqam boʻlsin"),
  title: req(50, "Sarlavha"),
  text: opt(400),
  photo: asset,
});

export const ProgramSchema = z.object({ title: req(40, "Dastur nomi"), text: opt(500) });
export const LifeCardSchema = z.object({ title: req(40, "Sarlavha"), text: opt(120), video: link });
export const OppSchema = z.object({ title: req(40, "Sarlavha"), text: opt(120), url: link });
/** file — kitobning PDF fayli (admin paneldan yuklanadi): saytda onlayn oʻqiladi va yuklab olinadi */
export const BookSchema = z.object({
  title: req(80, "Kitob nomi"),
  text: opt(500),
  url: link,
  file: asset.refine((v) => v === "" || /\.pdf($|\?)/i.test(v), "Faqat PDF fayl boʻlsin"),
});

export const ContentSchema = z.object({
  version: z.literal(2),
  hero: z.object({ showPhoto: z.boolean(), photo: asset }),
  /** Bosh qismdagi kichik iqtibos */
  heroQuote: z.object({ text: req(200, "Iqtibos"), author: req(60, "Muallif"), source: opt(60) }),
  programs: z.array(ProgramSchema).length(7),
  lifeCards: z.array(LifeCardSchema).length(3),
  opportunities: z.array(OppSchema).length(3),
  books: z.array(BookSchema).length(3),
  booksUrl: link,
  social: z.object({ telegram: link, facebook: link, instagram: link, youtube: link }),
  contact: z.object({ enabled: z.boolean(), text: opt(200) }),
  /** Hudud oynasidagi “Asosiy oʻzgarishlar” matni (xaritadagi id → matn). Raqamlar rasmiy statistikadan avtomatik olinadi. */
  regionNotes: z.record(z.string().max(40), z.string().trim().max(1500, "Matn juda uzun (1500 belgigacha)")),
  quote: z.object({ text: req(300, "Iqtibos"), author: req(60, "Muallif"), source: opt(60) }),
  categories: z.array(CategorySchema).min(1, "Kamida bitta boʻlim boʻlsin").max(12),
  timeline: z.array(YearSchema).min(2).max(15),
  life: z.array(asset).length(3),
  credit: z.object({ label: opt(40), name: opt(80), url: link }),
});

export type SiteContent = z.infer<typeof ContentSchema>;
export type Category = z.infer<typeof CategorySchema>;
export type Item = z.infer<typeof ItemSchema>;
export type Year = z.infer<typeof YearSchema>;
export type Program = z.infer<typeof ProgramSchema>;
export type LifeCard = z.infer<typeof LifeCardSchema>;
export type Opp = z.infer<typeof OppSchema>;
export type Book = z.infer<typeof BookSchema>;

/* ------------------------------------------------------------------ */
/* Standart kontent                                                    */
/* ------------------------------------------------------------------ */
export const DEFAULT_CONTENT: SiteContent = {
  version: 2,
  hero: { showPhoto: true, photo: "" },
  heroQuote: { text: "Xalq bizdan rozi boʻlsa, Yaratgan ham bizdan rozi boʻladi.", author: "Shavkat Mirziyoyev", source: "prezident.uz" },
  programs: [
    { title: "Bilim va malaka", text: "Taʼlim tizimini isloh qilish, maktabdan oliy taʼlimgacha sifatni oshirish, kasb-hunar va malaka tizimini rivojlantirish." },
    { title: "Salomatlik", text: "Sogʻliqni saqlash tizimini modernizatsiya qilish, birlamchi tibbiyotni kuchaytirish va sogʻlom turmush tarzini qoʻllab-quvvatlash." },
    { title: "Iqtisodiyot", text: "Investitsiya muhitini yaxshilash, tadbirkorlikni qoʻllab-quvvatlash, eksport va ishlab chiqarishni kengaytirish." },
    { title: "Suv va tabiat", text: "Suv resurslaridan oqilona foydalanish, “Yashil makon” tashabbusi va atrof-muhitni muhofaza qilish." },
    { title: "Adolat", text: "Sud-huquq tizimini isloh qilish, qonun ustuvorligi va inson huquqlari kafolatlarini mustahkamlash." },
    { title: "Mahalla", text: "Mahallani jamiyatning tayanch boʻgʻiniga aylantirish, “mahallabay” ishlash tizimi va aholi bilan muloqot." },
    { title: "Tinchlik va doʻstlik", text: "Ochiq, pragmatik va faol tashqi siyosat, millatlararo totuvlik va yaxshi qoʻshnichilik." },
  ],
  lifeCards: [
    { title: "Taʼlim", text: "Yangi bilimlar – yangi imkoniyatlar", video: "" },
    { title: "Tadbirkorlik", text: "Gʻoyadan – real natijalar sari", video: "" },
    { title: "Tibbiyot", text: "Sogʻlom avlod – baxtli hayot", video: "" },
  ],
  opportunities: [
    { title: "Grantlar", text: "Taʼlim olish uchun yangi imkoniyatlar", url: "" },
    { title: "Taʼlim krediti", text: "Bilimga investitsiya – yorqin kelajakka", url: "" },
    { title: "Davlat xizmatlari", text: "Qulay, shaffof va zamonaviy xizmatlar", url: "https://my.gov.uz" },
  ],
  books: [
    { title: "Yangi Oʻzbekiston strategiyasi", text: "Kitobda Yangi Oʻzbekistonni barpo etishning asosiy yoʻnalishlari, islohotlarning gʻoyaviy asoslari va maqsadlari bayon etilgan.", url: "", file: "" },
    { title: "Yangi Oʻzbekiston taraqqiyot strategiyasi", text: "Kitob mamlakat taraqqiyotining strategik yoʻnalishlari, ustuvor vazifalari va amalga oshirilayotgan dasturlarga bagʻishlangan.", url: "", file: "" },
    { title: "Milliy tiklanishdan — milliy yuksalish sari", text: "Asarda milliy tiklanish jarayonidan milliy yuksalish bosqichiga oʻtish gʻoyasi va uning amaliy yoʻnalishlari yoritilgan.", url: "", file: "" },
  ],
  booksUrl: "",
  social: { telegram: "", facebook: "", instagram: "", youtube: "" },
  contact: { enabled: true, text: "Taklif va murojaatlaringizni yuboring." },
  regionNotes: {},
  quote: {
    text: "Xalq davlat organlariga emas, davlat organlari xalqimizga xizmat qilishi kerak.",
    author: "Shavkat Mirziyoyev",
    source: "Oʻzbekiston Respublikasi Prezidenti",
  },
  categories: [
    { slug: "oliy-talim", title: "Oliy taʼlim", sub: "OTMlar soni", icon: "oliy", photo: "/photos/compare-1.jpg",
      intro: "Oliy taʼlim tizimidagi oʻzgarishlar: oliy taʼlim muassasalari tarmogʻining kengayishi va taʼlimga qamrov.",
      from: "70", fromUnit: "", to: "215", toUnit: "", years: "2016/17 → 2025/26", source: "stat.uz", sourceUrl: "https://stat.uz",
      items: [{ label: "Oliy taʼlim muassasalari soni", from: "70", to: "215", unit: "ta", years: "2016/17 → 2025/26", note: "Manba: stat.uz" }] },
    { slug: "talabalar", title: "Talabalar", sub: "Talabalar soni", icon: "talaba", photo: "/photos/compare-2.jpg",
      intro: "Oliy taʼlimda tahsil olayotgan yoshlar soni va qamrov darajasi.",
      from: "268", fromUnit: "ming", to: "1,535", toUnit: "mln", years: "2016/17 → 2025/26", source: "stat.uz", sourceUrl: "https://stat.uz",
      items: [{ label: "Talabalar soni", from: "268 ming", to: "1,535 mln", unit: "", years: "2016/17 → 2025/26", note: "Manba: stat.uz" }] },
    { slug: "nodavlat-otm", title: "Nodavlat OTM", sub: "Nodavlat OTMlar soni", icon: "nodavlat", photo: "/photos/compare-3.jpg",
      intro: "Nodavlat oliy taʼlim muassasalari — taʼlimda raqobat va tanlov imkoniyati.",
      from: "1", fromUnit: "", to: "97", toUnit: "", years: "2018/19 → 2025/26", source: "stat.uz", sourceUrl: "https://stat.uz",
      items: [{ label: "Nodavlat oliy taʼlim muassasalari soni", from: "1", to: "97", unit: "ta", years: "2018/19 → 2025/26", note: "Manba: stat.uz" }] },
  ],
  timeline: [
    { year: "2016", title: "Yangi davr boshlanishi", text: "Shavkat Mirziyoyev Oʻzbekiston Respublikasi Prezidenti etib saylandi. Xalq bilan ochiq muloqot siyosati boshlandi.", photo: "" },
    { year: "2017", title: "Harakatlar strategiyasi", text: "2017–2021 yillarda Oʻzbekistonni rivojlantirishning beshta ustuvor yoʻnalishi boʻyicha Harakatlar strategiyasi qabul qilindi. Valyuta bozori erkinlashtirildi.", photo: "" },
    { year: "2018", title: "Ochiqlik va obodlik", text: "Turistlar uchun vizasiz va elektron viza tizimi kengaytirildi, «Obod qishloq» dasturi boshlandi.", photo: "" },
    { year: "2019", title: "Yangi Saylov kodeksi", text: "Yangi Saylov kodeksi asosida Oliy Majlis saylovlari oʻtkazildi, «Obod mahalla» dasturi boshlandi.", photo: "" },
    { year: "2020", title: "Yoshlar siyosati", text: "Yoshlar ishlari agentligi tashkil etildi, pandemiya sharoitida aholini qoʻllab-quvvatlash choralari koʻrildi.", photo: "" },
    { year: "2021", title: "Yashil makon", text: "«Yashil makon» umummilliy loyihasi boshlandi. Prezident saylovi boʻlib oʻtdi.", photo: "" },
    { year: "2022", title: "Taraqqiyot strategiyasi", text: "2022–2026 yillarga moʻljallangan Yangi Oʻzbekistonning taraqqiyot strategiyasi qabul qilindi.", photo: "" },
    { year: "2023", title: "Yangi tahrirdagi Konstitutsiya", text: "Umumxalq referendumida Konstitutsiyaning yangi tahriri qabul qilindi, «Oʻzbekiston — 2030» strategiyasi tasdiqlandi.", photo: "" },
    { year: "2024", title: "Aralash saylov tizimi", text: "Oliy Majlis Qonunchilik palatasiga saylovlar ilk bor aralash (majoritar-proporsional) saylov tizimi asosida oʻtkazildi.", photo: "" },
    { year: "2025", title: "Islohotlar davom etmoqda", text: "Taraqqiyot strategiyasi doirasidagi islohotlar izchil davom ettirildi.", photo: "" },
    { year: "2026", title: "Islohotlarning 10 yilligi", text: "Oʻn yillik natijalar sarhisobi va har bir oila farovonligi uchun yangi bosqich.", photo: "" },
  ],
  life: ["", "", ""],
  credit: { label: "Sayt yaratuvchisi", name: "Ibrohimjon", url: "" },
};

export const LIFE_FALLBACK = ["/photos/life-1.jpg", "/photos/life-2.jpg", "/photos/life-3.jpg"];
export const heroPhoto = (c: SiteContent) => c.hero.photo || SPEC.hero.fallback;
export const lifePhoto = (c: SiteContent, i: number) => c.life[i] || LIFE_FALLBACK[i];

/** Raqam matnini songa aylantirish: "1,535" → 1.535, "268" → 268 */
export function parseNum(v: string) {
  const s = v.replace(/\s/g, "").replace(",", ".");
  const n = Number(s);
  return { n: Number.isFinite(n) ? n : 0, dec: s.includes(".") ? s.split(".")[1].length : 0 };
}

/* ------------------------------------------------------------------ */
/* Eski (v1) kontentni yangi tuzilmaga oʻtkazish                        */
/* ------------------------------------------------------------------ */
export function migrate(raw: unknown): SiteContent {
  const r = (raw ?? {}) as Record<string, unknown>;
  if (r.version === 2) {
    const merged = {
      ...DEFAULT_CONTENT,
      ...r,
      hero: { ...DEFAULT_CONTENT.hero, ...((r.hero as object) ?? {}) },
      quote: { ...DEFAULT_CONTENT.quote, ...((r.quote as object) ?? {}) },
      heroQuote: { ...DEFAULT_CONTENT.heroQuote, ...((r.heroQuote as object) ?? {}) },
      social: { ...DEFAULT_CONTENT.social, ...((r.social as object) ?? {}) },
      contact: { ...DEFAULT_CONTENT.contact, ...((r.contact as object) ?? {}) },
      regionNotes: { ...DEFAULT_CONTENT.regionNotes, ...((r.regionNotes as object) ?? {}) },
      credit: { ...DEFAULT_CONTENT.credit, ...((r.credit as object) ?? {}) },
      // eski kontentda kitoblarning "file" maydoni yoʻq edi
      books: Array.isArray(r.books) ? (r.books as object[]).map((b) => ({ file: "", ...b })) : DEFAULT_CONTENT.books,
    };
    const p = ContentSchema.safeParse(merged);
    return p.success ? p.data : DEFAULT_CONTENT;
  }
  // v1: faqat fotolar boʻlgan
  const photos = ((r.photos as Record<string, string>) ?? {}) as Record<string, string>;
  const c: SiteContent = structuredClone(DEFAULT_CONTENT);
  if (photos.hero) c.hero.photo = photos.hero;
  [1, 2, 3].forEach((i) => {
    if (photos[`compare${i}`]) c.categories[i - 1].photo = photos[`compare${i}`];
    if (photos[`life${i}`]) c.life[i - 1] = photos[`life${i}`];
  });
  (["2016", "2019", "2023", "2026"] as const).forEach((y, i) => {
    const p = photos[`timeline${i + 1}`];
    const t = c.timeline.find((x) => x.year === y);
    if (p && t) t.photo = p;
  });
  const p = ContentSchema.safeParse(c);
  return p.success ? p.data : DEFAULT_CONTENT;
}

/** Kitob muqovasi uchun nomni qatorlarga boʻlish: "Yangi Oʻzbekiston strategiyasi" → ["YANGI", "OʻZBEKISTON", "STRATEGIYASI"] */
export function coverLines(title: string, max = 16) {
  const out: string[] = [];
  for (const w of title.toUpperCase().split(/\s+/).filter(Boolean)) {
    const last = out[out.length - 1];
    if (last && (last + " " + w).length <= max) out[out.length - 1] = last + " " + w;
    else out.push(w);
  }
  return out.slice(0, 5);
}

/** YouTube havolasidan video ID: watch?v=, youtu.be/, shorts/, embed/ */
export function youtubeId(url: string) {
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}

/* ------------------------------------------------------------------ */
/* Solnoma: rasm yuklanmagan yillar uchun standart fotolar             */
/* (Wikimedia Commons, ochiq litsenziya — muallif kartada koʻrsatiladi) */
/* ------------------------------------------------------------------ */
export type YearPhoto = { src: string; credit?: string; page?: string };
const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, "_"))}`;
export const TIMELINE_PHOTOS: Record<string, YearPhoto> = {
  "2016": { src: "/photos/timeline/2016.jpg", credit: "Davide Mauro, CC BY-SA 4.0", page: commons("Equestrian statue of Timur in Tashkent 04.jpg") },
  "2017": { src: "/photos/timeline/2017.jpg", credit: "Adam Harangozó, CC BY-SA 4.0", page: commons("View from Hotel Uzbekistan in Tashkent 2.jpg") },
  "2018": { src: "/photos/timeline/2018.jpg", credit: "Nassima Chahboun, CC BY-SA 4.0", page: commons("Registan ensemble.jpg") },
  "2019": { src: "/photos/timeline/2019.jpg", credit: "Bobyrr, CC BY-SA 4.0", page: commons("Oliy Majlis parliament of Uzbekistan.JPG") },
  "2020": { src: "/photos/timeline/2020.jpg", credit: "Shuvaev, CC BY 4.0", page: commons("Magic city, Navoiy Park, Tashkent 2026 02.jpg") },
  "2021": { src: "/photos/timeline/2021.jpg", credit: "Humoyun Mehridinov, CC BY-SA 4.0", page: commons("Tashkent Botanical Garden (1).jpg") },
  "2022": { src: "/photos/timeline/2022.jpg", credit: "Solijonovm1996, CC BY-SA 4.0", page: commons("TashkentCity.jpg") },
  "2023": { src: "/photos/timeline/2023.jpg", credit: "Petar Milošević, CC BY-SA 4.0", page: commons("Mustaqillik Maydoni (Фонтан и Арка Езгулик, площадь Мустакиллик, Ташкент).jpg") },
  "2024": { src: "/photos/timeline/2024.jpg", credit: "Davide Mauro, CC BY-SA 4.0", page: commons("Oliy Majlis 01.jpg") },
  "2025": { src: "/photos/timeline/2025.jpg", credit: "Petar Milošević, CC BY-SA 4.0", page: commons("Ota Darvaza aka West Gates, Khiva (Ota Darvaza, Ата-дарваза).jpg") },
  "2026": { src: "/photos/timeline/2026.jpg", credit: "Drksll, CC BY-SA 4.0", page: commons("Tashkent City at Night.jpg") },
};
/** Yil rasmi: admin yuklagani, boʻlmasa standart foto */
/** Eski kichik (≈400 px) dizayn rasmlari — katta kartada xira chiqadi, shuning uchun ular oʻrniga yangi fotolar */
const LEGACY = /^\/photos\/timeline-\d\.jpg$/;
export const yearPhoto = (y: Year): YearPhoto | null =>
  y.photo && !LEGACY.test(y.photo) ? { src: y.photo } : TIMELINE_PHOTOS[y.year] ?? null;

/** Kitob faylini yuklab olish havolasi: Vercel Blob'da ?download=1 faylni ochmasdan yuklab beradi */
export function bookDownloadUrl(file: string) {
  if (/^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(file) && !file.includes("?")) return `${file}?download=1`;
  return file;
}
