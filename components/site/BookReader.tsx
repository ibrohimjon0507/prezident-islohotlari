"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { bookDownloadUrl, type Book } from "@/lib/content";

/**
 * Kitobni saytning oʻzida oʻqish oynasi (pdf.js).
 * pdf.js faqat oyna ochilganda yuklanadi; sahifalar ekranga yaqinlashganda chiziladi,
 * uzoqlashganda xotira uchun tozalanadi.
 */
type Status = { kind: "loading"; pct: number } | { kind: "ready" } | { kind: "error" };

const ZOOMS = [0.6, 0.75, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2, 2.5];
const BASE_W = 860; // 100% da sahifaning eng katta kengligi (px)

export default function BookReader({ book, onClose }: { book: Book; onClose: () => void }) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "loading", pct: 0 });
  const [ratio, setRatio] = useState(1.414); // balandlik / kenglik (1-sahifa boʻyicha)
  const [zi, setZi] = useState(3);
  const [boxW, setBoxW] = useState(0);
  const [page, setPage] = useState(1);
  const [jump, setJump] = useState("1");
  const scroller = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const download = bookDownloadUrl(book.file);

  /* PDF ni yuklash */
  useEffect(() => {
    let dead = false;
    let task: { destroy: () => Promise<void> } | null = null;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
        const t = pdfjs.getDocument({ url: book.file, disableAutoFetch: true, disableStream: false });
        task = t;
        t.onProgress = ({ loaded: l, total }: { loaded: number; total: number }) => {
          if (!dead && total) setStatus((s) => (s.kind === "loading" ? { kind: "loading", pct: Math.min(99, Math.round((l / total) * 100)) } : s));
        };
        const loaded = await t.promise;
        if (dead) return;
        const first = await loaded.getPage(1);
        const vp = first.getViewport({ scale: 1 });
        setRatio(vp.height / vp.width);
        setDoc(loaded);
        setStatus({ kind: "ready" });
      } catch (e) {
        console.warn("[kitob] PDF ochilmadi", e);
        if (!dead) setStatus({ kind: "error" });
      }
    })();
    return () => {
      dead = true;
      task?.destroy();
    };
  }, [book.file]);

  /* Oyna: scroll qulfi, fokus, Esc */
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const old = html.style.overflow;
    html.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = old;
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  /* Konteyner kengligi */
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBoxW(el.clientWidth));
    ro.observe(el);
    setBoxW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const pageW = Math.round(Math.min(Math.max(boxW - 32, 200), BASE_W) * ZOOMS[zi]);
  const pageH = Math.round(pageW * ratio);
  const total = doc?.numPages ?? 0;

  /* Joriy sahifani aniqlash */
  const onScroll = useCallback(() => {
    const el = scroller.current;
    if (!el || !total) return;
    const gap = 16;
    const p = Math.min(total, Math.max(1, Math.floor((el.scrollTop + el.clientHeight * 0.35) / (pageH + gap)) + 1));
    setPage(p);
  }, [pageH, total]);
  useEffect(() => {
    setJump(String(page));
  }, [page]);

  const goTo = (p: number) => {
    const el = scroller.current;
    if (!el || !total) return;
    const n = Math.min(total, Math.max(1, p));
    el.scrollTo({ top: (n - 1) * (pageH + 16), behavior: "smooth" });
  };

  /* Zoom oʻzgarganda joriy sahifada qolish */
  const zoomTo = (next: number) => {
    const el = scroller.current;
    const keep = page;
    setZi(next);
    requestAnimationFrame(() => {
      if (!el) return;
      const w = Math.round(Math.min(Math.max(el.clientWidth - 32, 200), BASE_W) * ZOOMS[next]);
      el.scrollTop = (keep - 1) * (Math.round(w * ratio) + 16);
    });
  };

  /* Klaviatura: ← → sahifalar, + − zoom */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT") return;
      if (e.key === "ArrowRight" || e.key === "PageDown") (e.preventDefault(), goTo(page + 1));
      else if (e.key === "ArrowLeft" || e.key === "PageUp") (e.preventDefault(), goTo(page - 1));
      else if ((e.key === "+" || e.key === "=") && zi < ZOOMS.length - 1) zoomTo(zi + 1);
      else if (e.key === "-" && zi > 0) zoomTo(zi - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="rdr" role="dialog" aria-modal="true" aria-label={`${book.title} — onlayn oʻqish`}>
      <header className="rdr-bar">
        <div className="rdr-ttl">
          <small>SHAVKAT MIRZIYOYEV</small>
          <b>{book.title}</b>
        </div>

        <div className="rdr-tools">
          {total > 0 && (
            <form
              className="rdr-pg"
              onSubmit={(e) => {
                e.preventDefault();
                goTo(parseInt(jump, 10) || 1);
              }}
            >
              <button type="button" onClick={() => goTo(page - 1)} disabled={page <= 1} aria-label="Oldingi sahifa">
                <Chevron dir="up" />
              </button>
              <input value={jump} inputMode="numeric" aria-label="Sahifa raqami" onChange={(e) => setJump(e.target.value.replace(/\D/g, ""))} onBlur={() => setJump(String(page))} />
              <span>/ {total}</span>
              <button type="button" onClick={() => goTo(page + 1)} disabled={page >= total} aria-label="Keyingi sahifa">
                <Chevron dir="down" />
              </button>
            </form>
          )}
          {status.kind === "ready" && (
            <div className="rdr-zoom">
              <button type="button" onClick={() => zoomTo(zi - 1)} disabled={zi <= 0} aria-label="Kichraytirish">
                −
              </button>
              <span>{Math.round(ZOOMS[zi] * 100)}%</span>
              <button type="button" onClick={() => zoomTo(zi + 1)} disabled={zi >= ZOOMS.length - 1} aria-label="Kattalashtirish">
                +
              </button>
            </div>
          )}
          <a className="rdr-dl" href={download} download target="_blank" rel="noopener noreferrer">
            <DownloadIcon />
            <span>Yuklab olish</span>
          </a>
        </div>
          <button ref={closeBtn} type="button" className="rdr-x" onClick={onClose} aria-label="Yopish">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
      </header>

      <div className="rdr-body" ref={scroller} onScroll={onScroll}>
        {status.kind === "loading" && (
          <div className="rdr-state">
            <div className="rdr-book" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <p>Kitob ochilmoqda… {status.pct > 0 ? `${status.pct}%` : ""}</p>
            <span className="rdr-prog">
              <i style={{ width: `${Math.max(4, status.pct)}%` }} />
            </span>
          </div>
        )}
        {status.kind === "error" && (
          <div className="rdr-state">
            <p>Kitobni bu yerda ochib boʻlmadi.</p>
            <p className="rdr-sub">Faylni yuklab olib oʻqishingiz yoki brauzerda ochishingiz mumkin.</p>
            <div className="rdr-acts">
              <a className="btn btn-teal" href={download} download target="_blank" rel="noopener noreferrer">
                Yuklab olish
              </a>
              <a className="btn btn-out" href={book.file} target="_blank" rel="noopener noreferrer">
                Brauzerda ochish
              </a>
            </div>
          </div>
        )}
        {doc && pageW > 0 && (
          <div className="rdr-pages">
            {Array.from({ length: total }, (_, i) => (
              <Page key={i} doc={doc} n={i + 1} w={pageW} h={pageH} root={scroller} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* Bitta sahifa: ekranga yaqinlashganda chiziladi */
function Page({ doc, n, w, h, root }: { doc: PDFDocumentProxy; n: number; w: number; h: number; root: RefObject<HTMLDivElement | null> }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(n <= 2);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { root: root.current, rootMargin: "1200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [root]);

  useEffect(() => {
    const cv = canvas.current;
    if (!near || !cv) {
      if (cv) {
        cv.width = cv.height = 0; // xotirani boʻshatish
        setDrawn(false);
      }
      return;
    }
    let task: RenderTask | null = null;
    let dead = false;
    (async () => {
      try {
        const pg = await doc.getPage(n);
        if (dead) return;
        const base = pg.getViewport({ scale: 1 });
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        const vp = pg.getViewport({ scale: (w / base.width) * dpr });
        const off = document.createElement("canvas");
        off.width = Math.floor(vp.width);
        off.height = Math.floor(vp.height);
        task = pg.render({ canvas: off, viewport: vp });
        await task.promise;
        if (dead) return;
        cv.width = off.width;
        cv.height = off.height;
        cv.getContext("2d")?.drawImage(off, 0, 0);
        setDrawn(true);
      } catch {
        /* bekor qilingan render — eʼtiborsiz */
      }
    })();
    return () => {
      dead = true;
      task?.cancel();
    };
  }, [near, doc, n, w]);

  return (
    <div ref={box} className={`rdr-page${drawn ? " on" : ""}`} style={{ width: w, height: h }} data-page={n}>
      <canvas ref={canvas} style={{ width: w, height: h }} aria-label={`${n}-sahifa`} />
      {!drawn && <span className="rdr-num">{n}</span>}
    </div>
  );
}

function Chevron({ dir }: { dir: "up" | "down" }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: dir === "up" ? "rotate(180deg)" : undefined }}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
    </svg>
  );
}
