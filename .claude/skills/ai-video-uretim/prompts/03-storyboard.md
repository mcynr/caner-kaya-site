# Adım 2: Storyboard (kamera dili, kompozisyon, renk)

Hazırlığın en önemli adımı bu, çünkü videonun kalitesini belirliyor. Hikâye ne kadar iyi olursa olsun çekimler iyi tasarlanmazsa görüntü düz kalır.

## Talimat

Onaylı hikâyeyi bir storyboard tablosuna çevir. Her çekim bir satır olsun. Her satıra şunları yaz:

- **filmdeki zaman** (müzik varsa ölçüye göre)
- **üretim süresi** (filmdeki süreyi yukarı yuvarla, mümkünse 0,5 sn pay bırak)
- **çekim ölçeği** (genel, boy, bel, yakın, detay)
- **kamera konumu/açısı**
- **kamera hareketi**
- **kim nereye yürüyor** (kadrajın sağı/solu olarak yaz)
- **hangi ifadeyle ilerliyor**
- **bu çekimde ne hareket ediyor**
- **bir sonraki çekime nasıl geçiliyor**

**Referans film varsa** önce onu kare kare incele (ffmpeg ile kare çıkar). Kamera konumlarını ve kadraja giriş-çıkış oranlarını ölç, sonra öğrenip taklit et. **Yoksa** aşağıdaki kurallara göre kendin kurgula.

### Kurallar

1. **Her çekimde açı değiştir.** Tüm filmde göz hizasında önden çekim en fazla iki kez olsun. Geri kalanını üstten, alttan, arkadan, omuz üstünden ya da bir şeyin arasından çek. Kamera konumu ne kadar çeşitliyse görüntü o kadar zengin olur.
2. **Kadrajda sürekli bir şey hareket etsin.** Kimse kımıldamıyorsa izleyici fotoğrafa bakıyormuş gibi olur, görüntü ölür. Çoğu çekimde biri ya da bir şey kadraja girsin veya çıksın. Kişi yürümüyorsa, mesela hep oturuyorsa, başka bir şey hareket etsin: uçuşan bir kâğıt, arkasından geçen bir yaya. Sabit kamerada kişinin kadraj içinde hareket etmesi daha da önemli, örneğin uzaktan yakına yürümesi.
3. **Art arda aynı ölçekte çekim olmasın.** Boy çekim, bel çekim ve yüz yakın çekim dönüşümlü gelsin.
4. **Her çekimde ne hareket ettiği açık olsun.** Kamera, odak (bir kişiden diğerine), ışık, objektifin önünden geçen bir şey ya da karakterin küçük bir hareketi (titreyen el gibi). Bunlardan **en az biri** olmalı. Hiçbirini yazamıyorsan çekim henüz düşünülmemiştir, yeniden kurgula. Ama sürekli hareket de olmasın: hareket edilecek yerde hareket, durulacak yerde durgunluk. Kontrast böyle oluşur.
5. **Kamera hareketinin bir nedeni olsun.** Kamera, izleyiciye bir şey göstermek için hareket eder. En sık üç neden:
   - bir nesneyi veya kişiyi takip etmek (mektup nereye uçarsa kamera oraya)
   - yavaşça yaklaşıp yakın çekime girmek
   - yakından başlayıp yavaşça geri çekilmek
6. **Her saniyenin ekran görüntüsü güzel olsun.** Film hangi saniyede durdurulursa durdurulsun kare güzel görünmeli. Kişinin başı veya gözleri kadrajın soldan sağa yaklaşık **%38'ine veya %62'sine** denk gelsin, tam ortada olmasın.

### Renk

- Renk paleti ayrıca tasarlanır ve **ilk görsel çizilmeden önce** belirlenir. Modelin kendi kafasına bırakılmaz.
- Kullanıcının tercihini sor. Karar vermediyse birkaç palet seçeneği sun.
- Her sahnede hangi renklerin kullanılacağını ayrı bir **renk tablosunda** listele (`02-storyboard/renk-tablosu.md`).

### Kroki ve kontrast kontrolü

1. Python ile her çekim için **1920×1080'lik bir renk bloğu krokisi** çiz. %38 ve %62 dikey çizgilerini ve ana öğeleri (kişi, önemli nesne) işaretle.
2. Hepsini tek bir genel tabloda (contact sheet) birleştir ve kullanıcıya onaya sun.
3. Krokileri **siyah-beyaza** çevirip bak. Kişi ile arka plan ayırt edilemiyorsa ton kontrastı yetersizdir, paleti yeniden ayarla.

## Çıktı

- `02-storyboard/storyboard.md`
- `02-storyboard/renk-tablosu.md`
- `02-storyboard/kroki/` (çekim krokileri, genel tablo, siyah-beyaz sürümler)

## Kapı

Kullanıcı kroki tablosunu ve renk tablosunu onaylar.
