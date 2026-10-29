import type { Metadata, Viewport } from "next";
import CleanAnchors from "@/components/CleanAnchors";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Caner Kaya — Havacılık araçları ve haberleri",
    template: "%s — Caner Kaya",
  },
  description:
    "Havacılık operasyonları için otomasyon araçları, güncel havacılık haberleri ve sade Türkçe havacılık sözlüğü.",
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
  },
  alternates: {
    canonical: "/",
  },
};

export const viewport: Viewport = {
  themeColor: "#120E2E",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="antialiased">
        <CleanAnchors />
        {children}
      </body>
    </html>
  );
}
