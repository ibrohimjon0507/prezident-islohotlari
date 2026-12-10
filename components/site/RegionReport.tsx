"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { UZ_REGIONS, UZ_VIEWBOX } from "@/lib/uzmap";
import { REGION_STATS, SIAT_URL, STATS_SETS, STATS_UPDATED, STATS_YEARS, area, change, people, pct, sum, sumK, usd, type RegionStats } from "@/lib/regions";

const { from: Y0, to: Y1 } = STATS_YEARS;
const UZ = REGION_STATS.uz;

/** Hudud konturi: yoʻl oʻz chegarasiga moslab koʻrsatiladi */
function Silhouette({ id }: { id: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const path = UZ_REGIONS.find((r) => r.id === id)?.path ?? "";
  useEffect(() => {
    const el = svg.current?.querySelector("path");
    if (!el || !svg.current) return;
    const b = el.getBBox();
    const pad = Math.max(b.width, b.height) * 0.08;
    svg.current.setAttribute("viewBox", `${b.x - pad} ${b.y - pad} ${b.width + pad * 2} ${b.height + pad * 2}`);
  }, [id]);
  return (
    <svg ref={svg} className="rr-sil" viewBox={UZ_VIEWBOX} aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

/** Hudud va respublika oʻsishini solishtiruvchi chiziqlar */
function Bars({ region, uz }: { region: number; uz: number }) {
  const max = Math.max(region, uz, 1);
  return (
    <div className="rr-bars">
      <span>
        <i style={{ width: `${Math.max(2, (region / max) * 100)}%` }} />
        <b>Hudud</b>
      </span>
      <span className="uz">
        <i style={{ width: `${Math.max(2, (uz / max) * 100)}%` }} />
        <b>Respublika {pct(uz)}</b>
      </span>
    </div>
  );
}

function Card({ i, label, big, up = true, children }: { i: number; label: string; big: string; up?: boolean; children: ReactNode }) {
  return (
    <div className="rr-card" style={{ animationDelay: `${0.12 + i * 0.07}s` }}>
      <small>{label}</small>
      <b className={up ? "up" : "down"}>{big}</b>
      {children}
    </div>
  );
}

export default function RegionReport({ id, note, onClose, onNav }: { id: string; note?: string; onClose: () => void; onNav: (dir: -1 | 1) => void }) {
  const s: RegionStats | undefined = REGION_STATS[id];
  const name = UZ_REGIONS.find((r) => r.id === id)?.name ?? "";
  const closeBtn = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const old = html.style.overflow;
    html.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onNav(1);
      else if (e.key === "ArrowLeft") onNav(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = old;
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [onClose, onNav]);
  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
  }, [id]);

  if (!s) return null;
  const exp = change(s.exp[0], s.exp[1]);
  const house = change(s.house[0], s.house[1]);
  const popCh = change(s.pop[0], s.pop[1]);
  const sets = [
    [STATS_SETS.grp, "Yalpi hududiy mahsulot hajmi"],
    [STATS_SETS.grpIdx, "YaHM oʻsish surʼatlari"],
    [STATS_SETS.grpPc, "Aholi jon boshiga YaHM"],
    [STATS_SETS.inv, "Asosiy kapitalga investitsiyalar"],
    [STATS_SETS.invIdx, "Investitsiyalar oʻsish surʼati"],
    [STATS_SETS.ind, "Sanoat mahsulotlari hajmi"],
    [STATS_SETS.indIdx, "Sanoat fizik hajm indeksi"],
    [STATS_SETS.exp, "Eksport hajmi (hududlar kesimida)"],
    [STATS_SETS.house, "Ishga tushirilgan uy-joylar maydoni"],
    [STATS_SETS.pop, "Doimiy aholi soni"],
  ] as const;

  return (
    <div className="rr" role="dialog" aria-modal="true" aria-label={`${name}: ${Y0}–${Y1} yillardagi oʻzgarishlar`} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="rr-box" key={id}>
        <header className="rr-head">
          <Silhouette id={id} />
          <div className="rr-ttl">
            <span className="rr-tag">
              HUDUDLARDAGI OʻZGARISHLAR · {Y0}–{Y1}
            </span>
            <h3>{name}</h3>
            <p>
              Aholi: <b>{people(s.pop[1])}</b> kishi ({Y1 + 1}-yil boshi) · jon boshiga YaHM <b>{sumK(s.grpPc[1])}</b>
            </p>
          </div>
          <div className="rr-nav">
            <button type="button" onClick={() => onNav(-1)} aria-label="Oldingi hudud">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </button>
            <button type="button" onClick={() => onNav(1)} aria-label="Keyingi hudud">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
            <button ref={closeBtn} type="button" className="x" onClick={onClose} aria-label="Yopish">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </header>

        <div className="rr-body" ref={body}>
          <div className="rr-grid">
            <Card i={0} label="Iqtisodiyot (YaHM) real oʻsishi" big={pct(s.grpIdx)} up={s.grpIdx >= 0}>
              <p>
                {sum(s.grp[0])} → <b>{sum(s.grp[1])}</b>
              </p>
              <Bars region={s.grpIdx} uz={UZ.grpIdx} />
            </Card>
            <Card i={1} label="Investitsiyalar real oʻsishi" big={pct(s.invIdx)} up={s.invIdx >= 0}>
              <p>
                {sum(s.inv[0])} → <b>{sum(s.inv[1])}</b>
              </p>
              <Bars region={s.invIdx} uz={UZ.invIdx} />
            </Card>
            <Card i={2} label="Sanoat ishlab chiqarishi real oʻsishi" big={pct(s.indIdx)} up={s.indIdx >= 0}>
              <p>
                {sum(s.ind[0])} → <b>{sum(s.ind[1])}</b>
              </p>
              <Bars region={s.indIdx} uz={UZ.indIdx} />
            </Card>
            <Card i={3} label="Eksport" big={exp.text} up={exp.up}>
              <p>
                {usd(s.exp[0])} → <b>{usd(s.exp[1])}</b>
              </p>
              <p className="rr-yr">
                {Y0} → {Y1} yil
              </p>
            </Card>
            <Card i={4} label="Bir yilda qurilgan uy-joy" big={house.text} up={house.up}>
              <p>
                {area(s.house[0])} → <b>{area(s.house[1])}</b>
              </p>
              <p className="rr-yr">
                {Y0} va {Y1} yillarda foydalanishga topshirilgan
              </p>
            </Card>
            <Card i={5} label="Aholi soni" big={people(s.pop[1])} up={popCh.up}>
              <p>
                {Y0}: {people(s.pop[0])} · <b>{popCh.text}</b>
              </p>
              <p className="rr-yr">yil boshiga, kishi</p>
            </Card>
          </div>

          {note && (
            <div className="rr-note">
              <h4>Asosiy oʻzgarishlar</h4>
              {note
                .split(/\n+/)
                .filter(Boolean)
                .map((l, i) => (
                  <p key={i}>{l}</p>
                ))}
            </div>
          )}

          <footer className="rr-src">
            <p>
              <b>Manba:</b> Oʻzbekiston Respublikasi Prezidenti huzuridagi Statistika agentligi, rasmiy ochiq maʼlumotlar portali{" "}
              <a href="https://siat.stat.uz/" target="_blank" rel="noopener noreferrer">
                siat.stat.uz
              </a>{" "}
              (CC BY 4.0). Maʼlumotlar {STATS_UPDATED.split("-").reverse().join(".")} holatiga.
            </p>
            <p>“Real oʻsish” doimiy narxlarda: {Y0}-yilga nisbatan, har yilgi rasmiy oʻsish surʼatlarini koʻpaytirib hisoblangan. Soʻmdagi qiymatlar joriy narxlarda.</p>
            <details>
              <summary>Maʼlumotlar toʻplamlari ({sets.length})</summary>
              <ul>
                {sets.map(([sid, label]) => (
                  <li key={sid}>
                    <a href={SIAT_URL(sid)} target="_blank" rel="noopener noreferrer">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          </footer>
        </div>
      </div>
    </div>
  );
}
