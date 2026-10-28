# Spec 04 — Projeler/İndirmeler + sitenin kullanıcının tasarım diline geçmesi

## Arka plan
Kullanıcının kendi tasarım dili `specs/reference/koltuk-sayaci-site.html` dosyasında (açık, sıcak renk paletleri; çok kalın dev başlıklar `font-weight:900`, sıkı harf aralığı; yuvarlak "pill" butonlar `background: var(--ink); color: var(--bg)`; yarı saydam kartlar `rgba(255,255,255,.55)` + `1px solid rgba(0,0,0,.12)` + `border-radius: 28px`; `.kicker` küçük büyük harfli üst başlıklar; numaralı bölüm etiketleri `01 / 05`). Sitenin geri kalanı şu an koyu (#0d0d10) ve farklı görünüyor; kullanıcı bunu istemiyor. Ana sayfa ve haberler sayfası bu dile geçmeli.

## 1. Tasarım sistemi
- `tailwind.config.ts`: `theme.extend.colors` içine referans paletleri ekle: `cream: "#F3EEE5"`, `sun: { DEFAULT: "#F2B705", light: "#FFE9A8", ink: "#3A2A00" }`, `rose: {DEFAULT:"#F25C8A", light:"#FFD6E0", ink:"#4A0F24"}`, `sky: {DEFAULT:"#2D7FF9", light:"#CDEBFF", ink:"#06264F"}`, `leaf: {DEFAULT:"#3FB950", light:"#D8F5C9", ink:"#0E3A12"}`, `grape: {DEFAULT:"#7B4DFF", light:"#E6DAFF", ink:"#24124F"}`, `ember: {DEFAULT:"#FF5A1F", light:"#FFE1D3", ink:"#3B1203"}`, `night: "#151515"`, `ink: "#111111"`. Not: Tailwind'in yerleşik `sky`/`rose` renklerini ezmemek için adlar `ks-sun`, `ks-rose`, `ks-sky`, `ks-leaf`, `ks-grape`, `ks-ember` önekli olsun.
- `app/globals.css`: body arka planı `#F3EEE5` (krem), yazı `#111111`; font ailesi `"Inter","Helvetica Neue",Helvetica,Arial,sans-serif`; `-webkit-font-smoothing: antialiased`. Yardımcı sınıflar (`@layer components`): `.ks-kicker`, `.ks-display` (900, `letter-spacing:-.025em`, `line-height:.95`), `.ks-pill` (ink zemin, krem yazı, `rounded-full`, hover'da `scale(1.05)` yaylı geçiş `cubic-bezier(.3,1.6,.5,1)`), `.ks-card` (yarı saydam beyaz, ince çizgi, `rounded-[28px]`, hover'da `translateY(-6px) rotate(-.6deg)`), `.ks-chip`. `@media (prefers-reduced-motion: reduce)` ile animasyonlar kapansın.
- `components/koltuk/koltuk.css` ve Koltuk Sayacı sayfası bu değişiklikten etkilenmemeli (kendi `.ks-root` kapsamı var).

## 2. İçerik verisi
- `content/projects.ts` (yeni): 
  ```ts
  export type Project = { slug: string; name: string; summary: string; description: string; tags: string[]; download: string; version: string; palette: "sun"|"rose"|"sky"|"leaf"|"grape"|"ember"; features: string[]; install: string[]; customPage?: boolean };
  export const PROJECTS: Project[]
  ```
  - `koltuk-sayaci`: ad "Koltuk Sayacı", sürüm "2.0", palette "sun", download `/downloads/koltuk-sayaci-v2.zip`, `customPage: true`; özet/özellikler referans HTML'deki metinlerden (18+ koltuk, INFT, WCH, CHLD, refakatçi; veriler sunucuya gönderilmez).
  - `operasyon-ucus-plani`: ad "Operasyon Uçuş Planı", sürüm "8", palette "sky", download `/downloads/operasyon-ucus-plani-v8.zip`; açıklama mevcut `PortfolioPage.tsx` metninden; özellikler: saat aralığına göre uçuşları getirir, destinasyona göre filtreler, gate/zone/personel alanları, biçimlendirilmiş Excel (ExcelJS) çıktısı.
  - Her ikisi için `install`: 1) Zip'i indirip bir klasöre çıkarın 2) `chrome://extensions` → Geliştirici modu → Paketlenmemiş öğe yükle → klasörü seçin 3) İlgili sayfadayken uzantı simgesine tıklayın.
  - Dosyanın başına Türkçe yorum: "Yeni uzantı eklemek için: zip'i public/downloads/ klasörüne koyun ve bu listeye bir kayıt ekleyin."
