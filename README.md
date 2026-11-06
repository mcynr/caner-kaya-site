# Caner Kaya Aviation Portfolio

Next.js 14 App Router, Tailwind CSS, Framer Motion ve React Three Fiber ile hazırlanmış kişisel portfolyo.

## Kurulum

```bash
npm install
npm run dev
```

Ardından tarayıcıda `http://localhost:3000` adresini açın.

## Üretim

```bash
npm run build
npm start
```

## 3D model

`public/models/model.glb` sitede `PlaneScene.tsx` tarafından yüklenir. Modelin dokuları `scripts/compress-model.ps1` ile küçültülüp JPEG'e çevrilmiştir; geometri değişmez ve istemcide ek decoder gerekmez.

Yeniden sıkıştırmak için önce orijinali yedekleyin, sonra scriptleri çalıştırın:

```powershell
New-Item -ItemType Directory -Force .model-backup | Out-Null
Copy-Item public\models\model.glb .model-backup\model-original.glb
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\compress-model.ps1 -InputPath .model-backup\model-original.glb -OutputPath public\models\model.glb
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\verify-glb.ps1 public\models\model.glb
```

`verify-glb.ps1` yapı doğrulaması yapar ve sorun yoksa `OK` yazar. `.model-backup/` klasörü git ve Vercel dışında tutulur.

Parametreler: `-MaxSize` (en uzun kenar, varsayılan 1024) ve `-JpegQuality` (varsayılan 85; normal haritalar için en az 92 kullanılır).

## Uzantı dosyaları

Gerçek ZIP/CRX dosyalarını `public/downloads` klasörüne, mevcut bağlantılardaki dosya adlarıyla koyun.

## Yayınlama

Projeyi GitHub'a yükleyip Vercel'e bağlayabilir veya Vercel CLI ile yayınlayabilirsiniz. Yayınlama sonrası gerçek web bağlantısı oluşur.

Vercel'de `NEXT_PUBLIC_SITE_URL` ortam değişkenini sitenin gerçek adresiyle tanımlayın (ör. `https://canerkaya.example`). Bu değer; canonical bağlantılar, Open Graph görselleri, site haritası ve robots.txt içindeki mutlak adreslerde kullanılır. Tanımlanmazsa `http://localhost:3000` varsayılır.

## Q Man Hair Club (`/qman`)

Ordu'daki erkek kuaförü için randevulu tanıtım sitesi. İşletme bilgileri, hizmetler, süreler, fiyatlar ve çalışma saatleri tek dosyada: `lib/qman.ts`. Fotoğraflar `public/qman/` altında (her biri 1200 px ve 640 px `-sm` sürümüyle).

- `/qman`: site (hizmetler, online randevu, Google yorumları, Instagram, harita). Google için `HairSalon` yapısal verisi ve site haritası kaydı vardır.
- `/qman/randevu?id=…&token=…`: müşterinin kendi randevusunu görüp iptal ettiği sayfa (bağlantı randevu sonrası verilir).
- `/qman/yonetim`: işletmenin günlük randevu listesi; şifreyle girilir, randevu iptal edilebilir.

Vercel ortam değişkenleri:

| Değişken | Açıklama |
|---|---|
| Upstash Redis (`KV_REST_API_URL` / `KV_REST_API_TOKEN`) | Randevular burada tutulur (Blok Ustası ile aynı bağlantı). Yoksa form randevu talebini WhatsApp'tan gönderir. |
| `QMAN_YONETIM_SIFRE` | `/qman/yonetim` paneli şifresi. |
| `QMAN_KOLTUK` | Aynı saate alınabilecek randevu sayısı (koltuk/berber sayısı), varsayılan `4`. |
| `NEXT_PUBLIC_QMAN_URL` | Siteye ayrı adres bağlanınca (ör. `https://qmanhairclub.vercel.app` ya da `https://qmanhairclub.com`) o adresin kökü. `middleware.ts` bu adreste kuaför sitesini `/qman` eki olmadan açar (`/`, `/randevu`, `/yonetim`), portfolyo sayfalarını ana sayfaya yönlendirir ve kendi `robots.txt` / `sitemap.xml` dosyalarını verir. Adres Vercel → Settings → Domains'ten projeye eklenmelidir. |
