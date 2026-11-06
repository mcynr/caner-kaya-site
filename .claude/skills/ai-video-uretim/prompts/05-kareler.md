# Adım 4: Her çekimin ilk ve son karesi

İlk kare çekimin ilk görüntüsü, son kare de son görüntüsü. **Tekrar tekrar üretme ihtiyacını azaltan en önemli adım bu.** Video yalnızca metinden üretilirse model kolayca mantık hatası yapar. Yağmur, şapka, dövme gibi şeyler yalnızca metinde yazarsa çekim ilerledikçe kaybolur. Bu küçük şeyler hem ilk hem son karede çizilmeli.

## Çizim sırası

1. **Hemen çizme.** Önce her çekim için yaz: ilk karede ne var, son karede ne var, arada ne oluyor. Bu planı bir kontrol subagent'ına okut (yalnızca planı ve storyboard'u ver). Geçerse çiz. Bu, Codex kotasından çok tasarruf ettirir.
2. **Önce içeriği en kalabalık kareyi çiz.** Bu genelde son karedir. İlk kareyi son kareyi düzenleyerek elde et. Böylece iki karede kamera konumu ve kompozisyon aynı kalır.
3. **Aynı mekân ve aynı kamera konumundaki çekimlerde** önceki görseli düzenle, sıfırdan çizme. Codex görselin bir kısmını düzenleyebiliyor.
4. **Çekim yavaş yaklaşma (push-in) ise** son kare, ilk karenin bir bölümünü kırpıp büyüterek elde edilebilir. İlk ve son kare aynı kompozisyonda olursa kamera hareket etmemiş sayılır ve videoda yaklaşma etkisi çıkmaz.
5. **Codex'in görselleri her zaman tam 16:9 olmayabilir.** Seedance'e göndermeden önce kontrol et, gerekiyorsa kırp. İlk ve son kare **aynı boyutta** olmalı. `scripts/kare_kontrol.py` bunu otomatik kontrol eder.

## Kontrol listesi

Kareler çizilince her çekim için aşağıdakini uygula. Her görseli büyüterek incele. Sorun varsa hangi görselde, neresinin yanlış olduğunu kullanıcıya söyle ve **onayı gelince** düzelt.

Malzeme: [ilk kare], [son kare], [karakter sayfası], [bu çekimin storyboard satırı]

Önce scripti çalıştır (boyut, oran, üst üste bindirme, siyah-beyaz ve telefon boyutu görselleri üretir):

```bash
python3 <skill-klasörü>/scripts/kare_kontrol.py 04-kareler/c01-ilk.png 04-kareler/c01-son.png
```

Sonra madde madde kontrol et:

1. **Harekette kullanılacak nesne ilk karede olmalı.** Sonra bardak alınacaksa bardak ilk karede görünmeli, yoksa birden ortaya çıkar.
2. **Başkalarının tepkisi önceden yerleştirilmeli.** Bir video tek bir çekimdir, ortada başka birine kesme yapılamaz. Bu yüzden ilk karede ayarla: biri önde bir şey yapıyor, diğeri arkada ve yüzü kameraya dönük.
3. **Çok kişi varsa aynı pozda olmasınlar.** Yoksa model hepsini aynı anda hareket ettirir.
4. **Harekete yer bırak.** Bir şeyin düşeceği veya süzüleceği yer önceden boş olsun. Kişinin başının üstünde de biraz boşluk kalsın.
5. **Rüzgâr yönü tutarlı olsun.** Atkı sola uçarken çarşaf sağa uçmasın.
6. **Telefon boyutuna küçültüp bak.** Uzaktaki kişiler çok küçük ve seçilemiyorsa düzelt. (Script `*-telefon.png` üretir.)
7. **Büyütüp fazlalık ara.** Fazladan bir su ısıtıcısı ya da tuhaf ince bir çizgi gibi.
8. **İlk ve son kareyi üst üste koyup kayma ara.** Değişmemesi gereken yerler iki görselde aynı olmalı. Duvar rengi farklıysa videoda duvar yavaş yavaş renk değiştirir. Bardak biraz büyükse videoda bardak yavaş yavaş büyür. (Script `*-fark.png` üretir; parlak alanlar farklılık demek.)

## Görseli düzeltirken

- **Codex küçük bir alanı düzeltse bile tüm görseli yeniden işler.** Küçük bir düzeltmede, düzeltilen parçayı orijinal görselin üstüne geri yapıştır (Pillow ile).
- **Codex kotası biterse yenilenmesini bekle.** Kota satın alma, aynı anda çok fazla görsel çizdirme.

## Çıktı

`04-kareler/c<NN>-ilk.png`, `04-kareler/c<NN>-son.png` (düzeltmeler: `-v2`, `-v3`...)
