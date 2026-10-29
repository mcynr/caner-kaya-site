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
