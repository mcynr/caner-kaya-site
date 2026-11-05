"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { ArrowUpRight, Mail } from "lucide-react";
import HeritageSection from "@/components/HeritageSection";
import NewsList from "@/components/NewsList";
import ProjectCard from "@/components/ProjectCard";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { PROJECTS } from "@/content/projects";
import type { NewsItem } from "@/lib/news-types";

// 3D sahne yalnızca tarayıcıda çalışır (sunucuda WebGL yok)
const PlaneScene = dynamic(() => import("./PlaneScene"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-[28px] bg-white/5" />,
});

// ---- İçeriği buradan düzenleyin ----
const PROFILE = {
  name: "Caner Kaya",
  title: "Havacılık operasyonları & otomasyon",
  intro:
    "Havacılık operasyonlarındaki tekrar eden işleri tarayıcı uzantıları ve küçük araçlarla otomatikleştiriyorum.",
  email: "muhammedcaner.kaya@flypgs.com", // kendi e-postanızla değiştirin
};
// ------------------------------------

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

type PortfolioPageProps = {
  news: NewsItem[];
};

export default function PortfolioPage({ news }: PortfolioPageProps) {
  return (
    <main className="min-h-screen overflow-x-hidden text-[#F7F1EA]">
      <SiteHeader />

      {/* Giriş */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-20 pt-12 md:grid-cols-2 md:pt-20">
        <motion.div variants={fadeUp} initial="hidden" animate="show">
          <p className="ks-kicker">{PROFILE.title}</p>
          <h1 className="ks-display mt-5 text-[clamp(2.9rem,7vw,5.4rem)]">
            Operasyonu sadeleştiren araçlar<span className="text-[#FFB37A]">.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg font-medium leading-relaxed text-[color:var(--sky-muted)]">
            {PROFILE.intro}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/projeler" className="ks-pill">
              Projeleri gör
            </Link>
            <Link href="/haberler" className="ks-pill-ghost">
              Haberler
            </Link>
          </div>
        </motion.div>

        <motion.div
          className="relative h-[360px] before:pointer-events-none before:absolute before:-inset-6 before:rounded-full before:bg-[radial-gradient(closest-side,rgba(255,190,130,0.35),rgba(255,190,130,0))] before:blur-[20px] before:content-[''] md:h-[460px]"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
        >
          <PlaneScene />
        </motion.div>
      </section>

      {/* Projeler */}
      <section id="projeler" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="ks-kicker">Chrome uzantıları</p>
            <h2 className="ks-display mt-3 text-4xl md:text-6xl">Projeler</h2>
          </div>
          <Link
            href="/projeler"
            className="inline-flex items-center gap-1 text-sm font-extrabold underline-offset-4 hover:underline"
          >
            Tüm projeler →
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {PROJECTS.map((project, index) => (
            <motion.div
              key={project.slug}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
            >
              <ProjectCard project={project} index={index} total={PROJECTS.length} />
            </motion.div>
          ))}
        </div>
      </section>

      <HeritageSection />

      {/* Haberler */}
      <section id="haberler" className="mx-auto max-w-6xl px-6 py-20">
        <p className="ks-kicker">Haber akışı</p>
        <div className="mb-10 mt-3 flex flex-wrap items-end justify-between gap-4">
          <h2 className="ks-display max-w-3xl text-4xl md:text-6xl">
            Son havacılık <span className="text-[#FFB37A]">haberleri.</span>
          </h2>
          <Link
            href="/haberler"
            className="inline-flex items-center gap-1 text-sm font-extrabold underline-offset-4 hover:underline"
          >
            Tüm haberler →
          </Link>
        </div>
        <NewsList items={news} />
      </section>

      {/* Sözlük */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="ks-card flex flex-wrap items-center justify-between gap-5 p-6 md:px-8">
          <p className="text-lg font-extrabold leading-snug md:text-xl">
            METAR, NOTAM, WCHR… Terimlere takıldınız mı?
          </p>
          <Link href="/sozluk" className="ks-pill">
            Sözlüğe göz at →
          </Link>
        </div>
      </section>

      {/* Oyun (public/oyun altında tek dosyalık sayfa; Link yerine düz bağlantı) */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="ks-card flex flex-wrap items-center justify-between gap-5 p-6 md:px-8">
          <div>
            <p className="text-lg font-extrabold leading-snug md:text-xl">
              Yörünge: uçağınla üç yörünge arasında atla, kalkanlardan kaç.
            </p>
            <p className="mt-1 text-sm opacity-75">
              Telefonda oynanır. Safari’de Paylaş → Ana Ekrana Ekle ile uygulama gibi açılır.
            </p>
          </div>
          <a href="/oyun" className="ks-pill">
            Oyunu oyna →
          </a>
        </div>
      </section>

      {/* Blok Ustası (public/blok altında tek dosyalık sayfa) */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="ks-card flex flex-wrap items-center justify-between gap-5 p-6 md:px-8">
          <div>
            <p className="text-lg font-extrabold leading-snug md:text-xl">
              Blok Ustası: parçaları yerleştir, satır ve sütunları patlat.
            </p>
            <p className="mt-1 text-sm opacity-75">
              Ana ekrana eklenince uygulama gibi açılır, internetsiz de oynanır.
            </p>
          </div>
          <a href="/blok" className="ks-pill">
            Oyunu oyna →
          </a>
        </div>
      </section>

      {/* İletişim */}
      <section id="iletisim" className="mx-auto max-w-6xl px-6 py-20">
        <div className="rounded-[28px] bg-ks-ember p-8 text-ks-ember-ink md:p-14">
          <p className="ks-kicker">İletişim</p>
          <h2 className="ks-display mt-4 max-w-2xl text-4xl md:text-6xl">
            Birlikte çalışalım<span className="text-cream">.</span>
          </h2>
          <a
            href={"mailto:" + PROFILE.email}
            className="mt-8 inline-flex flex-wrap items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-[15px] font-extrabold text-cream transition hover:scale-105"
          >
            <Mail className="h-5 w-5" /> {PROFILE.email} <ArrowUpRight className="h-5 w-5" />
          </a>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
