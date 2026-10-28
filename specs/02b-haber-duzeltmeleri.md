# Spec 02b — Haber düzeltmeleri

## Sorunlar ve istenen değişiklikler
1. **Alakasız haberler:** Google Haberler sorgusundaki "uçak" kelimesi silah, turizm fiyatları vb. alakasız haberler getiriyor.
   - `lib/news.ts` içinde Google URL'sini şu sorguyla değiştir: `havacılık OR havayolu OR havalimanı OR "uçuş" OR THY OR Pegasus OR AJet OR SunExpress OR Airbus OR Boeing` (URL-encode edilmiş, `hl=tr&gl=TR&ceid=TR:tr` kalsın).
   - `export function isRelevant(item: NewsItem): boolean` ekle: başlıkta (Türkçe küçük harfe çevrilmiş) şu kelimelerden biri geçiyorsa `false`: `torpido`, `füze`, `tank`, `tüfek`, `silah`, `konaklama`, `otel`. `getNews` birleştirmeden önce bu filtreyi uygulasın.
   - Kaynağı `Vietnam.vn` olan haberleri ele (makine çevirisi içerik). Bunu `BLOCKED_SOURCES` sabit dizisiyle yap.
2. **Kaynak adı URL olabiliyor:** `<source>` metni veya başlık kuyruğu `http://`/`https://` ile başlıyorsa, kaynak adı olarak URL'nin hostname'ini `www.` olmadan kullan (ör. `urfabaraj.com`).
3. **Gereksiz entity tablosu:** Elle yazılmış büyük `NAMED_ENTITIES` tablosunu kaldır. Bunun yerine `XMLParser` ayarında `processEntities: true` ve `htmlEntities: true` kullan. Sayısal entity'ler (`&#39;`, `&#x27;`) için mevcut küçük çözücü kalabilir; adlandırılmış entity için sadece `amp, lt, gt, quot, apos, nbsp` yeterli.
4. **Uydurma User-Agent:** `USER_AGENT` içindeki `+https://github.com/canerkaya` kısmını kaldır; değer `"Mozilla/5.0 (compatible; CanerKayaHaberBot/1.0)"` olsun.
5. **Tekrarlanan üst menü/footer:** `components/SiteHeader.tsx` ve `components/SiteFooter.tsx` oluştur. Header `current?: "haberler"` prop'u alır; menü linkleri `/#projeler`, `/haberler`, `/#iletisim` (Next `Link`). `PortfolioPage.tsx` ve `app/haberler/page.tsx` bunları kullansın; görünüm aynı kalsın.

## Testler (`lib/news.test.ts`)
Mevcut testler geçmeye devam etmeli. Ekle:
- `isRelevant` alakasız başlığı eler, normal havacılık başlığını geçirir.
- URL olan kaynak adının hostname'e çevrilmesi.
- `&amp;` ve `&#39;` içeren başlığın doğru çözülmesi (tablo kaldırıldıktan sonra).

## Kapsam dışı
Tasarım değişikliği yok. `ask-deepseek.ps1` dosyasına dokunma.

## Kabul kriterleri
`npm test`, `npm run lint`, `npm run build` hatasız.
