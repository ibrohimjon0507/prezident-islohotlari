/** Saytdagi oʻzgarmas tuzilma (menyu). Matnlar, fotolar va havolalar — lib/content.ts va admin panel orqali. */

export const NAV = [
  { href: "#dasturlar", label: "Milliy dasturlar" },
  { href: "#natijalar", label: "Natijalar" },
  { href: "#hududlar", label: "Hududlar" },
  { href: "#media", label: "Media" },
] as const;

export const FOOTER_NAV = [...NAV, { href: "#asarlar", label: "Manbalar" }, { href: "#aloqa", label: "Aloqa" }] as const;
