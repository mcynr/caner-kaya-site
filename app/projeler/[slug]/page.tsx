import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectIcon from "@/components/ProjectIcon";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import SkyPage from "@/components/SkyPage";
import { PROJECTS, type Project } from "@/content/projects";
import { PALETTE_STYLES } from "@/lib/project-style";
import { safeJsonLd, softwareApplicationJsonLd } from "@/lib/structured-data";

type ProjectPageProps = {
  params: { slug: string };
};

function findProject(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug && !project.customPage);
}

export function generateStaticParams() {
  return PROJECTS.filter((project) => !project.customPage).map((project) => ({
    slug: project.slug,
  }));
}

export function generateMetadata({ params }: ProjectPageProps): Metadata {
  const project = findProject(params.slug);

  if (!project) {
    return { title: "Proje bulunamadı" };
  }

  return {
    title: project.name,
    description: project.summary,
    alternates: {
      canonical: `/projeler/${project.slug}`,
    },
  };
}

export default function ProjectPage({ params }: ProjectPageProps) {
  const project = findProject(params.slug);

  if (!project) {
    notFound();
  }

  const style = PALETTE_STYLES[project.palette];

  return (
    <SkyPage>
      <main className="min-h-screen text-[#F7F1EA]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(softwareApplicationJsonLd(project)) }}
        />
        <SiteHeader current="projeler" />

        {/* Proje kapağı */}
        <section className="px-6 pt-10">
          <div
            data-surface="light"
            className={`mx-auto flex min-h-[calc(100vh-170px)] w-full max-w-6xl items-center rounded-[36px] ${style.surface} ${style.text} shadow-[0_30px_60px_-30px_rgba(10,6,30,0.6)]`}
          >
            <div className="w-full px-6 py-20 md:px-12">
              <div className={`grid h-16 w-16 place-items-center rounded-2xl ${style.accent} text-ink`}>
                <ProjectIcon slug={project.slug} className="h-7 w-7" />
              </div>

              <p className="mt-8 text-[13px] font-extrabold uppercase tracking-[0.18em] opacity-70">
                Chrome uzantısı · v{project.version}
              </p>
              <h1 className="ks-display mt-4 max-w-4xl text-[clamp(3rem,9vw,7.5rem)]">
                {project.name}
              </h1>
              <p className="mt-7 max-w-2xl text-lg font-medium leading-relaxed opacity-75">
                {project.description}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <a href={project.download} download className="ks-pill">
                  Uzantıyı indir ↓
                </a>
                <span className="text-[13px] font-semibold opacity-[0.65]">
                  {project.fileLabel}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Özellikler */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <p className="ks-kicker">Neler yapar?</p>
          <h2 className="ks-display mt-3 text-4xl md:text-6xl">Özellikler</h2>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {project.features.map((feature, index) => (
              <article key={feature} className="ks-card flex flex-col p-6">
                <span
                  className={`grid h-10 w-10 place-items-center rounded-full ${style.accent} text-sm font-black text-ink`}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="mt-5 text-[15px] font-semibold leading-relaxed text-white/80">
                  {feature}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Kurulum */}
        <section className={`mx-auto max-w-6xl px-6 pb-20`}>
          <div className="ks-glass p-7 md:p-12">
            <p className="ks-kicker">Kurulum</p>
            <h2 className="ks-display mt-3 text-4xl md:text-6xl">Üç adımda kurulum</h2>

            <ol className="mt-12 grid gap-8 md:grid-cols-3">
              {project.install.map((step, index) => (
                <li key={step} className="border-t-2 border-current pt-5">
                  <span className={`block text-6xl font-black leading-none tracking-[-0.04em] ${style.accentText}`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="mt-5 text-[15px] font-medium leading-relaxed text-white/70">
                    {step}
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-12 flex flex-wrap items-center gap-3">
              <a href={project.download} download className="ks-pill">
                Uzantıyı indir ↓
              </a>
              <span className="text-sm font-bold text-white/50">
                {project.name} v{project.version}
              </span>
            </div>
          </div>
        </section>

        <SiteFooter />
      </main>
    </SkyPage>
  );
}
