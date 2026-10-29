# Spec 09 — 3D model (GLB) doku sıkıştırma

## Sorun
`public/models/model.glb` 45,5 MB. İçinde 1 mesh (188.045 vertex, ~9 MB geometri) ve 3 PNG doku var (toplam 36,4 MB):
- `..._BaseColor` PNG 20,16 MB
- `..._Normal` PNG 12,90 MB
- `..._Metallic-..._Roughness` PNG 3,34 MB
Uçak sitede ~440px yükseklikte gösteriliyor; dokular gereğinden çok büyük.

## Kısıt
İnternetten paket/araç İNDİRME (npm install, npx, pip yok). Yalnızca Windows'ta hazır olanları kullan: Windows PowerShell 5.1 + .NET `System.Drawing`. Sitenin kaynak koduna (`components/`, `app/`) dokunma; `PlaneScene.tsx` aynı `/models/model.glb` dosyasını yüklemeye devam edecek, ek decoder gerekmeyecek (Draco/Meshopt/KTX2 KULLANMA — çünkü bunlar istemcide decoder gerektirir).

## Yapılacak
`scripts/compress-model.ps1` (yeni) — parametreler: `-InputPath`, `-OutputPath`, `-MaxSize` (varsayılan 1024), `-JpegQuality` (varsayılan 85).
1. GLB'yi oku: 12 byte header (`magic 0x46546C67`, `version 2`, `length`), ardından JSON chunk (`0x4E4F534A`) ve BIN chunk (`0x004E4942`). Header/chunk tipleri yanlışsa anlaşılır hata verip çık.
2. JSON'u `ConvertFrom-Json` ile oku. Her `images[i]` (bufferView'lı) için:
   - Görseli `System.Drawing.Image.FromStream` ile aç; en uzun kenar `MaxSize`'dan büyükse en-boy oranını koruyarak küçült (`HighQualityBicubic`, `InterpolationMode`, `PixelOffsetMode.HighQuality`, `SmoothingMode.HighQuality`). Küçültmede kenar taşmalarını önlemek için `ImageAttributes.SetWrapMode(TileFlipXY)` kullan.
   - Alfa kanalı gerçekten kullanılmıyorsa (tüm pikseller opak — hızlıca `LockBits` ile kontrol et) JPEG olarak `JpegQuality` ile kaydet ve `mimeType`'ı `image/jpeg` yap; alfa varsa PNG olarak bırak (yine küçültülmüş).
   - **Normal haritası** (adında `Normal` geçen): JPEG kalitesi en az 92 olsun (normal haritalarda bantlanma olmasın).
3. Yeni BIN chunk'ı yeniden kur: tüm bufferView'ları sırayla kopyala, görsellerin bufferView'larını yeni baytlarla değiştir; her bufferView `byteOffset`'i 4'ün katına hizalı olsun (araya sıfır dolgusu), `byteLength` güncellensin. Görsel olmayan bufferView'ların içeriği **birebir** aynı kalmalı (accessor `byteOffset`/`byteStride` değişmez). `buffers[0].byteLength` güncellensin.
4. JSON'u yeniden yaz: `ConvertTo-Json -Depth 100 -Compress`. Dikkat: PowerShell 5.1 `ConvertTo-Json` tek elemanlı dizileri bozabilir ve sayıları değiştirebilir — bunu önlemek için JSON'u nesneye çevirip geri yazmak yerine, yalnızca `bufferViews`, `buffers` ve `images` bölümlerini güncelleyip sonucu doğrula; ya da güvenli bir yol seç (ör. `System.Web.Script.Serialization.JavaScriptSerializer` ile `MaxJsonLength` artırılmış). Hangi yolu seçersen seç: çıktı JSON'daki `accessors`, `meshes`, `nodes`, `materials`, `textures`, `samplers`, `scenes` bölümleri girdidekiyle **anlamsal olarak aynı** olmalı (script sonunda bunu karşılaştırıp doğrulasın, farklıysa hata versin).
5. JSON chunk'ı UTF-8 (BOM'suz) yaz, boşlukla (`0x20`) 4'e hizala; BIN chunk'ı sıfırla 4'e hizala; header `length`'i doğru yaz.
6. Sonunda özet yazdır: her görsel için eski/yeni boyut ve çözünürlük, toplam eski/yeni dosya boyutu.

`scripts/verify-glb.ps1` (yeni): bir GLB'yi okuyup yapı doğrulaması yapar — header length = dosya boyutu, chunk hizaları, her bufferView'ın buffer sınırları içinde olması, her accessor'ın bufferView içine sığması, her görselin bufferView baytlarının geçerli PNG/JPEG imzasıyla başlaması (`89 50 4E 47` / `FF D8 FF`). Sorun yoksa `OK` yazar, yoksa hata kodu 1.

## Çalıştırma
1. Orijinali yedekle: `public/models/model.glb` → `.model-backup/model-original.glb`. `.model-backup/` klasörünü `.gitignore` ve `.vercelignore`'a ekle.
2. `scripts/compress-model.ps1 -InputPath .model-backup/model-original.glb -OutputPath public/models/model.glb` çalıştır.
3. `scripts/verify-glb.ps1 public/models/model.glb` → `OK` olmalı.
4. README.md'ye kısa bir "3D model" bölümü ekle (scriptin nasıl çalıştırılacağı).

## Kapsam dışı
Geometriyi değiştirme. Site koduna dokunma. `ask-deepseek.ps1`'e dokunma. Mobil menü yapma.

## Kabul kriterleri
- Yeni `model.glb` < 12 MB.
- `verify-glb.ps1` → OK.
- `npm run build` hatasız.
