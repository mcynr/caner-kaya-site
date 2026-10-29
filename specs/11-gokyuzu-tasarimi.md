# Spec 11 — Gün batımı gökyüzü, cam yüzeyler ve "Göklerin öncüleri"

## Fikir
- **Ruh hali:** sıcak, sinematik, ağırbaşlı.
- **İmza:** Tüm sitenin arkasında sabit, yavaşça yaşayan bir gün batımı gökyüzü; üzerinden ara ara uçak siluetleri iz bırakarak geçer. İçerik "sıvı cam" kartlarda yüzer. Ana sayfada Atatürk ve Sabiha Gökçen arşiv fotoğraflarıyla "Göklerin öncüleri" bölümü.
- Koltuk Sayacı sayfası (`/projeler/koltuk-sayaci`, `components/koltuk/*`) KAPSAM DIŞI — kendi tasarımı kalır, oraya gökyüzü eklenmez.

## 1. Gökyüzü arka planı — `components/SkyBackdrop.tsx` ("use client")
`position: fixed; inset: 0; z-index: -10; pointer-events: none; overflow: hidden;` `aria-hidden="true"`. Katmanlar (alttan üste):
1. **Gradyan gök** (div): `background: linear-gradient(180deg, #120E2E 0%, #2A1B54 22%, #5B2C6F 42%, #B8456B 62%, #F07A3E 80%, #FFC58A 100%);` Üstüne ikinci katman: `radial-gradient(120% 60% at 70% 100%, rgba(255,190,120,.55) 0%, rgba(255,190,120,0) 60%)` (alçalan güneşin parıltısı). Gök, 60 sn'lik `ks-sky-breathe` animasyonuyla `filter: hue-rotate(-6deg) → hue-rotate(6deg)` ve `saturate(1) → saturate(1.12)` arasında `ease-in-out infinite alternate` nefes alır.
2. **Güneş**: 38vmin çaplı daire, sağ alt (`right: 12vw; bottom: -10vmin`), `background: radial-gradient(circle, #FFE3B0 0%, #FFB36B 45%, rgba(255,140,80,0) 70%)`, `filter: blur(2px)`, `opacity: .9`.
3. **Yıldızlar**: üst %35'lik alanda 40 adet 1–2px beyaz nokta (konumlar sabit bir tohumla deterministik üretilsin — `Math.random` render'da KULLANMA, hydration uyumsuzluğu olmasın; ör. basit LCG ile `seed=7`). Her biri `opacity .25–.8`, 4–9 sn arası `ks-twinkle` (opacity yarıya iner).
4. **Bulut bantları**: 3 adet yatay, bulanık elips (`border-radius: 50%; filter: blur(40px)`), renkleri `rgba(255,170,140,.35)`, `rgba(190,110,160,.30)`, `rgba(255,210,170,.28)`; yükseklik 14–22vh, genişlik 70–110vw; dikey konum %48, %63, %78. `ks-drift` ile 90/120/150 sn'de `translateX(-8vw) → translateX(8vw)` `ease-in-out infinite alternate`.
5. **Uçak siluetleri**: 3 adet, inline SVG yolcu uçağı silueti (yandan görünüm, burnu sağa; gövde + kanat + kuyruk; tek renk `#1A1233`, `opacity .55`). Genişlikler 64px / 42px / 28px (uzaklık hissi). Her biri ekranın solundan (`-15vw`) sağına (`115vw`) düz çizgide geçer: süreler 38 / 52 / 70 sn, gecikmeler 0 / -18 / -40 sn, dikey konumlar %18 / %30 / %12, `linear infinite`. Hafif yükselme: geçiş boyunca `translateY(0 → -3vh)`. Her uçağın arkasında **iz (contrail)**: uçağa bağlı, sola uzanan 26vw × 2px çizgi, `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,.55) 100%)`, `filter: blur(.6px)`.
6. **Gren**: tüm alana çok hafif gürültü — `background-image` olarak inline SVG `feTurbulence` (baseFrequency .9, opacity .06), `mix-blend-mode: overlay`.
- `prefers-reduced-motion: reduce`: tüm animasyonlar durur; uçaklar ekranda sabit konumlarda (%20, %55, %80 yatay) durur.
- Performans: yalnızca `transform` ve `opacity`/`filter` animasyonu; `will-change: transform` sadece uçaklarda. Sekme gizliyken CSS zaten durur, JS döngüsü YOK.

