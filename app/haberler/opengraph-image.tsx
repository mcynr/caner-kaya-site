import { renderOgCard } from "@/lib/og";

export const alt = "Havacılık Haberleri — Caner Kaya";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgCard({
    bg: "#CDEBFF",
    ink: "#06264F",
    accent: "#2D7FF9",
    kicker: "Haber akışı",
    title: "Havacılık Haberleri",
    subtitle: "Kaynaklardan otomatik derlenir, her 30 dakikada güncellenir.",
  });
}
