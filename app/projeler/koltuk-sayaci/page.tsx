import type { Metadata } from "next";
import KoltukSayaciLanding from "@/components/koltuk/KoltukSayaciLanding";
import { PROJECTS } from "@/content/projects";
import { safeJsonLd, softwareApplicationJsonLd } from "@/lib/structured-data";

const project = PROJECTS.find((item) => item.slug === "koltuk-sayaci");

export const metadata: Metadata = {
  title: "Koltuk Sayacı — Kabini tek tıkla say",
  description:
    "18+ koltuk, INFT, WCH, CHLD ve refakatçi sayısını yolcu listesinden tek tıkla çıkaran Chrome uzantısı.",
  alternates: {
    canonical: "/projeler/koltuk-sayaci",
  },
};

export default function KoltukSayaciPage() {
  return (
    <>
      {project ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd(softwareApplicationJsonLd(project)),
          }}
        />
      ) : null}
      <KoltukSayaciLanding />
    </>
  );
}
