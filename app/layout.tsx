import type { Metadata, Viewport } from "next";
import UIProvider from "@/components/ui/UIProvider";
import { SITE_DESC, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s — ${SITE_NAME}` },
  description: SITE_DESC,
  applicationName: SITE_NAME,
  keywords: ["Prezident islohotlari", "Yangi Oʻzbekiston", "Shavkat Mirziyoyev", "islohotlar 10 yilligi", "2016–2026", "Yoshlar parlamenti"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "uz_UZ",
    url: "/",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESC,
    images: [{ url: "/photos/hero.jpg", alt: SITE_TITLE }],
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESC, images: ["/photos/hero.jpg"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b2350" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz">
      <head>
        <link rel="preload" href="/fonts/noto-serif-display-latin-wdth-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/noto-serif-latin-wdth-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
        {/* JavaScript oʻchiq boʻlsa ham sahifa koʻrinsin: yuklanish ekrani va paydo boʻlish animatsiyasi oʻchiriladi */}
        <noscript>
          <style>{`#pre{display:none}.rv,.tl-wrap{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <UIProvider>{children}</UIProvider>
      </body>
    </html>
  );
}
