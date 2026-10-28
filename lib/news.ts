import { XMLParser } from "fast-xml-parser";
import type { NewsCategory, NewsItem } from "./news-types";

export { NEWS_CATEGORIES } from "./news-types";
export type { NewsCategory, NewsItem } from "./news-types";

/**
 * Kısa veya başka kelimelerin içinde kolayca geçebilen anahtar kelimeler.
 * Bunlar yalnızca kelime başında eşleşir; böylece ek alan biçimler
 * ("yolcular", "thy'den") yakalanırken "nihai"/"tiyatro" elenir.
 */
const WORD_START_KEYWORDS: ReadonlySet<string> = new Set([
  "iha",
  "atr",
  "kaan",
  "thy",
  "pist",
  "mro",
  "motor",
  "bakım",
  "yolcu",
  "kabin",
  "sefer",
]);

/** Kategoriler öncelik sırasıyla; ilk eşleşen kural kazanır. */
const CATEGORY_RULES: ReadonlyArray<{
  category: NewsCategory;
  keywords: readonly string[];
}> = [
  {
    category: "Savunma & Uzay",
    keywords: [
      "savunma",
      "f-35",
      "f-16",
      "kaan",
      "hürjet",
      "baykar",
      "tusaş",
      "aselsan",
      "siha",
      "iha",
      "uzay",
      "uydu",
      "roket",
      "hava kuvvetleri",
      "savaş uçağı",
      "türk yıldızları",
    ],
  },
  {
    category: "Havalimanları",
    keywords: ["havalimanı", "havaalanı", "terminal", "dhmi", "pist", "apron"],
  },
  {
    category: "Havayolları",
    keywords: [
      "thy",
      "türk hava yolları",
      "pegasus",
      "ajet",
      "sunexpress",
      "corendon",
      "havayolu",
      "uçuş",
      "bilet",
      "sefer",
      "kabin",
      "yolcu",
    ],
  },
  {
    category: "Sektör",
    keywords: [
      "airbus",
      "boeing",
      "embraer",
      "atr",
      "teslimat",
      "sipariş",
      "bakım",
      "mro",
      "motor",
      "iata",
      "icao",
    ],
  },
];

/** Anahtar kelime başlıkta geçiyor mu? Kısa kelimelerde yalnızca başlangıç sınırı aranır. */
function matchesKeyword(haystack: string, keyword: string): boolean {
  if (!WORD_START_KEYWORDS.has(keyword)) return haystack.includes(keyword);
  return new RegExp(`(^|[^\\p{L}\\p{N}])${keyword}`, "u").test(haystack);
}

/** Başlığa öncelik sırasına göre kategori atar. Saf fonksiyondur. */
export function categorize(title: string): NewsCategory {
  const normalized = (title ?? "").toLocaleLowerCase("tr");
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((keyword) => matchesKeyword(normalized, keyword))) {
      return rule.category;
    }
  }
  return "Genel";
}

const GOOGLE_NEWS_URL =
  "https://news.google.com/rss/search?q=havac%C4%B1l%C4%B1k+OR+havayolu+OR+havaliman%C4%B1+OR+%22u%C3%A7u%C5%9F%22+OR+THY+OR+Pegasus+OR+AJet+OR+SunExpress+OR+Airbus+OR+Boeing&hl=tr&gl=TR&ceid=TR:tr";
const AIRLINE_HABER_URL = "https://www.airlinehaber.com/feed/";

const FEEDS: ReadonlyArray<{ url: string; source: string }> = [
  { url: GOOGLE_NEWS_URL, source: "Google Haberler" },
  { url: AIRLINE_HABER_URL, source: "AirlineHaber" },
];

const USER_AGENT = "Mozilla/5.0 (compatible; CanerKayaHaberBot/1.0)";

/** Makine çevirisi içerik üreten, listelenmesini istemediğimiz kaynaklar. */
const BLOCKED_SOURCES: readonly string[] = ["Vietnam.vn"];

