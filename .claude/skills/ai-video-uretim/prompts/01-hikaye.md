# Adım 1: Fikirden hikâyeye

## Girdi (kullanıcıdan al)

- Yapmak istediği film: tek cümle ya da ilk taslak hikâye
- Film süresi (saniye)
- Müzik: şarkının adı, süresi, BPM (müzik yoksa atla)
- Referans film (yoksa atla)

## Talimat

Önce fikri tam bir hikâyeye dönüştür. Belirsiz bir yer varsa kullanıcıya sor, birlikte konuşun. Kullanıcı onaylamadan çekim çekim hikâyeye geçme.

Hikâye yapısında **bölümlü (epizodik) yapıyı** tercih et. En güvenlisi bu, çünkü çekimler arasında devamlılık gerekmiyor. Kesintisiz anlatı en kolay devamlılık hatası verendir. Kullanıcı istemedikçe kullanma.

Hikâye onaylanınca çekim çekim hikâyeye genişlet. Şu şartları sağlamalı:

1. **Gerçek hayat mantığına uysun.** Her dönüm noktasını gerçek hayata göre sorgula: Bu neden oluyor? Bu nesne nereden geldi? Kişinin eli oraya yetişir mi? Gerçekte böyle olur mu? (Film bilerek gerçeküstüyse bu madde esner.)
2. **Ne anlatmak istediği tek cümleyle söylenebilsin.** Önce o cümleyi yaz. Yazamıyorsan hikâye düz kalmıştır, düzelt.
3. **Açılış hemen yakalasın.** İzleyici birkaç saniyede kaydırıp geçebilir. En çarpıcı görüntüyü başa koy, hangi saniyede ne göründüğünü yaz.
4. **Çevredekilerin tepkileri gerçek insan gibi olsun.** Her espriyi veya dönüm noktasını 3 parçada yaz: **sorun → kahraman nasıl çözüyor → çevredekiler nasıl tepki veriyor.** Tepkiler sırayla gelsin. Birkaç kişinin aynı saniyede el kaldırması hemen "AI yapmış" dedirtir. Detaylar da gerçekçi olsun, örneğin şaşıran insan geriye doğru çekilir.
5. **AI'ın çekebileceği sahneler olsun.** Şu zayıf noktalardan kaçın:
   - kişilerin birbirinin önünden geçmesi
   - elde küçük nesne tutmak
   - yazı
   - ayna ve yansıma
   - sağ-sol asimetrik özellikler
   - tek çekim içinde ışık değişimi
   - bir kişinin art arda üç hareket yapması
   - yüzün görünmediği üstten çekim
   - fazla figüran

   Bunlar tekrar tekrar üretmeyi gerektirir. Hikâyeyi yazarken baştan kaçın.

Müzik varsa: dönüm noktalarını nakarata, önemli hareketleri güçlü vuruşlara denk getir.

## Çıktı

- `01-hikaye/hikaye.md`: onaylı hikâye ve tek cümlelik anlam
- `01-hikaye/cekim-cekim.md`: çekim çekim hikâye

## Kapı

Kullanıcı onayladıktan sonra **yeni bir subagent** aç ve ona [02-hikaye-kontrol.md](02-hikaye-kontrol.md) talimatını ver. Subagent'a **yalnızca `cekim-cekim.md` dosyasını** ver. Başka dosya, sohbet özeti veya senin yorumların gitmesin. "GEÇMEDİ" çıkarsa düzelt, kullanıcıya göster, tekrar kontrol ettir.
