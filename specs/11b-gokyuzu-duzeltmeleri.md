# Spec 11b — Gökyüzü tasarımı düzeltmeleri (ekran görüntüsü incelemesinden)

## 1. Kontrast: alt bölge çok parlak
Sorun: `SkyBackdrop` sabit olduğu için ekranın alt %35'i her zaman parlak turuncu/şeftali (#F07A3E → #FFC58A + güneş). Oradan geçen beyaz metin okunmuyor; "haberleri." gibi turuncu vurgular kayboluyor.
- `components/SkyBackdrop.tsx`: bulutlardan SONRA, uçaklardan ÖNCE yeni bir **karartma katmanı** ekle: `absolute inset-0`, `background: linear-gradient(180deg, rgba(18,14,46,0) 0%, rgba(18,14,46,.10) 35%, rgba(18,14,46,.42) 70%, rgba(18,14,46,.58) 100%)`.
- Gök gradyanının alt durakları biraz koyulaşsın: `#B8456B 62%` → `#A63E66 60%`, `#F07A3E 80%` → `#D9663A 82%`, `#FFC58A 100%` → `#F2A86E 100%`.
- Güneş: `opacity .9` → `.7`, çap `38vmin` → `32vmin`.
- `app/globals.css` `--glass-bg`: `rgba(255,255,255,.07)` → `rgba(24,16,52,.38)` (cam yüzeyler alttaki parlak gökten bağımsız olarak koyu kalsın; `backdrop-filter` aynı). `@supports not` yedeği aynı kalır.
- Metin opaklıkları: `HeritageSection` bilgi kartı metni `text-white/70` → `text-white/85`; galeri kaynak linki `text-white/50` → `text-white/65`; alt not `text-white/50` → `text-white/65`. Sitede gökyüzünün DOĞRUDAN üzerinde duran (cam kart içinde olmayan) tüm `text-white/50` ve altı → `text-white/70`.
- Gökyüzü üzerinde duran başlık vurguları (`#FF7A3C`, `ks-ember` turuncusu ile yazılan "haberleri.", "sözlüğü." vb. kelimeler) → `#FFB37A` (açık şeftali) yap; ayrıca bu başlıklara `text-shadow: 0 2px 24px rgba(18,14,46,.45)` ekle (`.ks-display` sınıfına, yalnızca `SkyPage` içinde: `.ks-sky .ks-display { text-shadow: … }` — `SkyPage` kök div'ine `ks-sky` sınıfı ekle).

## 2. Uçak siluetleri görünmüyor
Sorun: `#1A1233` siluetler koyu mor gökte kayboluyor.
- `PlaneSilhouette` dolgusu: `#FFF4EA`, `opacity .85`; üstüne `filter: drop-shadow(0 0 6px rgba(255,200,160,.45))` (günbatımı ışığı almış gövde).
- Genişlikler 64/42/28 → 84/56/36 px. Kontrail opaklığı `.55` → `.7`.

## 3. HTML düzeltmesi
`HeritageSection.tsx`: `<figcaption>` şu an `<blockquote>` içinde (geçersiz). Yapı şöyle olsun: `<figure>` → SVG, `<blockquote><p>…</p></blockquote>`, `<figcaption>…</figcaption>` (figure'ün doğrudan çocuğu).

## 4. Ölçüm şeridi
Hero altındaki ölçüm şeridi (`ks-glass rounded-full`) parlak bölgeye denk geliyor; `--glass-bg` değişikliğiyle düzelmeli. Ayrıca metin `text-white/90`, ayırıcı noktalar `#FFB37A`.

## Kapsam dışı
Başka değişiklik yok. `components/koltuk/*`, `scripts/patch-next-og.mjs`, `ask-deepseek.ps1` dokunma. Mobil menü yok. Yeni paket yok.

## Kabul kriterleri
`npm run lint`, `npm test`, `npm run build` hatasız.
