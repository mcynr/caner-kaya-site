# Spec 03 — Koltuk Sayacı tanıtım sayfası (referans tasarımın taşınması)

## Amaç
`specs/reference/koltuk-sayaci-site.html` kullanıcının kendi tasarımıdır. Bu sayfayı Next.js içinde `/projeler/koltuk-sayaci` adresinde **görsel ve davranış olarak birebir** çalışır hale getir. Metinler, renk paletleri, animasyonlar, WebGL koltuk, bölüm noktaları (dots), sürükle-çevir, tıkla-renk değiştir, toast, SSS akordeonu aynen kalmalı.

## Dosyalar
- `app/projeler/koltuk-sayaci/page.tsx` (server): `metadata` (title "Koltuk Sayacı — Kabini tek tıkla say", description referanstaki meta description). `KoltukSayaciLanding` bileşenini render eder.
- `components/koltuk/KoltukSayaciLanding.tsx` ("use client"): referanstaki `<body>` içeriğinin JSX karşılığı.
  - `class` → `className`, `style="..."` → obje, `<details open>` → `<details open>`; HTML entity/tipografik karakterler aynen.
  - Kökte `<div className="ks-root">` olsun. Referansta `body`'ye uygulanan stiller (`background`, `color`, font, `has-gl`) bu köke uygulanacak; **global `body`'ye stil sızmamalı** (sitenin diğer sayfaları etkilenmemeli). CSS değişkenleri (`--bg`, `--ink`, ...) `document.documentElement` yerine `.ks-root` elementine yazılsın.
  - Harf bölme (`data-split`) JSX içinde render sırasında yapılsın (her harf `<span aria-hidden>`; boşluk `className="sp"`; `transitionDelay: i*35ms`; kapsayıcıda `aria-label`).
  - Referanstaki iki `<script>` bloğu `useEffect` içine taşınsın: SeatGL motoru `components/koltuk/seatgl.ts` dosyasına TypeScript olarak (davranış aynı, `window` global'e yazmadan `export function SeatGL(...)`); sahne/scroll/pointer mantığı effect içinde. Tüm `addEventListener`'lar ve `requestAnimationFrame` cleanup'ta kaldırılsın, `seat.destroy()` çağrılsın, toast timeout temizlensin (sayfadan ayrılınca sızıntı olmamalı; React StrictMode'da effect iki kez çalışınca iki WebGL döngüsü kalmamalı).
  - DOM sorguları `document` yerine kök ref üzerinden yapılsın.
  - İndirme linkleri: `/downloads/koltuk-sayaci-v2.zip`.
  - Header nav'ın başına `Next Link` ile `← Ana sayfa` (`/`) linki ekle, mevcut nav stiliyle.
- `components/koltuk/koltuk.css`: referanstaki `<style>` içeriği; tüm seçiciler `.ks-root` altına kapsanmış olsun (`body` → `.ks-root`, `header` → `.ks-root header`, `*` reset → `.ks-root *` vb., `@keyframes` adı `ks-hint`). `html{scroll-behavior:smooth}` global kalabilir. Bileşende import edilsin.
- `#gl` canvas `position: fixed` olduğu için z-index sırası referanstaki gibi çalışmalı; kök `position: relative; isolation: isolate` ile canvas'ın arka planda görünmesi sağlanmalı. WebGL yoksa canvas gizlenir ve kökün düz arka plan rengi görünür (referanstaki davranış).
- `app/layout.tsx`'teki global stiller/fontlar bu sayfayı bozuyorsa (ör. global body arka planı koyu), sayfa yine referanstaki gibi görünmeli: kök `min-height: 100vh` ve kendi arka planını taşımalı.

## Kapsam dışı
Diğer sayfalara dokunma. `ask-deepseek.ps1`'e dokunma. Referans HTML dosyasını değiştirme.

## Kabul kriterleri
- `npm run lint`, `npm test`, `npm run build` hatasız.
- `/projeler/koltuk-sayaci` açıldığında: sarı arka plan, dev "Koltuk Sayacı" yazısı harf harf gelir, 3D koltuk çizilir, aşağı kaydırınca bölüm renkleri (sarı → pembe → mavi → yeşil → mor → gece → krem → turuncu) değişir, sağdaki noktalar aktif bölümü gösterir, boş alana tıklayınca toast çıkar.
- `/` ve `/haberler` sayfalarının görünümü değişmez.
