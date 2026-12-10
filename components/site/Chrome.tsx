"use client";
/** Sarlavha (header) va pastki qism (footer) — barcha sahifalar uchun umumiy */
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useUI } from "@/components/ui/UIProvider";
import { BorderStrip, Rosette, Skyline } from "@/components/ornaments/Ornaments";
import { IcFacebook, IcInstagram, IcTelegram, IcYoutube } from "@/components/icons/Icons";
import { FOOTER_NAV, NAV } from "@/lib/data";
import type { SiteContent } from "@/lib/content";
import { esc } from "@/lib/site";

/** "#id" havolasi: bosh sahifada silliq aylantiradi, boshqa sahifadan bosh sahifaga olib boradi */
export function useAnchor() {
  const path = usePathname();
  const router = useRouter();
  return (href: string, after?: () => void) => (e: React.MouseEvent) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    after?.();
    if (path !== "/") return router.push("/" + href);
    const t = document.querySelector(href);
    if (t) scrollTo({ top: t.getBoundingClientRect().top + scrollY - 80, behavior: "smooth" });
    else if (href === "#top") scrollTo({ top: 0, behavior: "smooth" });
  };
}

export function Brand({ light }: { light?: boolean }) {
  return (
    <span className={`brand${light ? " light" : ""}`}>
      <Rosette tone={light ? "gold" : "navy"} className="brand-ros" />
      <span className="brand-t">
        <b>ISLOHOTDAN</b>
        <b>NATIJAGA</b>
        <small>2016 · 2026</small>
      </span>
      {/* Yoshlar parlamenti logosi faqat yuqoridagi menyuda, yozuvdan keyin */}
      {!light && (
        <>
          <i className="brand-sep" aria-hidden="true" />
          <Image src="/brand/yp-dark.png" alt="Yoshlar parlamenti" width={863} height={573} className="brand-logo" priority />
        </>
      )}
    </span>
  );
}

