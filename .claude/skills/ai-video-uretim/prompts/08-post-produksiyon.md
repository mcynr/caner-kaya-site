# Adım 7: Birleştirme, geçiş, renk, büyütme

Video parça parça üretildiği için şimdi parçaları birleştirip geçişleri, rengi ve büyütmeyi ekle. **Hepsini kodla yap** (ffmpeg + Python). Örnek komutlar: [../reference/araclar.md](../reference/araclar.md).

## Talimat

1. **Geçişler:** [hangi çekimden hangisine; ekranı hangi nesne kapatarak ya da taşıyarak geçiliyor]. Hareket bulanıklığı için kareyi 8–16 alt kareye böl, yarım kare obtüratör (180°) kullan.
2. **Renk:** Hikâye bölümlerine göre düzelt. **Yalnızca doygunluk ve parlaklıkla oyna, tona (hue) dokunma.** Vurgu renklerini koru, ten rengi değişmesin. Gren, yumuşak ışık (glow) veya vinyet ekleme.
3. **Renk uzayı:** Seedance mp4'lerini **BT.601** olarak çöz. Ara dosyalarda kayıpsız format kullan. Teslim dosyasını **BT.709** olarak etiketle.
4. **Büyütme:** 720p'yi **lanczos** ile 1080p'ye büyüt, hafif keskinleştirme ekle. **Klibin tamamına kare enterpolasyonu uygulama.**
5. **Ölçüye göre kurgu:** Vuruşları **yalnızca orijinal şarkıdan** ölç, kesilmiş dosyadan ölçme.

Bitince **her kesme noktasının öncesinden ve sonrasından 3'er kare** çıkarıp kontrol et.

## Klip bazlı düzeltmeler (bkz. hata tablosu)

- Yaklaşma yazıldığı kadar belirgin çıkmadıysa kodla biraz daha yaklaş (crop + scale ile yavaş zoom).
- Seedance 2.5'te klibin sonunda ani bir sıçrama varsa sorunsuz son kareyi seç ve sonrasında o karede dondur.
- Seedance 2.5'te ilk kare aşırı keskinse o kareyi at.
- Seedance 2.0 mini'de klip ilerledikçe görüntü kararıp soğuyorsa her klibin rengini kendi ilk karesine göre geri getir.

## Çıktı

`07-post/` altında ara dosyalar ve `final.mp4`