- `PortfolioPage.tsx` içindeki `PROJECTS` sabitini kaldır, `content/projects.ts`'ten kullan.

## 3. Sayfalar
- `app/projeler/page.tsx` (yeni): başlık "Projeler & İndirmeler" (`ks-display`), kicker "Chrome uzantıları", tüm projeler kart olarak (her kart kendi paletinin `light` zemini + `ink` yazısı, ikon dairesi palet `DEFAULT` rengi, ad, özet, etiketler, sürüm, iki buton: "Detaylar" → `/projeler/<slug>` ve "İndir ↓" → download, `download` niteliğiyle). Metadata Türkçe.
- `app/projeler/[slug]/page.tsx` (yeni): `generateStaticParams` yalnızca `customPage` olmayan projeler için; bulunamazsa `notFound()`. Tam ekran ilk bölüm proje paletinin `light` zemininde: kicker "Chrome uzantısı · v<sürüm>", dev başlık, açıklama, "Uzantıyı indir ↓" pill butonu; ardından "Özellikler" kart ızgarası (4/2/1 sütun) ve "Üç adımda kurulum" numaralı adımlar (referanstaki `.steps` görünümü: üst çizgi, palet renginde dev `01/02/03`). `koltuk-sayaci` statik `app/projeler/koltuk-sayaci` sayfasıyla çakışmamalı.
- Ana sayfa (`components/PortfolioPage.tsx`) yeniden tasarım, yeni dile göre:
  - Hero: krem zemin; kicker "Havacılık operasyonları & otomasyon"; dev başlık "Operasyonu sadeleştiren araçlar." (nokta `ks-ember` renginde); intro; iki pill buton ("Projeleri gör" → `/projeler`, "Haberler" → `/haberler`). Sağda mevcut `PlaneScene` 3D uçak aynen kalsın.
  - Projeler bölümü: numaralı (`01 / 02`) büyük kartlar, her biri kendi paletinde, "Detaylar"/"İndir" butonları.
  - Haberler bölümü: başlık "Son havacılık *haberleri.*" (vurgulu kelime palet renginde), `NewsList`, "Tüm haberler →".
  - İletişim: `ks-ember` zeminli büyük blok, mevcut e-posta (DEĞİŞTİRME).
- `components/NewsList.tsx`: açık temaya uyarla (`ks-card` görünümü, koyu yazı, kaynak `ks-chip`).
- `components/SiteHeader.tsx` / `SiteFooter.tsx`: açık temaya uyarla; menü: Projeler (`/projeler`), Haberler (`/haberler`), İletişim (`/#iletisim`). Logo: küçük `ks-ember` daire + "CANER KAYA" (900 ağırlık). Footer referanstaki gibi büyük yazılı ("Uç. Say. Paylaş." gibi kısa bir slogan, 900 ağırlık) + alt satırda © yıl ve ad.
- `app/haberler/page.tsx`: yeni dile uyarla.
- `app/layout.tsx`: `<html lang="tr">`, metadata başlığı "Caner Kaya — Havacılık araçları ve haberleri".

## 4. Koltuk Sayacı başlık düzeltmesi
`components/koltuk/KoltukSayaciLanding.tsx`: harf bölme işleminde harfleri **kelime kelime** grupla: her kelime `<span className="w" style={{display:"inline-block", whiteSpace:"nowrap"}}>` içinde, kelimeler arasında `sp` boşluk span'i. Böylece "18+ Koltuk" kelime ortasından bölünmez. Animasyon gecikmeleri (i*35ms, toplam harf sırasına göre) aynı kalsın. `koltuk.css`'te `.cat .spaced` için ayrıca masaüstünde başlığın sabit header'ın altına girmemesi için bölümde yeterli üst boşluk kalsın (mevcut `padding:120px` korunmalı; başlık taşmıyorsa değişiklik gerekmez).

## 5. Dosya temizliği
- `public/downloads/CSSSD.zip` ve `public/downloads/koltuk sayacı v2.zip` sil (SHA256 ile birebir aynı kopyaları zaten var: `operasyon-ucus-plani-v8.zip`, `koltuk-sayaci-v2.zip`).
- `public/models/BURAYA-plane.glb-KOYUN.txt` sil (model zaten var).

## Kapsam dışı
Haber çekme mantığı (`lib/news.ts`) değişmez. E-posta değişmez. `ask-deepseek.ps1`'e dokunma.

## Kabul kriterleri
- `npm run lint`, `npm test`, `npm run build` hatasız.
- `/`, `/projeler`, `/projeler/operasyon-ucus-plani`, `/projeler/koltuk-sayaci`, `/haberler` çalışır; koyu tema (#0d0d10) hiçbir sayfada kalmaz.
- İndirme linkleri var olan dosyaları gösterir.
