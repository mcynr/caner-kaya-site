# Spec 07 — Havacılık terimleri sözlüğü

## Amaç
`/sozluk` adresinde Türkçe, aranabilir bir havacılık operasyon terimleri sözlüğü. Hedef kitle: havacılığa yeni başlayanlar ve yer operasyon çalışanları. Tanımlar kısa (1–2 cümle), doğru ve sade Türkçe olmalı. Emin olmadığın bir terimi ekleme.

## 1. Veri — `content/glossary.ts`
```ts
export type GlossaryCategory = "Kodlar" | "Uçuş & Zaman" | "Yer Operasyonu" | "Özel Yolcu (SSR)" | "Ağırlık & Denge" | "Meteoroloji & Bilgilendirme";
export type GlossaryTerm = { term: string; full?: string /* açılımı, İngilizce */; category: GlossaryCategory; definition: string; example?: string };
export const GLOSSARY: GlossaryTerm[]
```
En az şu terimler (tanımları sen yaz; yanlış bilgi verme):
- Kodlar: IATA, ICAO, IATA havalimanı kodu (örn. IST, SAW, ESB), ICAO havalimanı kodu (örn. LTFM, LTFJ, LTAC), PNR, Uçuş numarası
- Uçuş & Zaman: STD, STA, ETD, ETA, ATD, ATA, UTC/Zulu, Slot, CTOT, TOBT, TSAT, Blok süresi
- Yer Operasyonu: Apron, Park pozisyonu (stand), Gate, Pushback, Turnaround (dönüş), Boarding, GPU, Check-in, Transfer yolcu, No-show, Overbooking, Off-load
- Özel Yolcu (SSR): SSR, INFT, CHLD, UMNR, WCHR, WCHS, WCHC, PRM, MEDA, DEPA/DEPU
- Ağırlık & Denge: MTOW, MLW, ZFW, Loadsheet, LIR, NOTOC, Trim
- Meteoroloji & Bilgilendirme: METAR, TAF, NOTAM, ATIS, CAVOK
WCHR/WCHS/WCHC farkı doğru olmalı: WCHR rampada/uzun mesafede tekerlekli sandalye ister ama merdiven çıkabilir; WCHS merdiven çıkamaz ama kabinde koltuğuna yürüyebilir; WCHC tamamen hareketsizdir, koltuğuna kadar taşınması gerekir. INFT 2 yaş altı kucakta bebek; CHLD 2–12 yaş çocuk; UMNR refakatsiz çocuk.
Liste alfabetik değilse sayfada sıralanır.

## 2. Sayfa — `app/sozluk/page.tsx` + `components/GlossaryBrowser.tsx`
- Server sayfa: `metadata` (title "Havacılık Sözlüğü — Caner Kaya", Türkçe description), `SiteHeader current="sozluk"`, `SiteFooter`. Hero: kicker "Sözlük", `ks-display` başlık "Havacılık *sözlüğü.*" (vurgulu kelime `ks-ember`), kısa açıklama, terim sayısı.
- `GlossaryBrowser` ("use client"): arama kutusu (NewsBrowser'daki görünümle aynı; terim, açılım ve tanımda Türkçe büyük/küçük harf duyarsız arama), kategori çipleri ("Tümü" + kategoriler, sayılarıyla, `aria-pressed`), terimler `tr` locale ile alfabetik sıralı (`localeCompare(b, "tr")`). Terim kartları `ks-card`: terim (900 ağırlık, büyük), açılım (küçük, soluk), kategori `ks-chip`, tanım, varsa "Örnek:" satırı. Her kartın `id`'si terimden slug (`#metar`), böylece doğrudan link verilebilir. Sonuç yoksa "Eşleşen terim yok." + "Filtreleri temizle". Sonuç sayısı `aria-live`.
- URL senkronu gerekmez (basit tut).
- İstemci bileşeni yalnızca `content/glossary.ts`'ten import etsin (sunucu kütüphanesi çekmesin).

## 3. Menü
- `components/SiteHeader.tsx`: `current` tipine `"sozluk"` ekle; menüye "Sözlük" (`/sozluk`) linkini "Haberler"den sonra ekle.
- `components/SiteFooter.tsx`: footer'da linkler varsa "Sözlük" ekle.
- Ana sayfaya (`PortfolioPage.tsx`) haberler bölümünden sonra küçük bir tanıtım bandı: "METAR, NOTAM, WCHR… Terimlere takıldınız mı?" + `ks-pill` "Sözlüğe göz at →" (`/sozluk`).
- Mobil menü YAPMA, `MobileMenu` dosyası oluşturma.

## Kapsam dışı
`ask-deepseek.ps1`'e dokunma. Haber kodu değişmez.

## Kabul kriterleri
- `npm run lint`, `npm test`, `npm run build` hatasız; `/sozluk` statik üretilir ve küçük kalır.
- "wch" araması WCHR/WCHS/WCHC'yi getirir; "Özel Yolcu (SSR)" çipi yalnız o kategoriyi gösterir.
