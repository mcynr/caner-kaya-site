import { GLOSSARY } from "@/content/glossary";
import { renderOgCard } from "@/lib/og";

export const alt = "Havacılık Sözlüğü — Caner Kaya";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgCard({
    bg: "#E6DAFF",
    ink: "#24124F",
    accent: "#7B4DFF",
    kicker: "Sözlük",
    title: "Havacılık Sözlüğü",
    subtitle: `${GLOSSARY.length} terim · kısa, doğru ve sade Türkçe açıklamalar.`,
  });
}
