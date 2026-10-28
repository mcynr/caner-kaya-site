import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Plane } from "lucide-react";
import NewsList from "@/components/NewsList";
import { getNews } from "@/lib/news";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "Havacılık Haberleri — Caner Kaya",
  description:
    "Türkçe havacılık haberleri: kaynaklardan otomatik derlenir, her 30 dakikada bir güncellenir.",
};

export default async function NewsPage() {
  const news = await getNews(60);

  return (
    <main className="min-h-screen bg-[#0d0d10] text-[#f5f3ee]">
      {/* Üst menü */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <Plane className="h-5 w-5 text-[#ff5a1f]" />
          Caner Kaya
        </Link>
        <nav className="flex gap-6 text-sm text-white/60">
          <Link href="/#projeler" className="hover:text-white">
            Projeler
          </Link>
          <Link href="/haberler" className="text-white">
            Haberler
          </Link>
          <Link href="/#iletisim" className="hover:text-white">
            İletişim
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-6xl px-6 pb-20 pt-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Ana sayfaya dön
        </Link>

        <p className="mt-10 text-sm uppercase tracking-[0.2em] text-[#ff5a1f]">Haber akışı</p>
        <h1 className="mt-4 text-4xl font-bold md:text-5xl">Havacılık Haberleri</h1>
        <p className="mt-4 max-w-2xl text-white/60">
          Kaynaklardan otomatik derlenir, her 30 dakikada güncellenir.
        </p>

        <div className="mt-10">
          <NewsList items={news} />
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-6 py-10 text-sm text-white/40">
        © {new Date().getFullYear()} Caner Kaya
      </footer>
    </main>
  );
}
