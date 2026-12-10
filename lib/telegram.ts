/**
 * Telegram bot orqali xabar yuborish (faqat serverda).
 *
 * Muhit oʻzgaruvchilari:
 *   TELEGRAM_BOT_TOKEN — @BotFather bergan token
 *   TELEGRAM_CHAT_ID   — xabarlar boradigan chat (shaxsiy chat, guruh yoki kanal ID)
 */

const API = "https://api.telegram.org";
const token = () => process.env.TELEGRAM_BOT_TOKEN?.trim() || "";
export const tgChatId = () => process.env.TELEGRAM_CHAT_ID?.trim() || "";
export const tgHasToken = () => Boolean(token());
export const tgConfigured = () => Boolean(token() && tgChatId());

/** Telegram HTML rejimi uchun ekranlash */
export const tgEsc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

type TgResult<T> = { ok: true; result: T } | { ok: false; description?: string; error_code?: number };

async function call<T>(method: string, body?: Record<string, unknown>): Promise<TgResult<T>> {
  if (!token()) return { ok: false, description: "TELEGRAM_BOT_TOKEN oʻrnatilmagan" };
  try {
    const res = await fetch(`${API}/bot${token()}/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body ?? {}),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    return (await res.json()) as TgResult<T>;
  } catch (e) {
    return { ok: false, description: e instanceof Error ? e.message : "Telegram bilan aloqa yoʻq" };
  }
}

export async function tgSend(html: string, chatId = tgChatId()) {
  if (!chatId) return { ok: false as const, description: "TELEGRAM_CHAT_ID oʻrnatilmagan" };
  return call<unknown>("sendMessage", { chat_id: chatId, text: html, parse_mode: "HTML", link_preview_options: { is_disabled: true } });
}

export async function tgMe() {
  return call<{ id: number; username: string; first_name: string }>("getMe");
}

export type TgChat = { id: string; type: string; name: string };

/** Botga oxirgi yozgan chatlar — chat ID ni topish uchun */
export async function tgRecentChats(): Promise<{ ok: true; chats: TgChat[] } | { ok: false; error: string }> {
  type Upd = { message?: { chat: Chat }; channel_post?: { chat: Chat }; my_chat_member?: { chat: Chat } };
  type Chat = { id: number; type: string; title?: string; username?: string; first_name?: string; last_name?: string };
  const r = await call<Upd[]>("getUpdates", { limit: 100, allowed_updates: ["message", "channel_post", "my_chat_member"] });
  if (!r.ok) return { ok: false, error: r.description || "Telegram xatosi" };
  const map = new Map<string, TgChat>();
  for (const u of r.result) {
    const c = u.message?.chat ?? u.channel_post?.chat ?? u.my_chat_member?.chat;
    if (!c) continue;
    const name = c.title || [c.first_name, c.last_name].filter(Boolean).join(" ") || (c.username ? `@${c.username}` : String(c.id));
    map.set(String(c.id), { id: String(c.id), type: c.type, name });
  }
  return { ok: true, chats: [...map.values()] };
}
