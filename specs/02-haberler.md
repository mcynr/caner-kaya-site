# Spec 02 — Otomatik havacılık haberleri

## Amaç
Sitede Türkçe havacılık haberleri otomatik olarak RSS kaynaklarından çekilsin ve her 30 dakikada bir yenilensin (Next.js ISR, Vercel'de çalışacak). Haberlerin tam metni GÖSTERİLMEZ: yalnızca başlık, kaynak adı, tarih ve orijinal habere giden link (telif nedeniyle).

## Kaynaklar
1. Google Haberler: `https://news.google.com/rss/search?q=havac%C4%B1l%C4%B1k+OR+u%C3%A7ak+OR+havayolu&hl=tr&gl=TR&ceid=TR:tr`
   - Başlıklar `"Haber başlığı - Kaynak Adı"` biçimindedir. Son ` - ` ayracından sonrası kaynak adıdır, başlıktan çıkarılmalı. Ayrıca `<source>` etiketi varsa kaynak adı oradan alınır.
2. AirlineHaber: `https://www.airlinehaber.com/feed/` (kaynak adı: "AirlineHaber")

## Değişecek / eklenecek dosyalar
- `next.config.mjs`: `output: "export"` satırını ve onunla ilgili yorumları kaldır (statik export ISR'ı engelliyor). `images.unoptimized` ve `poweredByHeader` kalsın. Yorumları düzgün UTF-8 Türkçe yaz.
- `package.json`: bağımlılık `fast-xml-parser` ekle; dev bağımlılık `vitest` ekle; script `"test": "vitest run"` ekle. `npm install` çalıştır.
- `lib/news.ts` (yeni):
  - `export type NewsItem = { title: string; link: string; source: string; date: string /* ISO */ }`
  - `export function parseFeed(xml: string, fallbackSource: string): NewsItem[]` — saf fonksiyon, ağ erişimi yok.
    - RSS 2.0 `channel.item` (tek item veya dizi) okunur.
    - HTML etiketleri ve HTML entity'leri (`&amp;`, `&quot;`, `&#39;`, `&#8217;` vb.) temizlenir, boşluklar sadeleşir.
    - Yalnızca `http:`/`https:` linkler kabul edilir; başlığı veya linki boş olanlar atlanır.
    - Geçersiz/eksik `pubDate` olan haber atlanmaz ama sıralamada en sona düşer (`date` = "").
    - Bozuk XML'de hata fırlatmaz, `[]` döner.
  - `export function mergeNews(lists: NewsItem[][], limit = 60): NewsItem[]` — birleştir, başlığa göre (küçük harf, noktalama/boşluk normalize) tekrarları kaldır, tarihe göre yeniden eskiye sırala, `limit` kadar döndür.
  - `export async function getNews(limit?: number): Promise<NewsItem[]>` — iki kaynağı paralel çeker (`fetch(url, { next: { revalidate: 1800 } })`, 10 sn timeout `AbortSignal.timeout(10000)`, User-Agent başlığı). Bir kaynak hata verirse diğerleriyle devam eder (`Promise.allSettled`). Hepsi başarısızsa `[]` döner, hata fırlatmaz.
- `lib/news.test.ts` (yeni, vitest): en az şunlar test edilsin:
  - Google tarzı başlıktan kaynak adının ayrılması
  - entity/HTML temizliği
  - `javascript:` linkinin atlanması
  - tek item'lı feed
  - bozuk XML → `[]`
  - mergeNews: tekrar kaldırma, tarih sıralaması, limit, tarihsizlerin sona düşmesi
- `components/NewsList.tsx` (yeni, server component olabilir; "use client" gerekmez): `items: NewsItem[]` alır, kart listesi olarak gösterir. Her kart: başlık (yeni sekmede açılan link, `target="_blank" rel="noopener noreferrer"`), kaynak adı, Türkçe göreli/biçimli tarih (`Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Istanbul" })`). Liste boşsa: "Şu anda haberlere ulaşılamıyor. Lütfen daha sonra tekrar deneyin." Mevcut tasarımla uyumlu (koyu tema, `#ff5a1f` vurgu, `rounded-3xl border border-white/10 bg-white/[0.03]`).
- `app/haberler/page.tsx` (yeni): `export const revalidate = 1800`; başlık "Havacılık Haberleri", kısa açıklama ("Kaynaklardan otomatik derlenir, her 30 dakikada güncellenir."), `getNews(60)` ile `NewsList`. `metadata` title/description Türkçe. Ana sayfaya dönüş linki ve aynı üst menü.
- `app/page.tsx`: server component olarak `export const revalidate = 1800`; `getNews(6)` çağırıp `PortfolioPage`'e `news` prop'u olarak ilet.
- `components/PortfolioPage.tsx`: `news: NewsItem[]` prop'u al. Projeler bölümünden sonra `id="haberler"` bölümü: başlık "Son Havacılık Haberleri", `NewsList` (client component içinde kullanılabilir olmalı — NewsList hook/sunucu-özel API kullanmamalı), altında "Tüm haberler →" linki `/haberler`. Üst menüye "Haberler" (`/haberler`) ekle.

## Kapsam dışı
- Uzantı sayfaları, 3D model, tasarım değişiklikleri. Mevcut içerik ve e-posta aynen kalsın.
- Kök dizindeki `ask-deepseek.ps1` dosyasına dokunma.

## Kabul kriterleri
- `npm test` geçer.
- `npm run build` hatasız biter (lint + type check dahil); `/` ve `/haberler` route'ları ISR (revalidate 1800) olarak görünür.
- Ağ yokken build/sayfa çökmez, boş durum mesajı gösterilir.
