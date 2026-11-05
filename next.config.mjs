/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Sunucu tarafı görsel iyileştirme kapalı; görseller olduğu gibi servis edilir.
  images: { unoptimized: true },
  // "Powered by Next.js" başlığını gizle.
  poweredByHeader: false,
  // Yörünge oyunu public/oyun altında tek dosyalık bir sayfa; /oyun adresinden açılır.
  // Blok Ustası oyunu da aynı şekilde public/blok altında; /blok adresinden açılır.
  async rewrites() {
    return [
      { source: "/oyun", destination: "/oyun/index.html" },
      { source: "/blok", destination: "/blok/index.html" },
    ];
  },
  // Service worker /blok/ klasöründe durduğu hâlde /blok adresini de kapsayabilsin.
  async headers() {
    return [
      {
        source: "/blok/sw.js",
        headers: [
          { key: "Service-Worker-Allowed", value: "/blok" },
          { key: "Cache-Control", value: "no-cache" },
        ],
      },
    ];
  },
};

export default nextConfig;
