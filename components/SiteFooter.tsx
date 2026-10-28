import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-black/10">
      <div className="mx-auto max-w-6xl px-6 pb-8 pt-16">
        <p className="ks-display text-[clamp(3rem,11vw,8.5rem)]">
          Uç. Say. <span className="text-ks-ember">Paylaş.</span>
        </p>
        <div className="mt-12 flex flex-col gap-3 border-t border-black/10 pt-6 text-sm font-semibold sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Caner Kaya</span>
          <div className="flex items-center gap-4 text-black/50">
            <span>Havacılık araçları ve haberleri</span>
            <Link
              href="/sozluk"
              className="font-bold text-ink underline-offset-4 hover:underline"
            >
              Sözlük
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
