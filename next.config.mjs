/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Statik site: "npm run build" sonucu yalnızca HTML/CSS/JS dosyaları (out/ klasörü) üretir.
  // Yayında Node.js sunucusu çalışmaz; Next.js sunucu açıklarının çoğu bu yüzden geçersiz olur.
  output: "export",
  // Sunucu tarafı görsel işleme (Image Optimization) kapalı
  images: { unoptimized: true },
  // "Powered by Next.js" başlığını gizle
  poweredByHeader: false,
};

export default nextConfig;
