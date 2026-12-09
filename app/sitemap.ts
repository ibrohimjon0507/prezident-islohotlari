import type { MetadataRoute } from "next";
import { getContent } from "@/lib/store";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const c = await getContent();
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    ...c.categories.map((k) => ({ url: `${SITE_URL}/natijalar/${k.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
