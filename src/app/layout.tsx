import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "./globals.css";
import { Toaster } from "sonner";
import { env } from "@/lib/env";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: `${site.name} — ${site.tagline} à Abidjan`, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: { type: "website", locale: "fr_CI", siteName: site.legalName },
};

export const viewport: Viewport = { themeColor: "#101E35" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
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
