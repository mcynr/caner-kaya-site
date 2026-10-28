import type { Project } from "@/content/projects";

type PaletteStyle = {
  /** Bölüm/kart zemini */
  surface: string;
  /** Bölüm/kart yazı rengi */
  text: string;
  /** Paletin ana (DEFAULT) rengi */
  accent: string;
  /** Paletin ana rengiyle yazı */
  accentText: string;
  /** İnce çizgi */
  line: string;
  /** Kart içindeki etiketler */
  chip: string;
};

export const PALETTE_STYLES: Record<Project["palette"], PaletteStyle> = {
  sun: {
    surface: "bg-ks-sun-light",
    text: "text-ks-sun-ink",
    accent: "bg-ks-sun",
    accentText: "text-ks-sun",
    line: "border-ks-sun-ink/15",
    chip: "border-ks-sun-ink/15 bg-white/40",
  },
  rose: {
    surface: "bg-ks-rose-light",
    text: "text-ks-rose-ink",
    accent: "bg-ks-rose",
    accentText: "text-ks-rose",
    line: "border-ks-rose-ink/15",
    chip: "border-ks-rose-ink/15 bg-white/40",
  },
  sky: {
    surface: "bg-ks-sky-light",
    text: "text-ks-sky-ink",
    accent: "bg-ks-sky",
    accentText: "text-ks-sky",
    line: "border-ks-sky-ink/15",
    chip: "border-ks-sky-ink/15 bg-white/40",
  },
  leaf: {
    surface: "bg-ks-leaf-light",
    text: "text-ks-leaf-ink",
    accent: "bg-ks-leaf",
    accentText: "text-ks-leaf",
    line: "border-ks-leaf-ink/15",
    chip: "border-ks-leaf-ink/15 bg-white/40",
  },
  grape: {
    surface: "bg-ks-grape-light",
    text: "text-ks-grape-ink",
    accent: "bg-ks-grape",
    accentText: "text-ks-grape",
    line: "border-ks-grape-ink/15",
    chip: "border-ks-grape-ink/15 bg-white/40",
  },
  ember: {
    surface: "bg-ks-ember-light",
    text: "text-ks-ember-ink",
    accent: "bg-ks-ember",
    accentText: "text-ks-ember",
    line: "border-ks-ember-ink/15",
    chip: "border-ks-ember-ink/15 bg-white/40",
  },
};
