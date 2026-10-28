# Spec 06 — Haber kategorileri ve arama

## Amaç
`/haberler` sayfasında haberler kategoriye göre süzülebilsin ve başlıkta arama yapılabilsin. Kategoriler başlıktaki anahtar kelimelerle otomatik atanır.

## 1. Kategorileme (`lib/news.ts`)
- `export const NEWS_CATEGORIES = ["Havayolları", "Havalimanları", "Savunma & Uzay", "Sektör", "Genel"] as const; export type NewsCategory = (typeof NEWS_CATEGORIES)[number];`
- `NewsItem` tipine `category: NewsCategory` alanı ekle.
- `export function categorize(title: string): NewsCategory` — saf fonksiyon. Başlık `toLocaleLowerCase("tr")` ile küçültülür. **İlk eşleşen** kural kazanır, sıra şu:
  1. "Savunma & Uzay": `savunma`, `f-35`, `f-16`, `kaan`, `hürjet`, `baykar`, `tusaş`, `aselsan`, `siha`, `iha`, `uzay`, `uydu`, `roket`, `hava kuvvetleri`, `savaş uçağı`, `türk yıldızları`
  2. "Havalimanları": `havalimanı`, `havaalanı`, `terminal`, `dhmi`, `pist`, `apron`
  3. "Havayolları": `thy`, `türk hava yolları`, `pegasus`, `ajet`, `sunexpress`, `corendon`, `havayolu`, `uçuş`, `bilet`, `sefer`, `kabin`, `yolcu`
  4. "Sektör": `airbus`, `boeing`, `embraer`, `atr`, `teslimat`, `sipariş`, `bakım`, `mro`, `motor`, `iata`, `icao`
  5. Aksi halde "Genel".
  - Kısa kelimeler (`iha`, `atr`, `kaan`, `thy`, `pist`, `mro`, `motor`, `bakım`, `yolcu`, `kabin`, `sefer`) **kelime sınırıyla** eşleşmeli (ör. `iha` "nihai" içinde eşleşmemeli, `atr` "tiyatro" içinde eşleşmemeli). Türkçe karakterler `\b` ile güvenilir çalışmadığı için sınırı `(^|[^\p{L}\p{N}])kelime([^\p{L}\p{N}]|$)` biçiminde `u` bayraklı regex ile kur. Ek almış biçimler de yakalanmalı: kelime sonu sınırı yerine yalnızca **başlangıç** sınırı kullan (ör. `thy'den`, `yolcular`, `pisti` eşleşsin; `nihai` eşleşmesin).
- `parseFeed` her haberin `category` alanını `categorize(title)` ile doldursun.

## 2. Testler (`lib/news.test.ts`)
Mevcut testler (category alanı eklendiği için gerekirse beklentileri güncelle) geçmeli. Ekle:
- "THY'den 29 Ekim kampanyası" → Havayolları
- "İstanbul Havalimanı'nda yolcu rekoru" → Havalimanları (havalimanı kuralı havayolları kuralından önce gelir)
- "KAAN ilk uçuşunu yaptı" → Savunma & Uzay
- "Airbus 547 uçak teslim etti" → Sektör
- "Nihai karar açıklandı" → Genel (`iha` eşleşmemeli)
- "Tiyatro festivali" → Genel (`atr` eşleşmemeli)

## 3. Arayüz
- `components/NewsBrowser.tsx` (yeni, "use client"): `items: NewsItem[]` alır.
  - Üstte arama kutusu (`<input type="search">`, label "Haberlerde ara" — görsel olarak gizli `sr-only` label, placeholder "Başlıkta ara…", `ks-card` görünümü, büyük ve yuvarlak).
  - Altında kategori çipleri: "Tümü" + `NEWS_CATEGORIES` (yalnızca en az bir haberi olan kategoriler gösterilir), her çipte sayı (ör. "Havayolları 12"). Seçili çip `ks-pill` görünümü (ink zemin), diğerleri `ks-chip`. Çipler `<button aria-pressed>`.
  - Arama Türkçe büyük/küçük harf duyarsız (`toLocaleLowerCase("tr")`) ve boşlukla ayrılmış tüm kelimeleri içermeli (AND). Kaynak adında da arasın.
  - Seçim ve arama URL'ye yazılsın: `?kategori=Havayolları&q=pegasus` (`useRouter().replace` + `useSearchParams`, `scroll: false`); sayfa bu parametrelerle açılınca durum geri yüklensin. Arama yazarken URL güncellemesi 300ms debounce'lu olsun, filtreleme ise anında.
  - Sonuç sayısı `aria-live="polite"` bir satırda: "24 haber".
  - Sonuç yoksa: "Aramanızla eşleşen haber bulunamadı." + "Filtreleri temizle" butonu.
  - Listeyi mevcut `NewsList` ile çiz.
- `components/NewsList.tsx`: her kartta kaynak çipinin yanına küçük kategori etiketi ekle.
- `app/haberler/page.tsx`: `NewsList` yerine `<Suspense>` içinde `NewsBrowser` kullan (`useSearchParams` gereği). Sayfa ISR (`revalidate = 1800`) olarak kalmalı.
- Ana sayfadaki haber bölümü `NewsList` ile kalır (arama yok), sadece kategori etiketi görünür.

## Kapsam dışı
Mobil menü yapılmayacak. Tasarım dili değişmez. `ask-deepseek.ps1`'e dokunma.

## Kabul kriterleri
- `npm run lint`, `npm test`, `npm run build` hatasız; `/haberler` hâlâ ISR (revalidate 1800).
- `/haberler?kategori=Havayolları` açılınca yalnız o kategori görünür; arama kutusuna yazınca liste anında süzülür.
