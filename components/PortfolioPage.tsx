"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import {
  Armchair,
  ArrowUpRight,
  Download,
  Mail,
  Plane,
  FileSpreadsheet,
} from "lucide-react";
import NewsList from "@/components/NewsList";
import type { NewsItem } from "@/lib/news";

// 3D sahne yalnızca tarayıcıda çalışır (sunucuda WebGL yok)
const PlaneScene = dynamic(() => import("./PlaneScene"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-3xl bg-white/5" />,
});

// ---- İçeriği buradan düzenleyin ----
const PROFILE = {
  name: "Caner Kaya",
  title: "Havacılık operasyonları & otomasyon",
  intro:
    "Havacılık operasyonlarındaki tekrar eden işleri tarayıcı uzantıları ve küçük araçlarla otomatikleştiriyorum.",
  email: "muhammedcaner.kaya@flypgs.com", // kendi e-postanızla değiştirin
};

const PROJECTS = [
  {
    icon: Armchair,
    name: "Koltuk Sayacı",
    desc: "Yolcu listesinden eşik sıranın önündeki 18+ koltukları, INFT, WCH, CHLD ve refakatçileri tek tıkla sayan Chrome uzantısı.",
    tags: ["Chrome MV3", "JavaScript", "WebGL"],
    download: "/downloads/koltuk-sayaci-v2.zip",
  },
  {
    icon: FileSpreadsheet,
    name: "Operasyon Uçuş Planı",
    desc: "Seçilen saat aralığındaki uçuşları getirir, destinasyona göre filtreler; gate, zone ve personel alanları doldurulup biçimlendirilmiş Excel olarak indirilir.",
    tags: ["Chrome MV3", "ExcelJS", "Otomasyon"],
    download: "/downloads/operasyon-ucus-plani-v8.zip",
  },
];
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
    <main className="min-h-screen bg-[#0d0d10] text-[#f5f3ee]">
      {/* Üst menü */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <a href="#" className="flex items-center gap-2 font-semibold tracking-tight">
          <Plane className="h-5 w-5 text-[#ff5a1f]" />
          {PROFILE.name}
        </a>
        <nav className="flex gap-6 text-sm text-white/60">
          <a href="#projeler" className="hover:text-white">
            Projeler
          </a>
          <Link href="/haberler" className="hover:text-white">
            Haberler
          </Link>
          <a href="#iletisim" className="hover:text-white">
            İletişim
          </a>
        </nav>
      </header>

      {/* Giriş */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-20 pt-10 md:grid-cols-2">
        <motion.div variants={fadeUp} initial="hidden" animate="show">
          <p className="mb-4 text-sm uppercase tracking-[0.2em] text-[#ff5a1f]">{PROFILE.title}</p>
          <h1 className="text-5xl font-bold leading-[1.05] md:text-6xl">
            Operasyonu sadeleştiren araçlar<span className="text-[#ff5a1f]">.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-white/60">{PROFILE.intro}</p>
          <div className="mt-8 flex gap-3">
            <a
              href="#projeler"
              className="rounded-full bg-[#ff5a1f] px-6 py-3 font-medium text-black transition hover:brightness-110"
            >
              Projeleri gör
            </a>
            <a
              href="#iletisim"
              className="rounded-full border border-white/15 px-6 py-3 font-medium hover:bg-white/5"
            >
              İletişim
            </a>
          </div>
        </motion.div>

        <motion.div
          className="h-[360px] md:h-[440px]"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
        >
          <PlaneScene />
        </motion.div>
      </section>

      {/* Projeler */}
      <section id="projeler" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="mb-10 text-3xl font-bold">Projeler</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {PROJECTS.map((p) => {
            const Icon = p.icon;
            return (
              <motion.article
                key={p.name}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.3 }}
                className="flex flex-col rounded-3xl border border-white/10 bg-white/[0.03] p-6"
              >
                <Icon className="h-8 w-8 text-[#ff5a1f]" />
                <h3 className="mt-5 text-xl font-semibold">{p.name}</h3>
                <p className="mt-3 flex-1 text-white/60">{p.desc}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <span key={t} className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/70">
                      {t}
                    </span>
                  ))}
                </div>
                {p.download && (
                  <a
                    href={p.download}
                    download
                    className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#ff5a1f] hover:underline"
                  >
                    <Download className="h-4 w-4" /> İndir
                  </a>
                )}
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Haberler */}
      <section id="haberler" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="mb-10 text-3xl font-bold">Son Havacılık Haberleri</h2>
        <NewsList items={news} />
        <div className="mt-8">
          <Link
            href="/haberler"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#ff5a1f] hover:underline"
          >
            Tüm haberler →
          </Link>
        </div>
      </section>

      {/* İletişim */}
      <section id="iletisim" className="mx-auto max-w-6xl px-6 py-20">
        <div className="rounded-3xl bg-[#ff5a1f] p-10 text-black md:p-14">
          <h2 className="text-3xl font-bold md:text-4xl">Birlikte çalışalım</h2>
          <a
            href={"mailto:" + PROFILE.email}
            className="mt-6 inline-flex items-center gap-2 text-lg font-medium underline-offset-4 hover:underline"
          >
            <Mail className="h-5 w-5" /> {PROFILE.email} <ArrowUpRight className="h-5 w-5" />
          </a>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-6 py-10 text-sm text-white/40">
        © {new Date().getFullYear()} {PROFILE.name}
      </footer>
    </main>
  );
}
