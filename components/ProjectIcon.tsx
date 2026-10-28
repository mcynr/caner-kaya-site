import { Armchair, FileSpreadsheet, Puzzle } from "lucide-react";

type ProjectIconProps = {
  slug: string;
  className?: string;
};

export default function ProjectIcon({ slug, className }: ProjectIconProps) {
  const Icon = slug === "koltuk-sayaci" ? Armchair : slug === "operasyon-ucus-plani" ? FileSpreadsheet : Puzzle;
  return <Icon className={className} aria-hidden="true" />;
}
