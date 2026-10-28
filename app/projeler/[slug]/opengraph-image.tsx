import { PROJECTS } from "@/content/projects";
import { renderOgCard } from "@/lib/og";
import { PALETTE_COLORS } from "@/lib/project-style";

export const alt = "Caner Kaya proje paylaşım görseli";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type ImageProps = {
  params: { slug: string };
};

export function generateStaticParams() {
  return PROJECTS.filter((project) => !project.customPage).map((project) => ({
    slug: project.slug,
  }));
}

export default function Image({ params }: ImageProps) {
  const project = PROJECTS.find((item) => item.slug === params.slug);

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