## 2. Tema dönüşümü (koyu gökyüzü üzerinde açık metin)
`app/globals.css`:
- `body { background: #120E2E; color: #F7F1EA; }` (ilk boyamada beyaz flaş olmasın). `::selection { background: #F07A3E; color: #120E2E; }`
- `:root`'a: `--sky-text: #F7F1EA; --sky-muted: rgba(247,241,234,.68); --sky-accent: #FFB37A; --glass-bg: rgba(255,255,255,.07); --glass-line: rgba(255,255,255,.18);`
- `.ks-kicker`: renk `var(--sky-accent)`, opacity 1.
- `.ks-glass` (YENİ, "sıvı cam"): `background: var(--glass-bg); backdrop-filter: blur(18px) saturate(140%); -webkit-backdrop-filter: aynı; border-radius: 28px; box-shadow: inset 0 1px 1px rgba(255,255,255,.12), 0 20px 50px -20px rgba(10,6,30,.55); position: relative; isolation: isolate;` ve `::before` ile gradyan kenarlık: `content:''; position:absolute; inset:0; border-radius:inherit; padding:1.2px; background: linear-gradient(180deg, rgba(255,255,255,.45) 0%, rgba(255,255,255,.12) 22%, rgba(255,255,255,0) 45%, rgba(255,255,255,0) 60%, rgba(255,255,255,.12) 82%, rgba(255,255,255,.4) 100%); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events:none;`
- `.ks-card`: artık `.ks-glass` görünümünü kullansın (aynı kurallar + mevcut hover: `translateY(-6px) rotate(-.6deg)`), metin rengi miras.
- `.ks-chip`: `background: rgba(255,255,255,.08); border: 1px solid var(--glass-line); color: var(--sky-text); backdrop-filter: blur(10px);`
- `.ks-pill`: `background: #F7F1EA; color: #120E2E;` hover'da `scale(1.05)` + `box-shadow: 0 0 0 6px rgba(255,179,122,.18)`. İkincil buton için YENİ `.ks-pill-ghost`: `.ks-glass` + `color: var(--sky-text)` + aynı pill ölçüleri.
- `@supports not (backdrop-filter: blur(1px))`: `.ks-glass, .ks-card` için `background: rgba(30,20,60,.78)` (okunabilirlik).
- Odak: `:focus-visible { outline: 2px solid #FFB37A; outline-offset: 3px; }`

Sayfa/bileşen sınıf düzeltmeleri — `components/koltuk/*` HARİÇ tüm `app/**` ve `components/**` dosyalarında:
- `bg-cream` → kaldır (arka plan gökyüzünden gelsin). `text-ink` → `text-[#F7F1EA]`.
- `text-black/…` → `text-white/…` (aynı opaklık), `border-black/…` → `border-white/…`, `bg-white/60|70` gibi açık zeminli metin kutuları → `ks-glass`. `placeholder:text-black/35` → `placeholder:text-white/45`.
- Arama kutuları (`NewsBrowser`, `GlossaryBrowser`): `ks-glass`, metin açık renk.
- Proje kartları kendi açık palet zeminini (`ks-sun-light` vb.) ve koyu `ink` yazısını KORUSUN — gökyüzünde renkli kartlar olarak öne çıksınlar; yalnız `box-shadow: 0 30px 60px -30px rgba(10,6,30,.6)` eklensin.
- İletişim bloğu (`ks-ember` zemin) aynı kalır.
- `SiteHeader`: `ks-glass` görünümlü yapışkan bar (`rounded-none`, alt kenarlık `border-white/10`), arka plan `rgba(18,14,46,.45)`. Logo metni açık renk, nokta `#F07A3E`. Menü linkleri `text-white/75 hover:text-white`, aktif olan `bg-white/12 text-white`.
- `SiteFooter`: dev slogan `#F7F1EA`, alt satır `text-white/55`.
- `app/layout.tsx`: `viewport.themeColor` → `#120E2E`. `<body>` içinde ilk eleman olarak `SkyBackdrop` render ETME (koltuk sayfası etkilenir); bunun yerine `components/SkyPage.tsx` sarmalayıcısı oluştur: `<><SkyBackdrop /><div className="relative">{children}</div></>`. `PortfolioPage`, `app/projeler/page.tsx`, `app/projeler/[slug]/page.tsx`, `app/haberler/page.tsx`, `app/sozluk/page.tsx`, `app/not-found.tsx` (varsa) içerikleri `SkyPage` ile sarılsın.
- Koltuk Sayacı sayfasında body arka planı koyu kalırsa sorun olmaz çünkü `.ks-root` kendi arka planını taşıyor; yine de kontrol et.

