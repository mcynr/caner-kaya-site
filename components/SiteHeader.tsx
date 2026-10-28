import Link from "next/link";
import { Plane } from "lucide-react";

type SiteHeaderProps = {
  current?: "haberler";
};

export default function SiteHeader({ current }: SiteHeaderProps) {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
      <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
        <Plane className="h-5 w-5 text-[#ff5a1f]" />
        Caner Kaya
      </Link>
      <nav className="flex gap-6 text-sm text-white/60">
        <Link href="/#projeler" className="hover:text-white">
          Projeler
        </Link>
        <Link
          href="/haberler"
          className={current === "haberler" ? "text-white" : "hover:text-white"}
        >
          Haberler
        </Link>
        <Link href="/#iletisim" className="hover:text-white">
          İletişim
        </Link>
      </nav>
    </header>
  );
}
