import { renderOgCard } from "@/lib/og";

export const alt = "Caner Kaya — Operasyonu sadeleştiren araçlar";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgCard({
    bg: "#120E2E",
    backgroundImage:
      "linear-gradient(180deg, #120E2E 0%, #2A1B54 22%, #5B2C6F 42%, #B8456B 62%, #F07A3E 80%, #FFC58A 100%)",
    ink: "#F7F1EA",
    accent: "#FFB37A",
    kicker: "Havacılık operasyonları & otomasyon",
    title: "Operasyonu sadeleştiren araçlar.",
    subtitle: "Havacılık araçları · Haberler · Sözlük",
  });
}
