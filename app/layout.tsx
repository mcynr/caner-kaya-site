import type { Metadata } from "next";
import CleanAnchors from "@/components/CleanAnchors";
import "./globals.css";

export const metadata: Metadata = {
  title: "Caner Kaya — Aviation Portfolio",
  description: "Havacılık operasyonları için otomasyon araçları ve projeler.",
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
