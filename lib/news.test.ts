import { describe, expect, it } from "vitest";
import { categorize, isRelevant, mergeNews, parseFeed, type NewsItem } from "./news";

function rss(items: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Test</title>${items}</channel></rss>`;
}

function item(fields: string): string {
  return `<item>${fields}</item>`;
}

describe("parseFeed", () => {
  it("Google tarzı başlıktan kaynak adını ayırır", () => {
    const xml = rss(
      item(
        `<title>THY yeni bir hat açtı - Anadolu Ajansı</title>` +
          `<link>https://example.com/haber/1</link>` +
          `<pubDate>Mon, 27 Oct 2025 10:00:00 GMT</pubDate>`,
      ),
    );

    const result = parseFeed(xml, "Google Haberler");

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      title: "THY yeni bir hat açtı",
      source: "Anadolu Ajansı",
      link: "https://example.com/haber/1",
      date: "2025-10-27T10:00:00.000Z",
    });
  });

  it("<source> etiketi varsa kaynak adını oradan alır ve başlık sonundaki eki temizler", () => {
    const xml = rss(
      item(
        `<title>Yeni uçuş rotası - Hürriyet</title>` +
          `<link>https://example.com/haber/2</link>` +
          `<source url="https://www.hurriyet.com.tr">Hürriyet</source>` +
          `<pubDate>Mon, 27 Oct 2025 11:00:00 GMT</pubDate>`,
      ),
    );

    const [news] = parseFeed(xml, "Yedek Kaynak");

    expect(news.title).toBe("Yeni uçuş rotası");
    expect(news.source).toBe("Hürriyet");
  });

  it("HTML etiketlerini ve entity'leri temizler, boşlukları sadeleştirir", () => {
    const xml = rss(
      item(
        `<title>  &lt;b&gt;THY&lt;/b&gt;  &amp;  &quot;yeni&quot;   uçuş &#8217;sı &amp;nbsp;  </title>` +
          `<link>https://example.com/haber/3</link>` +
          `<pubDate>Mon, 27 Oct 2025 12:00:00 GMT</pubDate>`,
      ),
    );

    const [news] = parseFeed(xml, "Google Haberler");

    expect(news.title).toBe('THY & "yeni" uçuş ’sı');
  });

  it("javascript: linkli haberi atlar", () => {
    const xml = rss(
      item(
        `<title>Kötü niyetli haber</title>` +
          `<link>javascript:alert(1)</link>` +
          `<pubDate>Mon, 27 Oct 2025 12:00:00 GMT</pubDate>`,
      ),
    );

    expect(parseFeed(xml, "Google Haberler")).toEqual([]);
  });

  it("tek item'lı feed'i doğru okur", () => {
    const xml = rss(
      item(
        `<title>Tek haber</title>` +
          `<link>https://example.com/tek</link>` +
          `<pubDate>Tue, 28 Oct 2025 08:30:00 GMT</pubDate>`,
      ),
    );

    const result = parseFeed(xml, "AirlineHaber");

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      title: "Tek haber",
      link: "https://example.com/tek",
      source: "AirlineHaber",
      date: "2025-10-28T08:30:00.000Z",
      category: "Genel",
    });
  });

  it("geçersiz veya eksik pubDate'te haberi atmaz, date alanını boş bırakır", () => {
    const xml = rss(
      item(`<title>Tarihsiz haber</title><link>https://example.com/tarihsiz</link>`),
    );

    const [news] = parseFeed(xml, "AirlineHaber");

    expect(news.title).toBe("Tarihsiz haber");
    expect(news.date).toBe("");
  });

  it("bozuk XML'de hata fırlatmaz ve boş dizi döner", () => {
    expect(parseFeed("<rss><channel><item><title>Bo", "Google Haberler")).toEqual([]);
  });

  it("URL olan kaynak adını hostname'e çevirir", () => {
    const xml = rss(
      item(
        `<title>Yeni hat açıldı</title>` +
          `<link>https://example.com/haber/4</link>` +
          `<source url="https://www.urfabaraj.com">https://www.urfabaraj.com/haber/1</source>`,
      ),
    );

    const [news] = parseFeed(xml, "Yedek Kaynak");

    expect(news.source).toBe("urfabaraj.com");
  });

  it("başlık kuyruğu URL ise kaynak adı olarak hostname'i kullanır", () => {
    const xml = rss(
      item(
        `<title>Yeni hat açıldı - https://www.urfabaraj.com</title>` +
          `<link>https://example.com/haber/5</link>`,
      ),
    );

    const [news] = parseFeed(xml, "Google Haberler");

    expect(news.title).toBe("Yeni hat açıldı");
    expect(news.source).toBe("urfabaraj.com");
  });

  it("&amp; ve &#39; entity'lerini doğru çözer", () => {
    const xml = rss(
      item(
        `<title>THY &amp; Pegasus&#39;un yeni rotası</title>` +
          `<link>https://example.com/haber/6</link>`,
      ),
    );

    const [news] = parseFeed(xml, "Google Haberler");

    expect(news.title).toBe("THY & Pegasus'un yeni rotası");
  });
});

