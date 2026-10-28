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

## Uzantı dosyaları

Gerçek ZIP/CRX dosyalarını `public/downloads` klasörüne, mevcut bağlantılardaki dosya adlarıyla koyun.

## Yayınlama

Projeyi GitHub'a yükleyip Vercel'e bağlayabilir veya Vercel CLI ile yayınlayabilirsiniz. Yayınlama sonrası gerçek web bağlantısı oluşur.

Vercel'de `NEXT_PUBLIC_SITE_URL` ortam değişkenini sitenin gerçek adresiyle tanımlayın (ör. `https://canerkaya.example`). Bu değer; canonical bağlantılar, Open Graph görselleri, site haritası ve robots.txt içindeki mutlak adreslerde kullanılır. Tanımlanmazsa `http://localhost:3000` varsayılır.
