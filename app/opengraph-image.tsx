import { renderOgCard } from "@/lib/og";

export const alt = "Caner Kaya — Operasyonu sadeleştiren araçlar";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgCard({
    bg: "#F3EEE5",
    ink: "#111111",
    accent: "#FF5A1F",
    kicker: "Havacılık operasyonları & otomasyon",
    title: "Operasyonu sadeleştiren araçlar.",
    subtitle: "Havacılık araçları · Haberler · Sözlük",
  });
}
