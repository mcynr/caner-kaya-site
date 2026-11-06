# Adım 5: Video promptu (7 bölümlü şablon)

Üretilen görüntüde sorun çıktığında suç çoğu zaman modelde değil promptta. Sorun çıkınca **önce promptu sorgula**, sonra modeli. Her saniyede ne olduğunu yaz.

Promptu yazarken [../reference/hata-tablosu.md](../reference/hata-tablosu.md) dosyasını satır satır kontrol et.

> **Dil:** Planlamayı Türkçe şablonla yap, ama **modele gönderilecek son promptu İngilizce yaz** (Seedance Çince de anlıyor). Türkçe promptlar video modellerinde daha az güvenilir. İngilizce şablon aşağıda.

## Türkçe şablon (planlama ve kullanıcıya gösterme)

```
【Stil】[tek cümle; ör: temiz modern 2D elle çizilmiş animasyon, düz renk alanları, net çizgiler, gren ve doku yok]. Klibin tamamında stil, renkler ve karakter tasarımı ilk ve son kareyle birebir aynı.
【Kamera】Toplam [X] saniye, [çekim ölçeği], [kamera açısı], [kamera hareketi; hareket yoksa: "zoom yok, kaydırma yok, çevirme yok, kesme yok"].
【Kompozisyon ve renk】[kişiler ve nesneler kadrajın neresinde, duvar ve ışık ne renk; ilk kareyle uyuşmalı]
【Karakterler】[her kişinin görünüşü, kıyafeti, sabit aksesuarları; kesin ifadelerle]
【Saniye saniye】
0–0,2 sn: görüntü tamamen durağan, ilk kareyle birebir aynı.
[her aralık için: kim ne yapıyor, ifadesi nasıl değişiyor, elleri nerede, neye dokunmuyor, kadrajın hangi tarafına gidiyor]
Son 0,3 sn: herkes tamamen duruyor, görüntü son kareyle birebir aynı.
【Ses】Yalnızca [kaynağı görüntüde görünen sesler]. Karakterler konuşmuyor.
【Kısıtlar】Kadrajda baştan sona yalnızca ilk karedeki kişiler ve nesneler var; yüzler ve vücutlar hiç değişmiyor; tek plan. Görüntü temiz: yazı, altyazı, filigran yok.
```

## İngilizce şablon (modele gönderilecek)

```
[STYLE] [one sentence; e.g. clean modern 2D hand-drawn animation, flat color fills, crisp lines, no grain, no texture]. Style, colors and character design stay exactly identical to the first and last frames for the whole clip.
[CAMERA] [X] seconds total, [shot size], [camera angle], [camera movement; if static: "no zoom, no pan, no tilt, no cuts"].
[COMPOSITION & COLOR] [where people and objects sit in frame, wall and light colors; must match the first frame]
[CHARACTERS] [each person's look, clothing, fixed accessories; stated precisely]
[TIMELINE]
0–0.2 s: completely still, identical to the first frame.
[each segment: who does what, how the expression changes, where the hands are, what they do not touch, which side of the frame they move toward]
Final 0.3 s: everyone completely still, identical to the last frame.
[SOUND] Only [sounds whose source is visible]. Characters do not speak.
[CONSTRAINTS] Only the people and objects from the first frame appear, throughout; faces and bodies never change; single continuous shot. Clean image: no text, no subtitles, no watermark.
```

## Çıktı

`05-promptlar/c<NN>.md`: Türkçe plan + İngilizce son prompt + seçilen model + süre + tahmini maliyet

## Kapı

Yeni bir subagent aç ve [07-gonderim-oncesi-kontrol.md](07-gonderim-oncesi-kontrol.md) talimatını ver. "GEÇTİ" gelince kullanıcıya tahmini maliyeti söyle ve onay al. Onay gelmeden gönderme.
