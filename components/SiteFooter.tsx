import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-col gap-3 text-sm font-semibold sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Caner Kaya</span>
          <div className="flex items-center gap-4 text-white/55">
            <span>Havacılık araçları ve haberleri</span>
            <Link
              href="/sozluk"
              className="font-bold text-[#F7F1EA] underline-offset-4 hover:underline"
            >
              Sözlük
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
