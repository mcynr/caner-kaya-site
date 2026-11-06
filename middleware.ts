import { NextResponse, type NextRequest } from "next/server";

/**
 * Q Man Hair Club'a ayrı bir adres (ör. https://qmanhairclub.vercel.app ya da kendi alan adı)
 * bağlanınca o adreste Caner Kaya sitesi değil, doğrudan kuaför sitesi açılır.
 *
 * Vercel'de NEXT_PUBLIC_QMAN_URL bir alan adının kökü olarak ayarlanmadıkça
 * (ör. "https://qmanhairclub.vercel.app") hiçbir şey yapmaz.
 */

function qmanHost(): string | null {
  const raw = process.env.NEXT_PUBLIC_QMAN_URL;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    // Sadece kökte yayınlanıyorsa (yol "/qman" gibi değilse) ayrı adres sayılır
    return url.pathname.replace(/\/+$/, "") === "" ? url.host.toLowerCase() : null;
  } catch {
    return null;
  }
}

/** Ayrı adreste görünen yol → uygulamadaki gerçek yol */
const PAGES: Record<string, string> = {
  "/": "/qman",
  "/randevu": "/qman/randevu",
  "/yonetim": "/qman/yonetim",
  "/opengraph-image": "/qman/opengraph-image",
};

export function middleware(req: NextRequest) {
  const host = qmanHost();
  const reqHost = (req.headers.get("host") ?? "").toLowerCase();
  if (!host || reqHost !== host) return NextResponse.next();

  const { pathname } = req.nextUrl;
  const origin = `https://${host}`;

  if (pathname === "/robots.txt") {
    return new NextResponse(`User-agent: *\nAllow: /\nDisallow: /yonetim\n\nSitemap: ${origin}/sitemap.xml\n`, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  if (pathname === "/sitemap.xml") {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${origin}/</loc><changefreq>weekly</changefreq><priority>1</priority></url></urlset>\n`;
    return new NextResponse(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
  }

  // Eski /qman/... adreslerini sade hâline yönlendir
  const clean = Object.entries(PAGES).find(([, real]) => real === pathname)?.[0];
  if (clean && clean !== "/opengraph-image") {
    return NextResponse.redirect(new URL(clean + req.nextUrl.search, origin), 308);
  }

  const target = PAGES[pathname];
  if (target) {
    const url = req.nextUrl.clone();
    url.pathname = target;
    return NextResponse.rewrite(url);
  }

  // Kuaför sitesinin kullandığı dosyalar ve API olduğu gibi geçer
  if (pathname.startsWith("/qman/") || pathname.startsWith("/api/qman/")) return NextResponse.next();

  // Bu adreste portfolyonun diğer sayfaları açılmasın
  return NextResponse.redirect(new URL("/", origin), 307);
}

export const config = {
  // Next'in kendi dosyaları ve favicon hariç her istekte çalışır
  matcher: ["/((?!_next/|favicon.ico).*)"],
};
