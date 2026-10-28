# Spec 06b — Haber sayfasının istemci paketini küçült

## Sorun
`components/NewsBrowser.tsx` ("use client") ve `components/NewsList.tsx`, `@/lib/news`'tan import yapıyor. `lib/news.ts` modül seviyesinde `fast-xml-parser` import ettiği ve `XMLParser` örneği oluşturduğu için ayrıştırıcı tarayıcı paketine giriyor: `/haberler` First Load boyutu 181 B → 31.2 kB oldu.

## Değişiklik
- `lib/news-types.ts` (yeni): yalnızca `NEWS_CATEGORIES`, `NewsCategory`, `NewsItem` (hiçbir import yok).
- `lib/news.ts`: bunları `lib/news-types.ts`'ten import etsin ve geriye dönük uyum için yeniden export etsin (`export { NEWS_CATEGORIES } from "./news-types"; export type { NewsCategory, NewsItem } from "./news-types";`).
- `components/NewsBrowser.tsx`, `components/NewsList.tsx` ve diğer tüm istemci bileşenleri (`"use client"` içeren ya da istemci bileşeninden import edilen dosyalar, ör. `PortfolioPage.tsx`) yalnızca `@/lib/news-types`'tan import etsin. Sunucu tarafı (`app/page.tsx`, `app/haberler/page.tsx`) `getNews` için `@/lib/news` kullanmaya devam eder.
- Davranış değişikliği yok.

## Kabul kriterleri
- `npm run lint`, `npm test`, `npm run build` hatasız.
- Build çıktısında `/haberler` route boyutu belirgin şekilde düşer (hedef < 10 kB); istemci paketinde `fast-xml-parser` yoktur.
- Mobil menü vb. başka dosya oluşturma. `ask-deepseek.ps1`'e dokunma.
