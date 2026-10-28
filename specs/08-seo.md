# Spec 08 — SEO, paylaşım önizlemeleri, site haritası

## 1. Site adresi
- `lib/site.ts` (yeni): `export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");` ve `export const SITE_NAME = "Caner Kaya";`. Yayına alınca Vercel'de `NEXT_PUBLIC_SITE_URL` ayarlanacak (README'ye not düş).
- `app/layout.tsx`: `metadata` içine `metadataBase: new URL(SITE_URL)`, `title: { default: "Caner Kaya — Havacılık araçları ve haberleri", template: "%s — Caner Kaya" }`, Türkçe `description`, `openGraph` (`type: "website"`, `locale: "tr_TR"`, `siteName`), `twitter: { card: "summary_large_image" }`, `alternates: { canonical: "/" }`. Ayrıca `export const viewport = { themeColor: "#F3EEE5" }`.
- Alt sayfalardaki `metadata` title'larını template'e uygun hale getir (ör. `"Havacılık Haberleri"`; " — Caner Kaya" son eki template'ten gelsin, iki kez yazılmasın). Her sayfaya `alternates.canonical` ekle (`/haberler`, `/projeler`, `/sozluk`, `/projeler/<slug>`, `/projeler/koltuk-sayaci`). `app/projeler/[slug]/page.tsx` `generateMetadata` ile proje adı/özetini kullansın.

## 2. Paylaşım görselleri (Open Graph)
- `app/opengraph-image.tsx`: `next/og` `ImageResponse`, 1200×630, `export const alt`, `size`, `contentType = "image/png"`. Tasarım dili: krem zemin `#F3EEE5`, sol üstte turuncu daire + "CANER KAYA", ortada dev 900 ağırlık başlık "Operasyonu sadeleştiren araçlar." (nokta `#FF5A1F`), altta "Havacılık araçları · Haberler · Sözlük". Harici font indirme YOK (varsayılan font). `runtime` belirtme (Node).
- `app/projeler/[slug]/opengraph-image.tsx` ve `app/projeler/koltuk-sayaci/opengraph-image.tsx`: proje paletinin `light` zemini + `ink` yazısı, kicker "Chrome uzantısı · v<sürüm>", dev proje adı, özet. Proje verisi `content/projects.ts`'ten. `[slug]` için `generateStaticParams` ile uyumlu olsun.
- `app/haberler/opengraph-image.tsx` (mavi palet: `#CDEBFF` / `#06264F`, "Havacılık Haberleri") ve `app/sozluk/opengraph-image.tsx` (mor palet: `#E6DAFF` / `#24124F`, "Havacılık Sözlüğü", terim sayısı).
- Görsel üreten kodu tekrar etmemek için ortak yardımcı: `lib/og.tsx` (`renderOgCard({ bg, ink, accent, kicker, title, subtitle })`).

## 3. Site haritası ve robots
- `app/sitemap.ts`: `/`, `/projeler`, tüm proje sayfaları (`content/projects.ts`; `koltuk-sayaci` dahil), `/haberler`, `/sozluk`; mutlak URL `SITE_URL` ile; `changeFrequency` haberler için `"hourly"`, diğerleri `"weekly"`/`"monthly"`; `priority` ana sayfa 1.
- `app/robots.ts`: herkese izin, `sitemap: SITE_URL + "/sitemap.xml"`.

## 4. Yapısal veri
- Ana sayfada `<script type="application/ld+json">` ile `Person` (ad, `url: SITE_URL`, `jobTitle: "Havacılık operasyonları & otomasyon"`) — e-posta EKLEME.
- Proje sayfalarında `SoftwareApplication` (`name`, `description`, `applicationCategory: "BrowserApplication"`, `operatingSystem: "Chrome"`, `softwareVersion`, `downloadUrl` mutlak, `offers: { price: "0", priceCurrency: "TRY" }`).
- JSON `JSON.stringify(...).replace(/</g, "\\u003c")` ile güvenli basılsın.

## 5. Sözlük düzeltmeleri (`content/glossary.ts`)
- METAR tanımı: "Bir havalimanındaki güncel hava koşullarını bildiren rutin rapor; çoğu havalimanında 30 dakikada bir ya da saat başı yayımlanır."
- GPU tanımı: "Uçak yerdeyken ve motorları kapalıyken elektrik ihtiyacını karşılayan yer güç ünitesi."

## Kapsam dışı
Mobil menü yapma. Görsel tasarım değişmez. `ask-deepseek.ps1`'e dokunma.

## Kabul kriterleri
- `npm run lint`, `npm test`, `npm run build` hatasız; `/haberler` hâlâ ISR 1800.
- `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, `/projeler/operasyon-ucus-plani/opengraph-image` 200 döner; HTML'de `og:image`, `og:title`, `canonical` etiketleri bulunur ve başlıklarda "— Caner Kaya" iki kez geçmez.
