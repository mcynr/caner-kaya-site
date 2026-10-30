/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Sunucu tarafı görsel iyileştirme kapalı; görseller olduğu gibi servis edilir.
  images: { unoptimized: true },
  // "Powered by Next.js" başlığını gizle.
  poweredByHeader: false,
  // Yörünge oyunu public/oyun altında tek dosyalık bir sayfa; /oyun adresinden açılır.
  async rewrites() {
    return [{ source: "/oyun", destination: "/oyun/index.html" }];
  },
};

export default nextConfig;
