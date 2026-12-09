/** Saytning toʻliq manzili (SEO: canonical, sitemap, Open Graph uchun) */
const raw =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  "https://prezident-islohotlari.vercel.app";

export const SITE_URL = raw.replace(/\/+$/, "");
export const SITE_NAME = "Islohotdan natijaga";
export const SITE_TITLE = "Islohotdan natijaga — Prezident islohotlarining 10 yilligi";
export const SITE_DESC = "Oʻzgarishlar, insonlar va aniq natijalar. Yangi Oʻzbekiston: 2016–2026.";

/** innerHTML ichiga qoʻyiladigan matnni xavfsiz qilish */
export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
