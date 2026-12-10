import { NextResponse } from "next/server";
import { z } from "zod";
import { getContent } from "@/lib/store";
import { tgConfigured, tgEsc, tgSend } from "@/lib/telegram";

/** Saytdagi “Aloqa” formasi: xabarni Telegram botga yuboradi */

const Body = z.object({
  name: z.string().trim().min(2, "Ismingizni yozing").max(80, "Ism juda uzun"),
  phone: z.string().trim().max(40, "Telefon/Telegram juda uzun").optional().default(""),
  message: z.string().trim().min(5, "Xabar juda qisqa").max(2000, "Xabar 2000 belgidan oshmasin"),
  /** Spam-botlar uchun yashirin maydon: odam uni toʻldirmaydi */
  website: z.string().optional().default(""),
});

// Oddiy cheklov: bir IP dan 10 daqiqada 5 ta xabar (har bir server nusxasi uchun alohida)
const WINDOW = 10 * 60 * 1000;
const LIMIT = 5;
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (list.length >= LIMIT) return true;
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  // Faqat oʻz saytimizdan kelgan soʻrovlar
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return fail("Ruxsat yoʻq", 403);

  const c = await getContent();
  if (!c.contact.enabled) return fail("Aloqa formasi vaqtincha oʻchirilgan", 403);
  if (!tgConfigured()) return fail("Aloqa xizmati hali sozlanmagan. Keyinroq urinib koʻring.", 503);

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return fail("Notoʻgʻri soʻrov");
  }
  const p = Body.safeParse(json);
  if (!p.success) return fail(p.error.issues[0].message);
  const { name, phone, message, website } = p.data;
  if (website) return NextResponse.json({ ok: true }); // bot — jimgina qabul qilgandek

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (limited(ip)) return fail("Juda koʻp xabar yuborildi. Birozdan keyin urinib koʻring.", 429);

  const page = req.headers.get("referer") ?? "";
  const text = [
    "📩 <b>Saytdan yangi murojaat</b>",
    "",
    `<b>Ism:</b> ${tgEsc(name)}`,
    phone ? `<b>Aloqa:</b> ${tgEsc(phone)}` : null,
    "",
    tgEsc(message),
    "",
    page ? `<i>Sahifa: ${tgEsc(page)}</i>` : null,
  ]
    .filter((l) => l !== null)
    .join("\n");

  const r = await tgSend(text);
  if (!r.ok) {
    console.error("[contact] Telegramga yuborilmadi:", r.description);
    return fail("Xabarni yuborib boʻlmadi. Birozdan keyin qayta urinib koʻring.", 502);
  }
  return NextResponse.json({ ok: true });
}
