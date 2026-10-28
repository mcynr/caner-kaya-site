import Link from "next/link";

type SiteHeaderProps = {
  current?: "projeler" | "haberler";
};

const links = [
  { href: "/projeler", label: "Projeler", key: "projeler" },
  { href: "/haberler", label: "Haberler", key: "haberler" },
  { href: "/#iletisim", label: "İletişim", key: "iletisim" },
] as const;

export default function SiteHeader({ current }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-cream/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[15px] font-black tracking-tight sm:text-base"
        >
          <span className="h-3.5 w-3.5 rounded-full bg-ks-ember" aria-hidden="true" />
          CANER KAYA
        </Link>

        <nav className="flex items-center gap-0.5 text-[13px] font-bold sm:gap-1 sm:text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-3 py-2 transition sm:px-4 ${
                current === link.key ? "bg-white/70" : "hover:bg-white/60"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