## 3. Ana sayfa hero (`components/PortfolioPage.tsx`)
- Mevcut düzen (sol metin, sağda `PlaneScene`) kalır. Başlık `#F7F1EA`, vurgulu nokta `#FF7A3C`. Intro `var(--sky-muted)`.
- 3D uçağın arkasına yumuşak hale: `PlaneScene` kapsayıcısına `before:` ile `radial-gradient(closest-side, rgba(255,190,130,.35), rgba(255,190,130,0))`, `blur(20px)`.
- Butonlar: "Projeleri gör" → `ks-pill`, "Haberler" → `ks-pill-ghost`.
- Hero altına küçük bir **ölçüm şeridi** (`ks-glass`, `rounded-full`, `px-6 py-3`, yatay, `text-[13px] font-bold`): "2 Chrome uzantısı · Her 30 dakikada güncel haber · 50+ havacılık terimi". Sayılar veriden hesaplansın (`PROJECTS.length`, `GLOSSARY.length` → "51 havacılık terimi" gibi tam sayı).

## 4. YENİ bölüm — "Göklerin öncüleri"
Ana sayfada Projeler bölümünden SONRA, Haberler'den ÖNCE. `id="oncular"`.

### Veri — `content/heritage.ts`
```ts
export type HeritagePhoto = { src: string; alt: string; caption: string; year: string; source: string /* Commons dosya sayfası URL */ };
export const HERITAGE_PHOTOS: HeritagePhoto[]
```
Dosyalar `public/images/arsiv/` altında hazır (değiştirme). Kayıtlar (bu sırayla, metinleri AYNEN kullan):
1. `ataturk-turkkusu-planor-1935.jpg` — alt: "Mustafa Kemal Atatürk, Türkkuşu'nun açılışında bir planörün başında oturuyor" — caption: "Atatürk, Türkkuşu'nun açılışında US-4 planörü hakkında bilgi alıyor" — year "1935" — source `https://commons.wikimedia.org/wiki/File:Atat%C3%BCrk_T%C3%BCrkku%C5%9Fu%27nun_a%C3%A7%C4%B1l%C4%B1%C5%9F%C4%B1nda_US-4_plan%C3%B6r%C3%BC_hakk%C4%B1nda_bilgi_al%C4%B1yor.jpg`
2. `sabiha-breguet-19-1937.jpg` — alt: "Sabiha Gökçen, Breguet 19 çift kanatlı uçağının önünde" — caption: "Sabiha Gökçen, Breguet 19 uçağının önünde" — "1937" — `https://commons.wikimedia.org/wiki/File:Sabiha_Breguet_19.jpg`
3. `ataturk-ve-gokcen.jpg` — alt: "Atatürk ve Sabiha Gökçen bir otomobilde yan yana" — caption: "Atatürk ve Sabiha Gökçen" — year "1930'lar" — `https://commons.wikimedia.org/wiki/File:Atat%C3%BCrk_ve_G%C3%B6k%C3%A7en.jpg`
4. `sabiha-gokcen-sapkali-1938.jpg` — alt: "Pilot üniforması ve şapkasıyla Sabiha Gökçen, subaylarla birlikte yürürken" — caption: "Sabiha Gökçen, pilot üniformasıyla" — "1938" — `https://commons.wikimedia.org/wiki/File:Sabiha_Gokcen_with_cap.jpg`
5. `ataturk-etimesgut-1935.png` — alt: "Atatürk kürsüde konuşma yaparken" — caption: "Atatürk, Türkkuşu Etimesgut tesislerinin açılışında" — "3 Mayıs 1935" — `https://commons.wikimedia.org/wiki/File:Atat%C3%BCrk_Etimesgut_T%C3%BCrkku%C5%9Fu_Tesislerinin_a%C3%A7%C4%B1l%C4%B1%C5%9F%C4%B1nda,_Ankara,_3_May%C4%B1s_1935.png`
6. `sabiha-ve-arkadaslari-breguet-19.jpg` — alt: "Sabiha Gökçen ve pilot arkadaşları bir Breguet 19 uçağının önünde toplu hâlde" — caption: "Sabiha Gökçen ve pilot arkadaşları" — "1937–38" — `https://commons.wikimedia.org/wiki/File:Sabiha_Gokcen_and_her_colleagues_in_front_of_Breguet_19.jpg`

