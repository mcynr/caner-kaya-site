import type { Metadata } from "next";
import ProjectCard from "@/components/ProjectCard";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { PROJECTS } from "@/content/projects";

export const metadata: Metadata = {
  title: "Projeler & İndirmeler",
  description:
    "Havacılık operasyonlarını sadeleştiren Chrome uzantıları. Koltuk Sayacı ve Operasyon Uçuş Planı'nı indirin.",
  alternates: {
    canonical: "/projeler",
  },
};

export default function ProjectsPage() {
  return (
    <main className="min-h-screen bg-cream text-ink">
      <SiteHeader current="projeler" />

      <section className="mx-auto max-w-6xl px-6 pb-16 pt-14 md:pt-20">
        <p className="ks-kicker">Chrome uzantıları</p>
        <h1 className="ks-display mt-4 max-w-4xl text-[clamp(2.75rem,7vw,5.5rem)]">
          Projeler &amp; <span className="text-ks-ember">İndirmeler</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg font-medium leading-relaxed text-black/60">
          Havacılık operasyonlarındaki tekrar eden işleri azaltan, tarayıcıda çalışan küçük
          araçlar. Zip dosyasını indirip Chrome&apos;a paketlenmemiş öğe olarak yükleyin.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {PROJECTS.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
