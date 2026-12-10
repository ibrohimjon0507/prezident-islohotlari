/**
 * Hududlar boʻyicha rasmiy statistikani koʻrsatish uchun yordamchilar.
 * Raqamlar lib/regions-data.ts da (scripts/hududlar-siat.py yaratadi).
 */
import { REGION_STATS, STATS_SETS, STATS_UPDATED, STATS_YEARS, type RegionStats } from "./regions-data";

export { REGION_STATS, STATS_SETS, STATS_UPDATED, STATS_YEARS, type RegionStats };

export const SIAT_URL = (id: number) => `https://siat.stat.uz/data/${id}/?lang=uz`;

/** 1234567.8 → "1 234 567,8" */
export function fmt(n: number, dec = 1) {
  const s = n.toFixed(dec);
  const [i, d] = s.split(".");
  const int = i.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return d && Number(d) !== 0 ? `${int},${d}` : int;
}

/** ming kishi → "3,53 mln" */
export const people = (thousand: number) => (thousand >= 1000 ? `${fmt(thousand / 1000, 2)} mln` : `${fmt(thousand, 1)} ming`);
/** mlrd soʻm → "121,3 trln soʻm" */
export const sum = (mlrd: number) => (mlrd >= 1000 ? `${fmt(mlrd / 1000, 1)} trln soʻm` : `${fmt(mlrd, 0)} mlrd soʻm`);
/** ming soʻm → "34,7 mln soʻm" */
export const sumK = (thousand: number) => (thousand >= 1000 ? `${fmt(thousand / 1000, 1)} mln soʻm` : `${fmt(thousand, 0)} ming soʻm`);
/** mln AQSh dollari → "1,37 mlrd $" */
export const usd = (mln: number) => (mln >= 1000 ? `${fmt(mln / 1000, 2)} mlrd $` : `${fmt(mln, 1)} mln $`);
/** ming m² → "2,06 mln m²" */
export const area = (thousand: number) => (thousand >= 1000 ? `${fmt(thousand / 1000, 2)} mln m²` : `${fmt(thousand, 1)} ming m²`);

/** Oʻsish: 1,5 martadan koʻp boʻlsa "×5,1", aks holda "+21,6%" / "−2,7%" */
export function change(a: number, b: number) {
  const r = b / a;
  if (r >= 1.5) return { text: `×${fmt(r, 1)}`, up: true };
  const p = (r - 1) * 100;
  return { text: `${p >= 0 ? "+" : "−"}${fmt(Math.abs(p), 1)}%`, up: p >= 0 };
}
export const pct = (p: number) => `${p >= 0 ? "+" : "−"}${fmt(Math.abs(p), 1)}%`;
