import type { Metadata } from "next";
import GlossaryBrowser from "@/components/GlossaryBrowser";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import SkyPage from "@/components/SkyPage";
import { GLOSSARY } from "@/content/glossary";

export const metadata: Metadata = {
  title: "Havacılık Sözlüğü",
  description:
    "Havacılık operasyon terimleri sözlüğü: kısaltmalar, uçuş zamanları, yer operasyonu, özel yolcu, ağırlık-denge ve meteoroloji terimlerinin sade Türkçe açıklamaları.",
  alternates: {
    canonical: "/sozluk",
  },
};

export default function GlossaryPage() {
  return (
    <SkyPage>
      <main className="min-h-screen text-[#F7F1EA]">
        <SiteHeader current="sozluk" />

        <section className="mx-auto max-w-6xl px-6 pb-20 pt-10">
          <p className="ks-kicker mt-10">Sözlük</p>
          <h1 className="ks-display mt-4 max-w-4xl text-[clamp(2.75rem,7vw,5.5rem)]">
            Havacılık <span className="text-[#FFB37A]">sözlüğü.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg font-medium leading-relaxed text-white/60">
            Havacılığa yeni başlayanlar ve yer operasyonunda çalışanlar için kısa,
            doğru ve sade Türkçe terim açıklamaları.
          </p>
          <p className="mt-4 text-sm font-bold text-white/70">{GLOSSARY.length} terim</p>

          <div className="mt-10">
            <GlossaryBrowser />
          </div>
        </section>

        <SiteFooter />
      </main>
    </SkyPage>
  );
}
