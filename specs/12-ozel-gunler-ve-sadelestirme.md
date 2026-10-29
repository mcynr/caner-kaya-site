# Spec 12 — Özel günler + sadeleştirme

## A. Sadeleştirme (kullanıcı isteği)
1. **Footer sloganını kaldır:** `components/SiteFooter.tsx` içindeki dev "Uç. Say. Paylaş." yazısını ve onun kapladığı alanı tamamen kaldır. Footer yalnızca alt satırı (© yıl, ad, varsa linkler) göstersin; üst boşluk `py-10`.
2. **Ölçüm şeridini kaldır:** `components/PortfolioPage.tsx` hero altındaki "2 Chrome uzantısı · Her 30 dakikada güncel haber · 52 havacılık terimi" şeridini ve bunun için eklenen import/hesaplamaları kaldır.
3. **Teknoloji etiketlerini kaldır:** Proje kartlarında ve proje detay sayfalarında görünen etiket çipleri ("Chrome MV3", "JavaScript", "WebGL", "ExcelJS", "Otomasyon"…) tamamen kaldırılsın.
   - `content/projects.ts`: `tags` alanını tipten ve verilerden sil. Yerine `fileLabel: string` ekle — indirme butonunun hemen altında/yanında görünen tek satır:
     - koltuk-sayaci: `"Chrome uzantısı · ZIP · 2 KB"`
     - operasyon-ucus-plani: `"Chrome uzantısı · ZIP · 259 KB"`
   - `components/ProjectCard.tsx`, `app/projeler/page.tsx`, `app/projeler/[slug]/page.tsx`, `lib/structured-data.ts` vb. `tags` kullanan her yer güncellensin. `fileLabel` küçük (`text-[13px] font-semibold`, kart rengine uygun %65 opaklıkta) yazılsın.
   - Koltuk Sayacı'nın kendi tanıtım sayfasındaki (`components/koltuk/*`) içerik çiplerine ("18A", "INFT" vb.) DOKUNMA — onlar teknoloji etiketi değil, ürün açıklaması.
4. **Kart başlıklarındaki bulanık gölge:** `app/globals.css`'te `.ks-sky .ks-display` için eklenen `text-shadow` açık zeminli proje kartlarına da uygulanıyor ve başlıklar kirli görünüyor. Açık zeminli yüzeylere (`ProjectCard` kökü ve proje detay sayfasının açık renkli büyük paneli) `data-surface="light"` niteliği ekle ve CSS'e `.ks-sky [data-surface="light"] .ks-display { text-shadow: none; }` ekle.

## B. Özel günler

### Veri ve mantık — `lib/special-days.ts` (saf, test edilebilir)
```ts
export type SpecialDayTone = "celebrate" | "remember";
export type SpecialDay = {
  id: string;            // "29-ekim"
  month: number; day: number;   // 10, 29
  name: string;          // "Cumhuriyet Bayramı"
  tone: SpecialDayTone;
  sinceYear: number;     // yıl sayısı hesaplamak için
  headline: (n: number) => string;
  subline: (year: number) => string;
  quote: { text: string; source: string };
};
export const SPECIAL_DAYS: SpecialDay[];
export function istanbulDateParts(date: Date): { year: number; month: number; day: number } // Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year, month, day })
export function getSpecialDay(date: Date): { day: SpecialDay; year: number; count: number } | null
export function parsePreviewDate(value: string | null): Date | null // "YYYY-MM-DD" → o günün İstanbul öğlesi (12:00+03:00); geçersizse null
```
Kayıtlar — metinleri AYNEN kullan (`n` = yıl − sinceYear):
1. `16-subat` · 2/16 · "Türk Hava Kurumu'nun Kuruluşu" · celebrate · 1925 · headline: `Türk Hava Kurumu ${n} yaşında!` · subline: `16 Şubat 1925 — 16 Şubat ${year}` · quote: "İstikbal göklerdedir." — "Mustafa Kemal Atatürk"
2. `18-mart` · 3/18 · "Şehitleri Anma Günü ve Çanakkale Deniz Zaferi" · remember · 1915 · headline: `Çanakkale Deniz Zaferi'nin ${n}. yıl dönümü` · subline: `Tüm şehitlerimizi rahmet ve minnetle anıyoruz.` · quote: "Çanakkale geçilmez!" — "18 Mart 1915"
3. `23-nisan` · 4/23 · "Ulusal Egemenlik ve Çocuk Bayramı" · celebrate · 1920 · headline: `23 Nisan Ulusal Egemenlik ve Çocuk Bayramı'nın ${n}. yılı kutlu olsun!` · subline: `23 Nisan 1920 — 23 Nisan ${year}` · quote: "Egemenlik kayıtsız şartsız milletindir." — "Mustafa Kemal Atatürk"
4. `19-mayis` · 5/19 · "Atatürk'ü Anma, Gençlik ve Spor Bayramı" · celebrate · 1919 · headline: `19 Mayıs'ın ${n}. yılı kutlu olsun!` · subline: `19 Mayıs 1919 — 19 Mayıs ${year}` · quote: "Ey Türk gençliği! Birinci vazifen, Türk istiklâlini, Türk Cumhuriyetini, ilelebet muhafaza ve müdafaa etmektir." — "Mustafa Kemal Atatürk, Gençliğe Hitabe"
5. `30-agustos` · 8/30 · "Zafer Bayramı" · celebrate · 1922 · headline: `Zafer Bayramı'nın ${n}. yılı kutlu olsun!` · subline: `30 Ağustos 1922 — 30 Ağustos ${year}` · quote: "Ordular! İlk hedefiniz Akdeniz'dir. İleri!" — "Mustafa Kemal Atatürk"
6. `29-ekim` · 10/29 · "Cumhuriyet Bayramı" · celebrate · 1923 · headline: `Cumhuriyetimizin ${n}. yılı kutlu olsun!` · subline: `29 Ekim 1923 — 29 Ekim ${year}` · quote: "Ne mutlu Türk'üm diyene!" — "Mustafa Kemal Atatürk, Onuncu Yıl Nutku"
7. `10-kasim` · 11/10 · "Atatürk'ü Anma Günü" · remember · 1938 · headline: `Ulu Önder Gazi Mustafa Kemal Atatürk'ü aramızdan ayrılışının ${n}. yıl dönümünde saygı, minnet ve özlemle anıyoruz.` · subline: `10 Kasım 1938, 09.05` · quote: "Benim naçiz vücudum elbet bir gün toprak olacaktır, ancak Türkiye Cumhuriyeti ilelebet payidar kalacaktır." — "Mustafa Kemal Atatürk"