describe("categorize", () => {
  it.each([
    ["THY'den 29 Ekim kampanyası", "Havayolları"],
    ["İstanbul Havalimanı'nda yolcu rekoru", "Havalimanları"],
    ["KAAN ilk uçuşunu yaptı", "Savunma & Uzay"],
    ["Airbus 547 uçak teslim etti", "Sektör"],
    ["Nihai karar açıklandı", "Genel"],
    ["Tiyatro festivali", "Genel"],
  ])("%s → %s", (title, expected) => {
    expect(categorize(title)).toBe(expected);
  });

  it("kelime başı sınırını korurken ek almış biçimleri yakalar", () => {
    expect(categorize("THY'den yeni duyuru")).toBe("Havayolları");
    expect(categorize("Yolcular için yeni düzenleme")).toBe("Havayolları");
    expect(categorize("Pisti yenilenen havalimanı açıldı")).toBe("Havalimanları");
  });

  it("küçük/büyük harf duyarsızdır (Türkçe)", () => {
    expect(categorize("istanbul havalimanı büyüyor")).toBe("Havalimanları");
    expect(categorize("TUSAŞ yeni teslimat yaptı")).toBe("Savunma & Uzay");
  });
});

describe("isRelevant", () => {
  const news = (title: string): NewsItem => ({
    title,
    link: "https://example.com/haber",
    source: "Test",
    date: "2025-10-27T10:00:00.000Z",
    category: categorize(title),
  });

  it("alakasız başlığı eler", () => {
    expect(isRelevant(news("Yeni torpido sistemi tanıtıldı"))).toBe(false);
    expect(isRelevant(news("Otel fiyatları arttı"))).toBe(false);
  });

  it("normal havacılık başlığını geçirir", () => {
    expect(isRelevant(news("THY yeni uçuş rotası açtı"))).toBe(true);
  });
});

describe("mergeNews", () => {
  const news = (title: string, date: string, link = `https://example.com/${title}`): NewsItem => ({
    title,
    link,
    source: "Test",
    date,
    category: categorize(title),
  });

  it("başlığa göre tekrarları kaldırır (büyük/küçük harf ve noktalama duyarsız)", () => {
    const merged = mergeNews([
      [news("THY yeni hat açtı", "2025-10-27T10:00:00.000Z")],
      [news("THY, yeni hat açtı!", "2025-10-27T12:00:00.000Z")],
    ]);

    expect(merged).toHaveLength(1);
    expect(merged[0].title).toBe("THY, yeni hat açtı!");
  });

  it("tarihe göre yeniden eskiye sıralar", () => {
    const merged = mergeNews([
      [
        news("Eski haber", "2025-10-25T10:00:00.000Z"),
        news("Yeni haber", "2025-10-28T10:00:00.000Z"),
        news("Orta haber", "2025-10-26T10:00:00.000Z"),
      ],
    ]);

    expect(merged.map((n) => n.title)).toEqual(["Yeni haber", "Orta haber", "Eski haber"]);
  });

  it("limiti uygular", () => {
    const merged = mergeNews(
      [
        [
          news("Haber 1", "2025-10-28T10:00:00.000Z"),
          news("Haber 2", "2025-10-27T10:00:00.000Z"),
          news("Haber 3", "2025-10-26T10:00:00.000Z"),
        ],
      ],
      2,
    );

    expect(merged).toHaveLength(2);
    expect(merged.map((n) => n.title)).toEqual(["Haber 1", "Haber 2"]);
  });

  it("tarihi olmayanları en sona düşürür", () => {
    const merged = mergeNews([
      [news("Tarihsiz", ""), news("Tarihli", "2025-10-26T10:00:00.000Z")],
    ]);

    expect(merged.map((n) => n.title)).toEqual(["Tarihli", "Tarihsiz"]);
  });
});