/** Havacılıkla ilgisiz haberleri yakalayan başlık kelimeleri. */
const IRRELEVANT_KEYWORDS: readonly string[] = [
  "torpido",
  "füze",
  "tank",
  "tüfek",
  "silah",
  "konaklama",
  "otel",
];

// XML parser'ın çözemediği az sayıdaki adlandırılmış entity
const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: true,
  processEntities: true,
  htmlEntities: true,
});

/** Sayısal (&#39;, &#x27;) ve yaygın adlandırılmış HTML entity'lerini çözer. */
function decodeEntities(value: string): string {
  return value.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]+);/g, (match, body: string) => {
    if (body.startsWith("#")) {
      const isHex = body[1] === "x" || body[1] === "X";
      const code = Number.parseInt(body.slice(isHex ? 2 : 1), isHex ? 16 : 10);
      if (!Number.isFinite(code) || code <= 0 || code > 0x10ffff) return match;
      try {
        return String.fromCodePoint(code);
      } catch {
        return match;
      }
    }
    const named = NAMED_ENTITIES[body] ?? NAMED_ENTITIES[body.toLowerCase()];
    return named ?? match;
  });
}

/** HTML etiketlerini ve entity'leri temizler, boşlukları sadeleştirir. */
function cleanText(value: unknown): string {
  const raw = textOf(value);
  if (!raw) return "";
  return decodeEntities(decodeEntities(raw.replace(/<[^>]*>/g, " ")))
    .replace(/\s+/g, " ")
    .trim();
}

/** fast-xml-parser düğümlerinden düz metin çıkarır (metin, sayı, #text veya dizi). */
function textOf(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return textOf(value[0]);
  if (typeof value === "object") {
    const node = value as Record<string, unknown>;
    const text = node["#text"];
    if (typeof text === "string" || typeof text === "number") return String(text);
  }
  return "";
}

/** Yalnızca http/https bağlantılarını kabul eder. */
function normalizeLink(value: unknown): string {
  const raw = decodeEntities(textOf(value)).trim();
  if (!raw) return "";
  try {
    const url = new URL(raw);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : "";
  } catch {
    return "";
  }
}

/** Geçerli tarihi ISO 8601'e çevirir; eksik/geçersizse "" döner. */
function normalizeDate(value: string): string {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString();
}

/** Tekrarları yakalamak için başlığı küçük harfe indirip noktalama/boşluğu atar. */
function normalizeTitle(title: string): string {
  return title.toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}]+/gu, "");
}

/**
 * RSS 2.0 XML'ini NewsItem listesine çevirir. Saf fonksiyondur, ağ erişimi yoktur.
 * Bozuk XML'de hata fırlatmaz, boş dizi döner.
 */
export function parseFeed(xml: string, fallbackSource: string): NewsItem[] {
  if (typeof xml !== "string" || !xml.trim()) return [];

  let parsed: unknown;
  try {
    parsed = parser.parse(xml);
  } catch {
    return [];
  }

  try {
    const root = parsed as Record<string, any> | null;
    const channel = root?.rss?.channel ?? root?.channel;
    if (!channel || typeof channel !== "object") return [];

    const rawItems = (channel as Record<string, unknown>).item;
    const items = Array.isArray(rawItems) ? rawItems : rawItems ? [rawItems] : [];
    const result: NewsItem[] = [];

    for (const raw of items) {
      if (!raw || typeof raw !== "object") continue;
      const item = raw as Record<string, unknown>;

      let title = cleanText(item.title);
      if (!title) continue;

      let source = cleanText(item.source);

      // Google Haberler başlıkları "Haber başlığı - Kaynak Adı" biçimindedir.
      const separator = title.lastIndexOf(" - ");
      if (separator > 0) {
        const head = title.slice(0, separator).trim();
        const tail = title.slice(separator + 3).trim();
        if (head && tail) {
          if (!source) {
            source = cleanText(tail);
            title = head;
          } else if (normalizeTitle(tail) === normalizeTitle(source)) {
            title = head;
          }
        }
      }

      if (!source) source = cleanText(fallbackSource);
      source = normalizeSource(source);

      const link = normalizeLink(item.link) || normalizeLink(item.guid);
      if (!link) continue;

      result.push({
        title,
        link,
        source,
        date: normalizeDate(textOf(item.pubDate)),
        category: categorize(title),
      });
    }

    return result;
  } catch {
    return [];
  }
}