### Testler — `lib/special-days.test.ts`
- 2026-10-29 (İstanbul öğlen) → `29-ekim`, count 103.
- 2026-10-30 → null.
- **Saat dilimi:** `new Date("2026-10-28T21:30:00Z")` (İstanbul'da 29 Ekim 00:30) → `29-ekim`; `new Date("2026-10-29T21:30:00Z")` (İstanbul'da 30 Ekim 00:30) → null.
- 2026-11-10 → `10-kasim`, count 88, tone remember.
- 2027-04-23 → count 107.
- `parsePreviewDate("2026-10-29")` geçerli; `parsePreviewDate("abc")`, `"2026-13-40"` → null.

### Bileşenler
Hepsi "use client"; yeni npm paketi YOK; bayrak için hazır dosya: `public/images/ozel-gunler/turk-bayragi.svg` (resmî oranlı, Wikimedia kamu malı — DEĞİŞTİRME, `<img>` ya da `next/image` ile kullan).

`components/special-day/SpecialDayLauncher.tsx`
- Tarih kararı yalnızca tarayıcıda, `useEffect` içinde: `getSpecialDay(previewDate ?? new Date())`. Sunucu render'ında hiçbir şey çizilmez (hydration uyumsuzluğu ve ISR önbelleği nedeniyle). Önizleme: URL'de `?ozelgun=YYYY-MM-DD` varsa o tarih kullanılır (`window.location.search` ile oku; `useSearchParams` kullanma).
- Sayfa açıkken gece yarısı geçerse: her 60 sn'de bir yeniden kontrol et (interval cleanup'lı); gün değişmişse rozet kaybolur.
- Rozet: `position: fixed; right: 20px; bottom: 20px; z-index: 50;` `ks-glass rounded-full pl-2 pr-5 py-2`, içinde 36×24px bayrak (`rounded-[4px]`, `celebrate` için) veya siyah kurdele SVG (`remember` için), metin iki satır: üst `text-[11px] font-extrabold uppercase tracking-[.16em] text-[#FFB37A]` → "Bugün" ; alt `text-[14px] font-extrabold` → `29 Ekim · Cumhuriyet Bayramı` (ay adı Türkçe). `button` elementi, `aria-haspopup="dialog"`. `celebrate`'te rozetin etrafında 2.4 sn'de bir genişleyip sönen kırmızı halka (`box-shadow: 0 0 0 0 rgba(227,10,23,.55)` → `0 0 0 14px rgba(227,10,23,0)`); `remember`'da halka yok. Girişte 0.6 sn `y: 20→0, opacity 0→1`.
- Rozete tıklayınca `SpecialDayOverlay` açılır. Ziyaretçi bugün overlay'i ilk kez görüyorsa otomatik AÇMA — sadece rozet; tıklama kullanıcıdan gelsin.

