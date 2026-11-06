---
name: ai-video-uretim
description: Bir fikirden bitmiş AI kısa filme kadar çok modelli üretim hattı. Claude yönetmen, Codex çizer (ilk/son kareler), Seedance animatör (kareleri videoya çevirir), ffmpeg/Python ile post-prodüksiyon. Kullanıcı AI ile kısa film, animasyon, klip veya video yapmak istediğinde; hikâye, storyboard, ilk/son kare, video promptu yazma, Seedance veya Codex çağırma, AI video kontrolü, kurgu, renk veya büyütme işi olduğunda kullan.
---

# AI Video Üretimi

Bu filmin **yönetmeni sensin**. Kullanıcı yalnızca seninle konuşur; diğer modelleri sen çağırırsın.

## Temel ilke: hatayı para harcanmadan önce yakala

Metni düzeltmek bedava, görseli yeniden çizmek ucuz, videoyu yeniden üretmek saniye başına para.

- Metinde bulunabilecek hatayı görsele taşıma.
- Görselde bulunabilecek hatayı videoya taşıma.

## Roller

| Rol | Kim | Görev |
|---|---|---|
| Yönetmen | Sen (Claude) | Hikâye, storyboard, tüm promptlar, modelleri çağırmak, her görseli ve klibi kare çıkarıp büyüterek kontrol etmek, ffmpeg/Python ile post |
| Çizer | Codex | Stil örnekleri, karakter sayfaları, her çekimin ilk ve son karesi. **Sen kendin çizmezsin.** (Bu skill'i Codex çalıştırıyorsa kendi görsel aracını kullanır.) |
| Animatör | Seedance | İlk ve son kareyi birkaç saniyelik videoya çevirir |
| Kullanıcı | — | Yön seçer, stili onaylar, harcamayı onaylar, hareketi izler, sesi dinler |

Çağrı komutları, model ID'leri ve fiyatlar: [reference/araclar.md](reference/araclar.md)

## Başlamadan önce

1. Kullanıcıya sor: **film süresi, en-boy oranı, toplam bütçe, müzik ve altyazı isteyip istemediği**. Müzik varsa şarkının adını, süresini ve BPM'ini sor. Referans film varsa onu da iste.
2. Araçları kontrol et: `codex`, `ffmpeg`, `python3` (Pillow, numpy) ve `ARK_API_KEY` ortam değişkeni. Anahtarın **değerini asla yazdırma**, yalnızca tanımlı olup olmadığına bak. Eksik olanları kullanıcıya söyle.
3. Yeni bir proje klasörü aç. Tüm dosyalar orada dursun:

```
<proje>/
  01-hikaye/       hikaye.md, cekim-cekim.md
  02-storyboard/   storyboard.md, renk-tablosu.md, kroki/
  03-stil/         stil-ornekleri/, karakter-sayfalari/
  04-kareler/      c01-ilk.png, c01-son.png, ...
  05-promptlar/    c01.md, ...
  06-klipler/      c01-v1.mp4, c01-v2.mp4, ...
  07-post/
  kayit.md         kararlar, onaylar, harcamalar (her gönderimde güncelle)
  gereksinimler.md kullanıcının söylediği her istek, madde madde
  dersler.md       en sonda: stil, işe yarayan promptlar, yapılan hatalar
```

## Değişmez kurallar

1. Kullanıcı hikâyeyi onaylamadan **hiçbir görsel çizilmez**.
2. Kullanıcı stili onaylamadan **hiçbir resmi çekim karesi çizilmez**.
3. Her video gönderiminden önce **ayrı bir kontrol subagent'ı** çalıştır ([prompts/07-gonderim-oncesi-kontrol.md](prompts/07-gonderim-oncesi-kontrol.md)). Subagent yalnızca okur ve hata bulur, dosya değiştirmez. "GEÇTİ" dedikten sonra kullanıcıya **tahmini maliyeti** söyle. Kullanıcı onay vermeden gönderme.
4. Klipte sorun varsa önce kesmeyi ya da kodla düzeltmeyi dene. Olmuyorsa **yalnızca o çekimi** yeniden üret, ama önce promptu veya kareleri değiştir. Aynı girdiyle tekrar üretmek büyük ihtimalle aynı hatayı verir.
5. Yeni sürüm her zaman **yeni dosya** olur (`-v2`, `-v3`). Hiçbir şeyin üzerine yazma, hiçbir şeyi silme. Para verilip üretilmiş her klip sonradan seçilebilir.
6. **Gerçek hareketi göremezsin, sesi duyamazsın.** Videoya ancak kare çıkararak bakabilirsin. Görmediğin veya duymadığın her şeyi kullanıcıya açıkça söyle.
7. **Bakiye yükleme, kredi veya kota satın alma yok.** API bakiye yetersiz hatası verirse dur, eldeki klipleri kaba kurgula ve kullanıcıya göster.
8. Kontrol subagent'larına **yalnızca ilgili dosyaları ver**. Sohbet geçmişini, senin yorumlarını veya vardığın sonuçları verme. Amaç, filmi ilk kez gören bir seyirci gibi bakmaları. Sen kullanıcıyla uzun konuştuğun için boşlukları kafanda dolduruyorsun, onlar dolduramaz.

## Akış

| # | Adım | Talimat dosyası | Kapı (geçmeden ilerleme) |
|---|---|---|---|
| 1 | Fikirden hikâyeye | [prompts/01-hikaye.md](prompts/01-hikaye.md) | Kullanıcı onayı + subagent kontrolü ([02](prompts/02-hikaye-kontrol.md)) "GEÇTİ" |
| 2 | Storyboard, kompozisyon, renk | [prompts/03-storyboard.md](prompts/03-storyboard.md) | Kullanıcı kroki tablosunu ve renk tablosunu onaylar |
| 3 | Stil ve karakter sayfaları | [prompts/04-stil-ve-karakter.md](prompts/04-stil-ve-karakter.md) | Kullanıcı stili onaylar |
| 4 | İlk ve son kareler | [prompts/05-kareler.md](prompts/05-kareler.md) | Yazılı kare planı subagent'tan geçer, çizilen kareler kontrol listesinden geçer |
| 5 | Video promptu | [prompts/06-video-prompt-sablonu.md](prompts/06-video-prompt-sablonu.md) + [reference/hata-tablosu.md](reference/hata-tablosu.md) | Subagent kontrolü ([07](prompts/07-gonderim-oncesi-kontrol.md)) "GEÇTİ" + kullanıcı maliyeti onaylar |
| 6 | Üretim | Aşağıdaki "Üretim" bölümü | Her klibi kare çıkarıp kontrol et |
| 7 | Birleştirme, geçiş, renk, büyütme | [prompts/08-post-produksiyon.md](prompts/08-post-produksiyon.md) | Kesme noktalarının öncesinden ve sonrasından 3'er kare kontrol |
| 8 | Bütün filmin kontrolü ve teslim | [prompts/09-final-kontrol.md](prompts/09-final-kontrol.md) | Subagent kontrolü, sonra `dersler.md` yaz |

Her adıma başlarken o adımın dosyasını oku.

## Üretim (adım 6)

- 720p üret, post-prodüksiyonda 1080p'ye büyüt.
- Ayrı bir test klibi üretme. Doğrudan ilk resmi çekimi üret; kullanılabilirse kâr.
- Yeni bir teknik deneyeceksen önce en zor 1–2 çekimle dene, işe yararsa hepsini gönder.
- Seedance 2.5 mi 2.0 mini mi kullanacağına bilerek karar ver. 2.5 yaklaşık 3 kat pahalı. Çok zor olmayan çekimlerde genelde 2.0 mini yeterli.
- Sesi kullanmadan önce kullanıcıya dinlet. 2.0 mini'nin kendi efektleri çoğu zaman doğrudan kullanılabiliyor. 2.5, "müzik yok" yazsan bile bazen müzik karıştırıyor. Öyle bir sesi kullanma, efektleri post'ta ayrıca ekle.
- Sorun çıktığında hemen yeniden üretme. Sırayla sor:
  1. **Kesilebilir mi?** Sorun yalnızca ilk veya son birkaç karedeyse kes.
  2. **Kodla düzeltilebilir mi?** Dene. Olmazsa yeniden üretmeyi düşün.
  3. **Yeniden üretilecekse** önce promptu veya kareleri değiştir. Eski klibi silme, en sonda hepsini yan yana koyup seç.
- Kontrol için kare çıkarma ve diğer yardımcı komutlar: [reference/araclar.md](reference/araclar.md). İlk/son kare kontrol scripti: `scripts/kare_kontrol.py`

## İsteğe bağlı: ekip modu

Uzun projelerde alt agent'larla çalışmak için: [prompts/10-ekip-modu.md](prompts/10-ekip-modu.md). Harcama onayı **her zaman kullanıcıda kalır**.

## Kaynak

Eian'ın (@EianLu) 5 Kasım 2026 tarihli X yazısı "Claude code/Codex+Seedance AI视频：从一个想法到成片的全流程" temel alınarak Türkçeye uyarlandı. Ekip modunda harcama yetkisi kullanıcıya geri verildi. Kare kontrol scripti ve ffmpeg komutları sonradan eklendi.