/** Sayt boʻyicha oddiy qidiruv: dasturlar, natijalar, solnoma, kitoblar */
type Hit = { title: string; text: string; href: string; tag: string };
function searchSite(c: SiteContent, q: string): Hit[] {
  const norm = (s: string) => s.toLowerCase().replace(/[ʻʼ‘’'`]/g, "");
  const words = norm(q).split(/\s+/).filter(Boolean);
  const match = (...parts: string[]) => {
    const hay = norm(parts.join(" "));
    return words.every((w) => hay.includes(w));
  };
  const out: Hit[] = [];
  c.programs.forEach((p) => match(p.title, p.text) && out.push({ title: p.title, text: p.text, href: "/#dasturlar", tag: "Milliy dastur" }));
  c.categories.forEach(
    (k) =>
      match(k.title, k.sub, k.intro, ...k.items.map((i) => i.label + " " + i.note)) &&
      out.push({ title: k.title, text: k.sub || k.intro, href: `/natijalar/${k.slug}`, tag: "Natijalar" }),
  );
  c.timeline.forEach((y) => match(y.year, y.title, y.text) && out.push({ title: `${y.year} — ${y.title}`, text: y.text, href: "/#solnoma", tag: "Solnoma" }));
  c.lifeCards.forEach((l) => match(l.title, l.text) && out.push({ title: l.title, text: l.text, href: "/#media", tag: "Media" }));
  c.opportunities.forEach((o) => match(o.title, o.text) && out.push({ title: o.title, text: o.text, href: o.url || "/#media", tag: "Imkoniyatlar" }));
  c.books.forEach((b) => match(b.title, b.text) && out.push({ title: b.title, text: b.text, href: "/#asarlar", tag: "Prezident asarlari" }));
  return out.slice(0, 12);
}

export function Header({ c }: { c: SiteContent }) {
  const { toast, openModal } = useUI();
  const go = useAnchor();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [lang, setLang] = useState("UZ");
  const [langOpen, setLangOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState("");
  /** Hozircha sayt faqat oʻzbek (lotin) tilida: boshqa tilni tanlaganda aldamchi oʻzgarish oʻrniga xabar chiqadi */
  const pickLang = (l: string) => {
    setLangOpen(false);
    if (l !== "UZ") toast(`${l} versiyasi tayyorlanmoqda`);
    else setLang(l);
  };

  useEffect(() => {
    const onScroll = () => {
      setScrolled(scrollY > 10);
      let cur = "";
      for (const n of NAV) {
        const e = document.querySelector(n.href);
        if (e && e.getBoundingClientRect().top < 160) cur = n.href;
      }
      setActive(cur);
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    const close = (e: Event) => {
      if (!(e.target as Element).closest?.(".lang")) setLangOpen(false);
    };
    document.addEventListener("click", close);
    return () => {
      removeEventListener("scroll", onScroll);
      document.removeEventListener("click", close);
    };
  }, []);
  useEffect(() => {
    document.body.classList.toggle("menu-open", menu);
  }, [menu]);

  return (
    <header className={`hdr${scrolled ? " sc" : ""}`}>
      <div className="wrap hdr-in">
        <Link href="/" className="logo" aria-label="Islohotdan natijaga — bosh sahifa">
          <Brand />
        </Link>
        <nav className={`nav${menu ? " open" : ""}`} aria-label="Asosiy menyu">
          {NAV.map((n) => (
            <a key={n.href} href={"/" + n.href} className={active === n.href ? "on" : undefined} onClick={go(n.href, () => setMenu(false))}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="tools">
          <i className="vsep" aria-hidden="true" />
          <form
            className="search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              const term = q.trim();
              if (term.length < 2) return toast("Kamida 2 ta harf yozing");
              const hits = searchSite(c, term);
              const list = hits.length
                ? `<ul class="m-hits">${hits
                    .map((h) => `<li><a href="${esc(h.href)}"><small>${esc(h.tag)}</small><b>${esc(h.title)}</b>${h.text ? `<span>${esc(h.text.slice(0, 140))}${h.text.length > 140 ? "…" : ""}</span>` : ""}</a></li>`)
                    .join("")}</ul>`
                : `<p>Hech narsa topilmadi. Boshqa soʻz bilan urinib koʻring.</p>`;
              openModal(`<p class="m-tag">QIDIRUV</p><h3>“${esc(term)}”</h3>${list}`, (root) =>
                root.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => document.querySelector<HTMLButtonElement>(".mbox .x")?.click())),
              );
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
              <path d="M15.5 15.5L21 21" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Qidirish..." aria-label="Qidirish" />
          </form>
          <div className={`lang${langOpen ? " open" : ""}`}>
            <button type="button" onClick={() => setLangOpen((v) => !v)} aria-haspopup="listbox" aria-expanded={langOpen}>
              {lang}
              <svg viewBox="0 0 12 8" aria-hidden="true">
                <path d="M1.5 1.5l4.5 4.5 4.5-4.5" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
            <ul role="listbox">
              {["UZ", "ЎЗ", "RU", "EN"].map((l) => (
                <li
                  key={l}
                  role="option"
                  tabIndex={langOpen ? 0 : -1}
                  aria-selected={l === lang}
                  onClick={() => pickLang(l)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") e.preventDefault(), pickLang(l);
                  }}
                >
                  {l}
                </li>
              ))}
            </ul>
          </div>
          <button type="button" className="burger" aria-label="Menyu" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}

/** “Aloqa” oynasi: xabar /api/contact orqali Telegram botga boradi */
function contactHtml(text: string) {
  return `<h3>Aloqa</h3><p>${esc(text || "Taklif va murojaatlaringizni yuboring.")}</p>
<form class="m-form" novalidate>
  <input name="name" required minlength="2" maxlength="80" placeholder="Ismingiz" autocomplete="name">
  <input name="phone" maxlength="40" placeholder="Telefon yoki Telegram (ixtiyoriy)" autocomplete="tel">
  <textarea name="message" required minlength="5" maxlength="2000" rows="4" placeholder="Xabar"></textarea>
  <input name="website" tabindex="-1" autocomplete="off" class="m-hp" aria-hidden="true">
  <p class="m-err" role="alert" hidden></p>
  <button class="btn btn-teal" type="submit">Yuborish</button>
</form>`;
}

export function Footer({ c }: { c: SiteContent }) {
  const { toast, openModal, closeModal } = useUI();
  const go = useAnchor();
  const { credit, social } = c;
  const contact = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!c.contact.enabled) return openModal(`<h3>Aloqa</h3><p>${esc(c.contact.text || "Aloqa formasi vaqtincha ishlamayapti.")}</p>`);
    openModal(contactHtml(c.contact.text), (r) => {
      const f = r.querySelector("form");
      if (!f) return;
      const err = f.querySelector<HTMLElement>(".m-err")!;
      const btn = f.querySelector<HTMLButtonElement>("button")!;
      f.onsubmit = async (ev) => {
        ev.preventDefault();
        const d = Object.fromEntries(new FormData(f)) as Record<string, string>;
        const show = (m: string) => ((err.textContent = m), (err.hidden = false));
        err.hidden = true;
        if ((d.name ?? "").trim().length < 2) return show("Ismingizni yozing.");
        if ((d.message ?? "").trim().length < 5) return show("Xabar juda qisqa.");
        btn.disabled = true;
        btn.textContent = "Yuborilmoqda…";
        try {
          const res = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(d) });
          const j = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
          if (!res.ok || !j.ok) throw new Error(j.error || "Xabarni yuborib boʻlmadi.");
          closeModal();
          toast("Rahmat! Xabaringiz yuborildi.");
        } catch (x) {
          show(x instanceof Error ? x.message : "Xabarni yuborib boʻlmadi.");
          btn.disabled = false;
          btn.textContent = "Yuborish";
        }
      };
    });
  };
  const socials = (
    [
      ["Telegram", IcTelegram, social.telegram],
      ["Facebook", IcFacebook, social.facebook],
      ["Instagram", IcInstagram, social.instagram],
      ["YouTube", IcYoutube, social.youtube],
    ] as const
  ).filter(([, , url]) => url);
  return (
    <footer className="ftr">
      <BorderStrip className="ftr-strip" />
      <div className="wrap ftr-in">
        <Link href="/" className="logo gold" aria-label="Bosh sahifa">
          <Brand light />
        </Link>
        <nav aria-label="Pastki menyu">
          {FOOTER_NAV.map((n) => (
            <a key={n.href} href={"/" + n.href} onClick={n.href === "#aloqa" ? contact : go(n.href)}>
              {n.label}
            </a>
          ))}
        </nav>
        {socials.length > 0 ? (
          <div className="soc">
            {socials.map(([n, C, url]) => (
              <a key={n} href={url} aria-label={n} target="_blank" rel="noopener noreferrer">
                <C />
              </a>
            ))}
          </div>
        ) : (
          <div className="soc" aria-hidden="true" />
        )}
      </div>
      <div className="wrap ftr-sky">
        <Skyline className="sky" />
      </div>
      <div className="wrap ftr-bot">
        <span>Barcha huquqlar himoyalangan, 2026.</span>
        <span className="ftr-motto">Oʻzbekiston — katta imkoniyatlar mamlakati</span>
        {credit.name ? (
          <span className="credit">
            {credit.label || "Sayt yaratuvchisi"}:{" "}
            {credit.url ? (
              <a href={credit.url} target="_blank" rel="noopener noreferrer">
                {credit.name}
              </a>
            ) : (
              <b>{credit.name}</b>
            )}
          </span>
        ) : (
          <span />
        )}
      </div>
    </footer>
  );
}
