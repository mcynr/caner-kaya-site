/**
 * Upstash Redis'e REST üzerinden bağlanan küçük istemci (ek paket gerekmez).
 *
 * Vercel'de proje → Storage → "Upstash for Redis" bağlanınca adres ve anahtar
 * ortam değişkenleri otomatik eklenir. İki isimlendirmeyi de tanır:
 * KV_REST_API_URL / KV_REST_API_TOKEN veya UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN;
 * başka bir önek seçildiyse <ÖNEK>_REST_API_URL / <ÖNEK>_REST_API_TOKEN çifti de bulunur.
 */

type Command = (string | number)[];

function config() {
  const env = process.env;
  let url = env.KV_REST_API_URL ?? env.UPSTASH_REDIS_REST_URL;
  let token = env.KV_REST_API_TOKEN ?? env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    // Vercel'de bağlarken farklı bir önek seçildiyse (ör. STORAGE_REST_API_URL) onu bul
    const key = Object.keys(env).find((k) => k.endsWith("_REST_API_URL") && env[k.replace(/_URL$/, "_TOKEN")]);
    if (key) {
      url = env[key];
      token = env[key.replace(/_URL$/, "_TOKEN")];
    }
  }
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

export function redisEnabled(): boolean {
  return config() !== null;
}

/** Komutları tek istekte sırayla çalıştırır, her komutun sonucunu döner. */
export async function pipeline(commands: Command[]): Promise<unknown[]> {
  const cfg = config();
  if (!cfg) throw new Error("Redis ayarlı değil");
  const res = await fetch(`${cfg.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis hatası: ${res.status}`);
  const data = (await res.json()) as { result?: unknown; error?: string }[];
  return data.map((d) => {
    if (d.error) throw new Error(`Redis hatası: ${d.error}`);
    return d.result;
  });
}
