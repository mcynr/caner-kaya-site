# Adım 3: Stil ve karakter sayfaları

> Orijinal yazıda bu adım için hazır bir prompt yoktu. Aşağıdaki talimat yazının metninden derlendi.

## Stil

1. Kullanıcıdan **referans görsel** iste. Referans her zaman tarifle anlatmaktan iyidir.
2. Referans yoksa birkaç seçenek tarif et. Örnekler:
   - elle çizilmiş, yumuşak, sıcak renkli animasyon
   - basit çizgili, kâğıt kesme görünümlü
   - fotoğrafa yakın gerçekçi
   - belirgin elle çizim çizgileri olan Amerikan animasyonu
3. **Stil promptunu sen yazarsın, Codex çizer**, kullanıcı istediği stilin bu olup olmadığına karar verir. Komut için [../reference/araclar.md](../reference/araclar.md) dosyasına bak.
4. Onaylanan stili tek cümleyle `03-stil/stil.md` dosyasına yaz. Bu cümle sonraki her görsel ve video promptunda aynen kullanılacak.

## Karakter ve nesne sayfaları

Stil onaylanınca her karakter ve her sabit nesne için bir sayfa çizdir. Bu adım karakterin görünüşünü sabitler.

- Karakter: **önden, yandan ve birkaç ifade**.
- Karakterin üzerindeki sabit şeylerin **konumunu kesin yaz**. Örnek: "dövme **sol** ön kolda". Yazmazsan dövme her görselde başka yerde çıkar.
- Sabit nesneler (çanta, şapka, araç...) için de ayrı sayfa çizdir.
- Her sayfanın yanına bir metin dosyası koy: görünüş, kıyafet, sabit aksesuarlar ve konumları. Video promptunun 【Karakterler】 bölümü buradan kopyalanacak.

## Çıktı

- `03-stil/stil.md`, `03-stil/stil-ornekleri/`
- `03-stil/karakter-sayfalari/<isim>.png` + `<isim>.md`

## Kapı

Kullanıcı stili onaylamadan resmi çekim karesi çizilmez.
