import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "sonner";
import { env } from "@/lib/env";
import { site } from "@/lib/site";
import { OG_IMAGE, SEO_KEYWORDS } from "@/lib/seo";

// Polices hébergées localement (préchargées, sans requête externe)
const inter = localFont({
  src: "../fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});
const cormorant = localFont({
  src: [
    { path: "../fonts/cormorant-garamond-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/cormorant-garamond-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

const DEFAULT_TITLE = "Juris-Excellence — Assistance administrative à Abidjan";

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: DEFAULT_TITLE, template: `%s · ${site.name}` },
  description: site.metaDescription,
  applicationName: site.legalName,
  keywords: SEO_KEYWORDS,
  authors: [{ name: site.legalName }],
  creator: site.legalName,
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "fr_CI", siteName: site.legalName, title: DEFAULT_TITLE, description: site.metaDescription, url: "/", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", title: DEFAULT_TITLE, description: site.metaDescription, images: [OG_IMAGE.url] },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#101E35" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${cormorant.variable}`}>
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{ classNames: { toast: "!rounded-md !border-navy/10 !font-sans", title: "!text-navy" } }}
          richColors
          closeButton
        />
      </body>
    </html>
  );
}
