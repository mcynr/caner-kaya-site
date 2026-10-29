# Spec 12b — Kutlama ekranı düzeltmeleri (ekran görüntüsü incelemesinden)

## 1. Bayrak: şerit yöntemi kaldırılsın (ZORUNLU)
Sorun: Bayrak 12 dikey şeride bölündüğü için şeritler arasında dikiş çizgileri var ve ay-yıldız şerit sınırlarında kırık/kaymış görünüyor. Bayrağın geometrisi asla bozulmamalı.
- `SpecialDayOverlay` (ve varsa ayrı bayrak bileşeni) içindeki şerit/kırpma mantığını tamamen kaldır. Bayrak TEK bir `<img src="/images/ozel-gunler/turk-bayragi.svg">` (veya `next/image`, `unoptimized`) olarak çizilsin.
- Dalgalanma hissi, geometriyi bozmadan şöyle verilsin:
  - Kapsayıcı `perspective: 900px`. Bayrak elementi `ks-flag-sway` animasyonu: `0%: rotateY(-7deg) rotateZ(-0.6deg)` → `100%: rotateY(7deg) rotateZ(0.6deg)`, 3.2 sn, `ease-in-out infinite alternate`, `transform-origin: left center` (gönder tarafı sabit hissi).
  - Bayrağın üstünde, bayrakla aynı boyutta ve `border-radius`'ta bir ışık katmanı: `background: linear-gradient(100deg, rgba(0,0,0,.16) 0%, rgba(255,255,255,.16) 22%, rgba(0,0,0,.10) 44%, rgba(255,255,255,.14) 66%, rgba(0,0,0,.16) 88%)`, `background-size: 220% 100%`, `ks-flag-light` animasyonuyla `background-position: 0% → 100%`, 3.2 sn `ease-in-out infinite alternate`; `mix-blend-mode: soft-light`; `pointer-events: none`.
  - Bayrağa `border-radius: 6px`, `box-shadow: 0 30px 70px -20px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.18)` (kırmızı zeminden ayrışsın).
  - Reduced-motion: animasyonlar yok, düz bayrak.
- Bayrağın yanında ince bir gönder: bayrağın sol kenarında `6px` genişlik, bayrak yüksekliğinin %140'ı, `linear-gradient(90deg, #d9d9d9, #ffffff, #bdbdbd)`, `border-radius: 3px`, üstünde 14px yuvarlak altın tepelik `#E8C46A`.

## 2. Arka plan: bayrak kırmızı zeminde kayboluyor
`celebrate` arka planı: `radial-gradient(120% 90% at 50% 15%, #8E0610 0%, #5E0009 55%, #2A0004 100%)`. Bayrak artık koyu bordo zeminde parlak kırmızı olarak öne çıksın. Konfeti renkleri aynı kalır.

## 3. Türk Yıldızları geçişi zayıf
- Uçak genişliği 56px (önde) / 48px (kanatlarda); V düzeni: lider merkezde, diğerleri ±70px yatay geride ve ±26px dikey kaymış.
- Geçiş yüksekliği: bayrağın üst kenarının biraz üstü (`top: 9vh`), soldan sağa tüm ekran genişliği, 6.5 sn, `cubic-bezier(.45,.05,.35,1)`; ilk geçiş 0.8 sn sonra, sonra her 14 sn'de bir tekrar (overlay açık kaldıkça).
- Duman izleri: kalınlık 6px, uzunluk 34vw, `blur(4px)`, opaklık .9; kırmızı izler `#FF3B47` (bordo zeminde görünsün) ve beyaz izler `#FFFFFF` sırayla. İz geçişten sonra 2 sn'de söner.

## Kapsam dışı
Başka değişiklik yok. `lib/special-days.ts` mantığı, rozet, remember görünümü aynı kalır. `components/koltuk/*`, `scripts/patch-next-og.mjs`, `ask-deepseek.ps1` dokunma. Yeni paket yok.

## Kabul kriterleri
`npm run lint`, `npm test`, `npm run build` hatasız. Bayrakta hiçbir dikiş/kesik yok; ay-yıldız kesintisiz.
