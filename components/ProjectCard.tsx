import Link from "next/link";
import type { Project } from "@/content/projects";
import { PALETTE_STYLES } from "@/lib/project-style";
import ProjectIcon from "@/components/ProjectIcon";

type ProjectCardProps = {
  project: Project;
  index?: number;
  total?: number;
};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export default function ProjectCard({ project, index, total }: ProjectCardProps) {
  const style = PALETTE_STYLES[project.palette];
  const numberLabel =
    index !== undefined && total !== undefined ? `${pad(index + 1)} / ${pad(total)}` : null;

  return (
    <article
      className={`ks-card flex h-full flex-col p-7 shadow-[0_30px_60px_-30px_rgba(10,6,30,0.6)] md:p-9 ${style.surface} ${style.text}`}
    >
      <div className="flex items-start justify-between gap-4">
        <span className={`grid h-14 w-14 place-items-center rounded-2xl ${style.accent} text-ink`}>
          <ProjectIcon slug={project.slug} className="h-6 w-6" />
        </span>
        <div className="flex flex-col items-end gap-1 text-right">
          {numberLabel ? (
            <span className="text-[13px] font-black tracking-[0.14em] opacity-50">
              {numberLabel}
            </span>
          ) : null}
          <span className="text-xs font-extrabold uppercase tracking-[0.14em] opacity-50">
            v{project.version}
          </span>
        </div>
      </div>

      <h3 className="ks-display mt-7 text-3xl md:text-[2.6rem]">{project.name}</h3>
      <p className="mt-4 max-w-xl flex-1 text-[15px] font-medium leading-relaxed opacity-75">
        {project.summary}
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className={`rounded-full border px-3 py-1 text-xs font-extrabold ${style.chip}`}
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-2">
        <Link href={`/projeler/${project.slug}`} className="ks-pill px-5 py-2.5 text-sm">
          Detaylar
        </Link>
        <a
          href={project.download}
          download
          className="inline-flex items-center justify-center gap-2 rounded-full border border-black/15 bg-white/40 px-5 py-2.5 text-sm font-extrabold transition hover:scale-105"
        >
          İndir ↓
        </a>
      </div>
    </article>
  );
}
