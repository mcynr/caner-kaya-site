// Next.js 14'ün paketlediği @vercel/og 0.6.3, Windows'ta boşluk içeren proje
// yollarında `fileURLToPath(join(import.meta.url, ...))` çağrısıyla "Invalid URL"
// hatası veriyor. Yeni sürümlerdeki gibi `new URL(..., import.meta.url)` kullanmak
// için derlenmiş dosyayı yerinde düzeltiyoruz. Betik tekrar çalıştırılabilir.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const target = join(
  process.cwd(),
  "node_modules",
  "next",
  "dist",
  "compiled",
  "@vercel",
  "og",
  "index.node.js",
);

if (!existsSync(target)) {
  process.exit(0);
}

const assets = [
  "noto-sans-v27-latin-regular.ttf",
  "yoga.wasm",
  "resvg.wasm",
];
const original = readFileSync(target, "utf8");
let source = original;

for (const asset of assets) {
  const escaped = asset.replace(/\./g, "\\.");
  const pattern = new RegExp(
    `fileURLToPath\\((?:join\\(import\\.meta\\.url, "[^"]*${escaped}"\\)|new URL\\("[^"]*${escaped}", import\\.meta\\.url\\))\\)`,
    "g",
  );

  source = source.replace(
    pattern,
    `fileURLToPath(new URL("./${asset}", import.meta.url))`,
  );
}

if (source !== original) {
  writeFileSync(target, source);
}