### Bileşen — `components/HeritageSection.tsx` ("use client", framer-motion)
- Üst: kicker "Göklerin öncüleri"; başlık (`ks-display`, `clamp(40px, 6vw, 88px)`) iki satır: "Gökyüzüne" / "*yol açanlar.*" (ikinci satır `#FFB37A`).
- **Alıntı** (`ks-glass`, `p-8 md:p-12`, `max-w-3xl`): büyük tırnak işareti SVG (`#FFB37A`, 40px), metin "İstikbal göklerdedir." (`font-black`, `clamp(32px, 4.5vw, 64px)`, `tracking-[-0.02em]`), altında "— Mustafa Kemal Atatürk" (`text-white/70`, 15px, 700).
- **Kısa bilgi kartları** (3'lü ızgara, mobilde tek sütun, `ks-glass p-6`): büyük yıl rakamı (`#FFB37A`, 900, 44px) + 1 cümle:
  - "1925" — "Türk Tayyare Cemiyeti kuruldu; bugünkü Türk Hava Kurumu'nun temeli."
  - "1935" — "Türkkuşu açıldı; gençler planör ve uçuş eğitimine başladı."
  - "1937" — "Sabiha Gökçen, dünyanın ilk kadın savaş pilotu oldu."
- **Fotoğraf şeridi**: yatay kaydırılabilir galeri (`overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none`), her kart `scroll-snap-align: start`, genişlik `clamp(240px, 28vw, 360px)`, `ks-glass p-3`. İçinde:
  - Görsel kutusu `aspect-[4/5]`, `rounded-[20px] overflow-hidden`, `next/image` (`fill`, `sizes="(max-width:768px) 80vw, 360px"`, `object-cover`, `object-position: center 30%`). Fotoğraflara FİLTRE uygulanacaksa yalnızca `grayscale(.15) sepia(.12) contrast(1.05)`; fotoğraf ÜZERİNE metin, logo, efekt bindirme YOK, kırpma yüzleri kesmesin (portreler için `object-position: center 25%`).
  - **Ken Burns**: kart görünür olduğunda görsel 14 sn'de `scale(1.0) → scale(1.08)` `ease-out` (bir kez, `forwards`); hover'da `scale(1.1)` 0.8 sn.
  - Alt yazı: yıl (`#FFB37A`, 12px, 800, `tracking-[.16em]`, büyük harf) + caption (15px, 700) + küçük "Kaynak: Wikimedia Commons ↗" linki (`text-white/50`, 12px, `target="_blank" rel="noopener noreferrer"`, `source` URL).
  - Kartlar sırayla belirir: `whileInView` ile `opacity 0→1, y 40→0`, gecikme `index*0.08s`, süre 0.7 sn, easing `[0.22,1,0.36,1]`, `viewport={{ once: true, amount: .3 }}`.
  - Şeridin solunda/sağında `ks-glass` yuvarlak 44px ok butonları (`aria-label` "Önceki fotoğraflar"/"Sonraki fotoğraflar"), tıklayınca bir kart genişliği kaydırır (`scrollBy({ left: ±cardWidth, behavior: 'smooth' })`; reduced-motion'da `auto`). Klavye ile şerit odaklanabilir (`tabIndex=0`, `aria-label="Arşiv fotoğrafları"`, sol/sağ ok tuşları).
- Bölüm altında küçük not (`text-white/50`, 12px): "Fotoğraflar Wikimedia Commons'tan alınmıştır ve kamu malıdır."
- Saygı kuralları: fotoğraflar oynanmaz, renklendirilmez, yüzler kesilmez, üzerlerine yazı/emoji konmaz.

## 5. Diğer sayfalar
`/projeler`, `/projeler/[slug]`, `/haberler`, `/sozluk`: `SkyPage` ile sarılı, başlıklar açık renk, kartlar `ks-glass`. Proje detay sayfasının ilk bölümü proje paletinin açık zeminiyle KALSIN ama `ks-glass` gibi yuvarlatılmış, gölgeli bir büyük panel içinde olsun (`rounded-[36px] mx-auto max-w-6xl` ve dış boşluk) — gökyüzü kenarlardan görünsün.

## 6. Paylaşım görselleri
`lib/og.tsx` ana sayfa kartı: zemin gün batımı gradyanı (yukarıdaki 6 durak), metin `#F7F1EA`. Diğer OG görselleri aynı kalabilir.

## Kapsam dışı
Mobil menü yapma. Haber/sözlük mantığı değişmez. `components/koltuk/*` ve `app/projeler/koltuk-sayaci/*` dokunma. `scripts/patch-next-og.mjs`'e dokunma. `ask-deepseek.ps1`'e dokunma. Yeni npm paketi EKLEME.

## Kabul kriterleri
- `npm run lint`, `npm test`, `npm run build` hatasız; `/haberler` hâlâ ISR 1800.
- Ana sayfada gökyüzü, geçen uçaklar, cam kartlar ve "Göklerin öncüleri" (6 fotoğraf, alıntı, 3 bilgi kartı) görünür; tüm metinler kontrastlı okunur (açık metin ≥ 4.5:1).
- Koltuk Sayacı sayfası önceki gibi görünür.
- Yatay sayfa kaydırması yok (galeri şeridi kendi içinde kayar).
