import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-guard";

const IMAGES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MB = 1024 * 1024;

/** Admin paneldan rasm va kitob (PDF) yuklash uchun vaqtinchalik token beradi (fayl brauzerdan toʻgʻridan-toʻgʻri Blob'ga yuklanadi) */
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await isAdmin())) throw new Error("Ruxsat yoʻq");
        if (!pathname.startsWith("uploads/")) throw new Error("Notoʻgʻri yoʻl");
        // Kitoblar: uploads/kitob-....pdf, 150 MB gacha
        if (pathname.startsWith("uploads/kitob-") && pathname.toLowerCase().endsWith(".pdf"))
          return { allowedContentTypes: ["application/pdf"], maximumSizeInBytes: 150 * MB, addRandomSuffix: true };
        return { allowedContentTypes: IMAGES, maximumSizeInBytes: 30 * MB, addRandomSuffix: true };
      },
    });
    return NextResponse.json(json);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Yuklashda xato" }, { status: 400 });
  }
}
