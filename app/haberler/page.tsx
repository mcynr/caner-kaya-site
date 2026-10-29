import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import NewsBrowser from "@/components/NewsBrowser";
import NewsList from "@/components/NewsList";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import SkyPage from "@/components/SkyPage";
import { getNews } from "@/lib/news";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "Havacılık Haberleri",
  description:
    "Türkçe havacılık haberleri: kaynaklardan otomatik derlenir, her 30 dakikada bir güncellenir.",
  alternates: {
    canonical: "/haberler",
  },
};

export default async function NewsPage() {
  const news = await getNews(60);

  return (
    <SkyPage>
      <main className="min-h-screen text-[#F7F1EA]">
        <SiteHeader current="haberler" />

        <section className="mx-auto max-w-6xl px-6 pb-20 pt-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-bold text-white/55 transition hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Ana sayfaya dön
          </Link>

          <p className="ks-kicker mt-10">Haber akışı</p>
          <h1 className="ks-display mt-4 max-w-4xl text-[clamp(2.75rem,7vw,5.5rem)]">
            Havacılık Haberleri
          </h1>
          <p className="mt-5 max-w-2xl text-lg font-medium leading-relaxed text-white/60">
            Kaynaklardan otomatik derlenir, her 30 dakikada güncellenir.
          </p>

          <div className="mt-10">
            <Suspense fallback={<NewsList items={news} />}>
              <NewsBrowser items={news} />
            </Suspense>
          </div>
        </section>

        <SiteFooter />
      </main>
    </SkyPage>
  );
}