`components/special-day/SpecialDayOverlay.tsx` — `role="dialog" aria-modal="true" aria-labelledby`, `position: fixed; inset: 0; z-index: 60`.
- Kapanma: sağ üstte 48px yuvarlak X butonu (`aria-label="Kapat"`), `Escape`, arka plana tıklama. Açıkken `body` kaydırması kilitli; odak X'e gider, Tab içerde döner (basit focus trap); kapanınca odak rozete döner.
- **celebrate** görünümü:
  - Arka plan: `radial-gradient(120% 90% at 50% 20%, #E30A17 0%, #B5000F 45%, #5E0009 100%)`; 0.5 sn fade-in.
  - **Dalgalanan bayrak**: ortada, genişlik `min(72vw, 560px)`, oran 3:2, `drop-shadow(0 30px 60px rgba(0,0,0,.35))`. Dalga: bayrağı 12 dikey şeride böl (her şerit aynı `<img>`'in `background-position` ile kesilmiş bir parçası ya da `clip-path` ile kırpılmış kopyası); her şerit `ks-flag-wave` animasyonunda `translateY(-6px → 6px)` ve `rotateX`'siz hafif `skewY(±1.2deg)`, süre 2.4 sn, `ease-in-out infinite alternate`, gecikme `index * -0.12s`. Şeritlerin üzerine `linear-gradient(90deg, rgba(0,0,0,.18), rgba(255,255,255,.12), rgba(0,0,0,.18))` ışık-gölge katmanı aynı ritimde kayar. Reduced-motion: düz bayrak.
  - **Türk Yıldızları geçişi**: bayrağın üstünden 5 uçak silueti V düzeninde soldan sağa 6 sn'de bir kez geçer (giriş 0.8 sn sonra); her uçağın arkasında duman izi — sırayla kırmızı (`#FF2D3A`) ve beyaz (`#FFFFFF`), 30vw uzunluk, `blur(3px)`, sonunda 1.5 sn'de söner. Uçak SVG'si `SkyBackdrop`'taki silüetle aynı olsun (beyaz, ortak bileşene taşı: `components/PlaneSilhouette.tsx`).
  - **Konfeti**: `<canvas>` tam ekran, 160 parça, renkler `#FFFFFF`, `#E30A17`, `#FFD7D9`; yukarıdan düşer, hafif salınır, 7 sn sonra yeni üretim durur, parçalar ekrandan çıkınca `requestAnimationFrame` durur. DPR ≤ 2. Unmount'ta iptal. Reduced-motion: konfeti yok.
  - Metin (bayrağın altında, ortalı, `max-w-3xl`): headline `font-black text-white`, `clamp(34px, 5.5vw, 72px)`, `leading-[1.02] tracking-[-0.02em]`; subline `text-white/80 text-[15px] font-bold tracking-[.18em] uppercase mt-4`; alıntı `ks-glass` kutu (`mt-8 px-6 py-5`, arka plan `rgba(0,0,0,.18)`), alıntı metni `text-white text-[20px] font-extrabold`, kaynak `text-white/70 text-[13px] font-bold mt-2`.
  - Giriş koreografisi: bayrak 0.2 sn `scale .9→1, opacity 0→1` (0.9 sn, `[0.22,1,0.36,1]`); headline 0.5 sn, subline 0.65 sn, alıntı 0.8 sn gecikmeyle `y 24→0`.
- **remember** görünümü (10 Kasım, 18 Mart):
  - Arka plan: `#0D0B12` → `#1B1822` dikey gradyan. Konfeti YOK, uçak YOK, bayrak dalgası YOK.
  - 10 Kasım'da: `public/images/arsiv/ataturk-etimesgut-1935.png` görseli, `grayscale(1) contrast(1.05)`, `rounded-[24px]`, yükseklik `min(48vh, 420px)`, sol üst köşesinde çapraz siyah kurdele SVG. 18 Mart'ta görsel yerine yarıya indirilmiş bayrak hissi: bayrak `opacity .9`, `grayscale(.2)`, altında ince beyaz çizgi.
  - 10 Kasım'da büyük "09.05" (`font-black text-white/90`, `clamp(56px, 9vw, 120px)`, `tabular-nums`) ve altında headline (`text-white/90`, `clamp(22px, 2.6vw, 34px)`, `font-bold`, `max-w-3xl`, ortalı). 18 Mart'ta "09.05" yerine "1915".
  - Alıntı kutusu celebrate ile aynı yapı, arka plan `rgba(255,255,255,.04)`.
  - Tüm geçişler yavaş: 1.2 sn fade.
- Overlay içeriği taşarsa kendi içinde kayar (`overflow-y: auto`), mobilde (375px) düzgün sığar.

### Yerleşim
`components/SkyPage.tsx` içine `SpecialDayLauncher` ekle (gökyüzü sayfalarının hepsinde rozet görünsün). Koltuk Sayacı sayfasına EKLEME.

## Kapsam dışı
Mobil menü yok. Haber mantığı değişmez. `components/koltuk/*` (madde A3'teki istisna dışında zaten dokunulmuyor), `scripts/patch-next-og.mjs`, `ask-deepseek.ps1` dokunma. Yeni paket yok.

## Kabul kriterleri
- `npm run lint`, `npm test`, `npm run build` hatasız; `/haberler` hâlâ ISR 1800.
- 29 Ekim 2026'da (veya `/?ozelgun=2026-10-29`) sağ altta rozet görünür; tıklayınca bayrak, Türk Yıldızları geçişi, konfeti ve "Cumhuriyetimizin 103. yılı kutlu olsun!" çıkar; Esc ile kapanır.
- `/?ozelgun=2026-11-10` ağırbaşlı anma görünümünü gösterir (konfeti yok).
- `/?ozelgun=2026-10-30` → rozet yok.
- Footer sloganı, ölçüm şeridi ve teknoloji etiketleri hiçbir sayfada görünmez.
