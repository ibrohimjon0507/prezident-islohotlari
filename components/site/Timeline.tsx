"use client";
/**
 * “10 yil solnomasi” — kinematik solnoma.
 * Har bir yilga oʻtganda: rasm pardadek ochiladi (oldinga/orqaga yoʻnalishda), sekin yaqinlashadi (Ken Burns),
 * yil raqamlari birma-bir pastdan chiqadi, orqada katta oltin yil soyasi suzib kiradi, matn ketma-ket paydo boʻladi.
 * Avtomatik aylanish faqat boʻlim ekranda koʻrinib turganda ishlaydi; sichqoncha ustida turganda pauza.
 */
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Damask } from "@/components/ornaments/Ornaments";
import { yearPhoto, type Year } from "@/lib/content";
import { Chev } from "./Site";

const DURATION = 7000;
const ANIM = 1100;

function Slide({ y, state, dir, priority }: { y: Year; state: "in" | "out"; dir: 1 | -1; priority?: boolean }) {
  const ph = yearPhoto(y);
  return (
    <article className={`tls-slide ${state} ${dir > 0 ? "fwd" : "back"}${ph ? "" : " no-ph"}`} aria-hidden={state === "out"}>
      <div className="tls-ph">
        {ph ? (
          <Image src={ph.src} alt={y.title} fill sizes="(max-width: 1100px) 100vw, 1300px" quality={85} priority={priority} />
        ) : (
          <Damask className="tls-dm" />
        )}
      </div>
      <div className="tls-shade" />
      <span className="tls-ghost" aria-hidden="true">
        {y.year}
      </span>
      <div className="tls-bd">
        <span className="tls-y" aria-label={y.year}>
          {y.year.split("").map((d, k) => (
            <span key={k} className="dg" aria-hidden="true">
              <i style={{ animationDelay: `${0.18 + k * 0.08}s` }}>{d}</i>
            </span>
          ))}
        </span>
        <span className="tls-rule" aria-hidden="true" />
        <h3>{y.title}</h3>
        {y.text && <p>{y.text}</p>}
      </div>
      {ph?.credit && (
        <a className="tls-credit" href={ph.page} target="_blank" rel="noopener noreferrer" tabIndex={state === "out" ? -1 : undefined}>
          Foto: {ph.credit}
        </a>
      )}
    </article>
  );
}

export default function Timeline({ years }: { years: Year[] }) {
  const n = years.length;
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  const [started, setStarted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hover, setHover] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLOListElement>(null);
  const outTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchX = useRef<number | null>(null);

  const iRef = useRef(0);
  const go = useCallback(
    (to: number, d?: 1 | -1) => {
      const cur = iRef.current;
      const next = (to + n) % n;
      if (cur === next) return;
      iRef.current = next;
      setDir(d ?? (next > cur ? 1 : -1));
      setPrev(cur);
      setI(next);
      if (outTimer.current) clearTimeout(outTimer.current);
      outTimer.current = setTimeout(() => setPrev(null), ANIM + 100);
    },
    [n],
  );

  /* Koʻrinish, tab va harakatni kamaytirish sozlamasi */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting);
      if (e.isIntersecting) setStarted(true);
    }, { threshold: 0.35 });
    io.observe(el);
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMq = () => setReduced(mq.matches);
    mq.addEventListener("change", onMq);
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      mq.removeEventListener("change", onMq);
      document.removeEventListener("visibilitychange", onVis);
      if (outTimer.current) clearTimeout(outTimer.current);
    };
  }, []);

  const running = started && visible && !hover && !paused && !reduced && !tabHidden;

  /* Telefonda tanlangan yilni koʻrinadigan joyga surish */
  useEffect(() => {
    const r = railRef.current, b = r?.children[i] as HTMLElement | undefined;
    if (r && b && r.scrollWidth > r.clientWidth) r.scrollTo({ left: b.offsetLeft - r.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" });
  }, [i]);

  const nextPh = yearPhoto(years[(i + 1) % n]);

  return (
    <div className={`tl-wrap${started ? " go" : ""}`} ref={root}>
      <div className="tl-rail-box">
        <div className="tl-line">
          <i style={{ width: started ? `${(i / (n - 1)) * 100}%` : 0 }} />
        </div>
        <ol className="tl-rail" ref={railRef} style={{ ["--n" as string]: n }}>
          {years.map((y, k) => (
            <li key={y.year} className={`${k === i ? "on" : ""}${k <= i ? " past" : ""}`}>
              <button type="button" onClick={() => go(k)} aria-label={`${y.year} — ${y.title}`} aria-current={k === i ? "step" : undefined}>
                <span className="tl-dot" />
                <b>{y.year}</b>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div
        className="tls"
        role="region"
        aria-roledescription="carousel"
        aria-label="10 yil solnomasi"
        tabIndex={0}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") e.preventDefault(), go(i + 1, 1);
          if (e.key === "ArrowLeft") e.preventDefault(), go(i - 1, -1);
        }}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 50) go(dx < 0 ? i + 1 : i - 1, dx < 0 ? 1 : -1);
        }}
      >
        {prev !== null && <Slide key={`o${prev}-${i}`} y={years[prev]} state="out" dir={dir} />}
        <Slide key={`i${i}`} y={years[i]} state="in" dir={dir} priority={i === 0} />
        {nextPh && (
          <div className="tls-pre" aria-hidden="true">
            <Image src={nextPh.src} alt="" fill sizes="(max-width: 1100px) 100vw, 1300px" quality={85} />
          </div>
        )}

        <div className="tls-nav">
          <button type="button" aria-label="Oldingi yil" onClick={() => go(i - 1, -1)}>
            <Chev />
          </button>
          <span className="tls-count" aria-live="polite">
            <b>{String(i + 1).padStart(2, "0")}</b> / {String(n).padStart(2, "0")}
          </span>
          <button type="button" aria-label="Keyingi yil" onClick={() => go(i + 1, 1)}>
            <Chev />
          </button>
          {!reduced && (
            <button type="button" className="tls-play" aria-label={paused ? "Avtomatik aylanishni yoqish" : "Pauza"} onClick={() => setPaused((v) => !v)}>
              {paused ? (
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M6 4v12l10-6z" fill="currentColor" />
                </svg>
              ) : (
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M6 4h3v12H6zM11 4h3v12h-3z" fill="currentColor" />
                </svg>
              )}
            </button>
          )}
        </div>
        <div className="tls-bar" aria-hidden="true">
          {/* Avtomatik aylanish shu chiziq tugashi bilan boshqariladi: pauzada chiziq ham, vaqt ham toʻxtaydi */}
          <i key={i} className={running ? "" : "hold"} style={{ animationDuration: `${DURATION}ms` }} onAnimationEnd={() => go(iRef.current + 1, 1)} />
        </div>
      </div>
    </div>
  );
}