/** Kaynak adı URL ise hostname'i (www. olmadan) döndürür. */
function normalizeSource(value: string): string {
  const raw = value.trim();
  if (!/^https?:\/\//i.test(raw)) return raw;
  try {
    return new URL(raw).hostname.replace(/^www\./i, "");
  } catch {
    return raw;
  }
}

/** Makine çevirisi kaynakları listeleme dışında bırakır. */
function isBlockedSource(source: string): boolean {
  const normalized = source.toLocaleLowerCase("tr").trim();
  return BLOCKED_SOURCES.some((blocked) => normalized === blocked.toLocaleLowerCase("tr"));
}

/** Başlığında havacılık dışı anahtar kelime geçmeyen haberleri kabul eder. */
export function isRelevant(item: NewsItem): boolean {
  const title = (item.title ?? "").toLocaleLowerCase("tr");
  return !IRRELEVANT_KEYWORDS.some((keyword) => title.includes(keyword));
}

/** Tarihe göre azalan sıralama; tarihi olmayanlar en sona düşer. */
function timestamp(date: string): number {
  if (!date) return 0;
  const parsed = Date.parse(date);
  return Number.isNaN(parsed) ? 0 : parsed;
}

/**
 * Haber listelerini birleştirir, başlığa göre tekrarları kaldırır,
 * tarihe göre yeniden eskiye sıralar ve limit kadar döndürür.
 */
export function mergeNews(lists: NewsItem[][], limit = 60): NewsItem[] {
  const byTitle = new Map<string, NewsItem>();

  for (const item of lists.flat()) {
    if (!item || typeof item.title !== "string" || !item.title.trim()) continue;
    const key = normalizeTitle(item.title);
    if (!key) continue;

    const existing = byTitle.get(key);
    if (!existing || timestamp(item.date) > timestamp(existing.date)) {
      byTitle.set(key, item);
    }
  }

  const sorted = Array.from(byTitle.values()).sort((a, b) => {
    const aTime = timestamp(a.date);
    const bTime = timestamp(b.date);
    if (aTime === bTime) return 0;
    if (aTime === 0) return 1;
    if (bTime === 0) return -1;
    return bTime - aTime;
  });

  const safeLimit = Number.isFinite(limit) ? Math.max(0, Math.trunc(limit)) : 60;
  return sorted.slice(0, safeLimit);
}

/** İki RSS kaynağını paralel çeker; bir kaynak hata verirse diğerleriyle devam eder. */
export async function getNews(limit?: number): Promise<NewsItem[]> {
  const results = await Promise.allSettled(
    FEEDS.map(async (feed) => {
      const response = await fetch(feed.url, {
        next: { revalidate: 1800 },
        signal: AbortSignal.timeout(10_000),
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
        },
      });

      if (!response.ok) {
        throw new Error(`Haber kaynağı yanıt vermedi (${feed.url}): ${response.status}`);
      }

      const xml = await response.text();
      return parseFeed(xml, feed.source);
    }),
  );

  const lists: NewsItem[][] = [];
  for (const result of results) {
    if (result.status === "fulfilled") {
      lists.push(
        result.value.filter((item) => isRelevant(item) && !isBlockedSource(item.source)),
      );
    }
  }

  return mergeNews(lists, limit);
}
