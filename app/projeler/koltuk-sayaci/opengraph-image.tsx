import { PROJECTS } from "@/content/projects";
import { renderOgCard } from "@/lib/og";
import { PALETTE_COLORS } from "@/lib/project-style";

export const alt = "Koltuk Sayacı — Caner Kaya";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const project = PROJECTS.find((item) => item.slug === "koltuk-sayaci");

  if (!project) {
    return renderOgCard({
      bg: "#F3EEE5",
      ink: "#111111",
      accent: "#FF5A1F",
      kicker: "Projeler",
      title: "Proje bulunamadı",
      subtitle: "Havacılık operasyonlarını sadeleştiren Chrome uzantıları.",
    });
  }

  const colors = PALETTE_COLORS[project.palette];

  return renderOgCard({
    bg: colors.light,
    ink: colors.ink,
    accent: colors.accent,
    kicker: `Chrome uzantısı · v${project.version}`,
    title: project.name,
    subtitle: project.summary,
  });
}
