import type { Metadata } from "next";
import QmanSite from "@/components/qman/QmanSite";
import { QMAN } from "@/lib/qman";
import { hairSalonJsonLd, QMAN_URL } from "@/lib/qman-seo";
import { safeJsonLd } from "@/lib/structured-data";

const title = "Q Man Hair Club — Ordu Erkek Kuaförü | Online Randevu";
const description =
  "Q Man Hair Club: Ordu Altınordu Atatürk Bulvarı'nda erkek kuaförü. Saç kesimi, sakal tasarımı, çocuk saç kesimi, saç boyama ve düzleştirme. Online randevu al, sıra bekleme. ☎ 0540 006 52 53";

export const metadata: Metadata = {
  // Ayrı adres bağlanınca paylaşım görseli de o adresten verilsin
  metadataBase: new URL(QMAN_URL),
  title: { absolute: title },
  description,
  keywords: [
    "Q Man Hair Club",
    "Qman Ordu",
    "Ordu erkek kuaförü",
    "Ordu berber",
    "Altınordu kuaför",
    "Ordu kuaför randevu",
    "Atatürk Bulvarı kuaför",
    "Ordu saç kesimi",
    "Ordu sakal tıraşı",
  ],
  alternates: { canonical: QMAN_URL },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: QMAN.name,
    url: QMAN_URL,
    title,
    description,
  },
  twitter: { card: "summary_large_image", title, description },
  other: {
    "geo.region": "TR-52",
    "geo.placename": "Altınordu, Ordu",
  },
};

export default function QmanPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(hairSalonJsonLd()) }} />
      <QmanSite />
    </>
  );
}
