import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryView from "@/components/site/CategoryView";
import { getContent } from "@/lib/store";

type P = { params: Promise<{ slug: string }> };

/** Sahifalar oldindan tayyorlanadi va soatiga bir marta (yoki admin saqlaganda) yangilanadi */
export const revalidate = 3600;

export async function generateStaticParams() {
  const c = await getContent();
  return c.categories.map((k) => ({ slug: k.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const c = await getContent();
  const k = c.categories.find((x) => x.slug === slug);
  if (!k) return { title: "Boʻlim topilmadi", robots: { index: false } };
  const description = k.intro || `${k.title}: ${k.sub ? `${k.sub} — ` : ""}avval va hozir. Prezident islohotlarining 10 yillik natijalari.`;
  const url = `/natijalar/${k.slug}`;
  const images = k.photo ? [{ url: k.photo, alt: k.title }] : undefined;
  return {
    title: k.title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", locale: "uz_UZ", siteName: "Islohotdan natijaga", url, title: k.title, description, images },
  };
}

export default async function CategoryPage({ params }: P) {
  const { slug } = await params;
  const c = await getContent();
  const k = c.categories.find((x) => x.slug === slug);
  if (!k) notFound();
  return <CategoryView c={c} k={k} />;
}
