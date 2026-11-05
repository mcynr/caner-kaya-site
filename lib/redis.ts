/**
 * Upstash Redis'e REST üzerinden bağlanan küçük istemci (ek paket gerekmez).
 *
 * Vercel'de proje → Storage → "Upstash for Redis" bağlanınca adres ve anahtar
 * ortam değişkenleri otomatik eklenir. İki isimlendirmeyi de tanır:
 * KV_REST_API_URL / KV_REST_API_TOKEN veya UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN.
 */

type Command = (string | number)[];

function config() {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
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
