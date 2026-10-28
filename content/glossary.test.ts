import { describe, expect, it } from "vitest";
import {
  GLOSSARY,
  GLOSSARY_CATEGORIES,
  glossarySlug,
  matchesGlossaryQuery,
  type GlossaryCategory,
} from "./glossary";

const REQUIRED_TERMS: Record<GlossaryCategory, string[]> = {
  Kodlar: [
    "IATA",
    "ICAO",
    "IATA havalimanı kodu",
    "ICAO havalimanı kodu",
    "PNR",
    "Uçuş numarası",
  ],
  "Uçuş & Zaman": [
    "STD",
    "STA",
    "ETD",
    "ETA",
    "ATD",
    "ATA",
    "UTC/Zulu",
    "Slot",
    "CTOT",
    "TOBT",
    "TSAT",
    "Blok süresi",
  ],
  "Yer Operasyonu": [
    "Apron",
    "Park pozisyonu (stand)",
    "Gate",
    "Pushback",
    "Turnaround (dönüş)",
    "Boarding",
    "GPU",
    "Check-in",
    "Transfer yolcu",
    "No-show",
    "Overbooking",
    "Off-load",
  ],
  "Özel Yolcu (SSR)": [
    "SSR",
    "INFT",
    "CHLD",
    "UMNR",
    "WCHR",
    "WCHS",
    "WCHC",
    "PRM",
    "MEDA",
    "DEPA/DEPU",
  ],
  "Ağırlık & Denge": ["MTOW", "MLW", "ZFW", "Loadsheet", "LIR", "NOTOC", "Trim"],
  "Meteoroloji & Bilgilendirme": ["METAR", "TAF", "NOTAM", "ATIS", "CAVOK"],
};

function term(name: string) {
  const found = GLOSSARY.find((item) => item.term === name);
  if (!found) throw new Error(`Terim bulunamadı: ${name}`);
  return found;
}

describe("glossary verisi", () => {
  it("spec'te istenen tüm terimleri doğru kategoride içerir", () => {
    for (const [category, names] of Object.entries(REQUIRED_TERMS) as [
      GlossaryCategory,
      string[],
    ][]) {
      for (const name of names) {
        expect(term(name).category, name).toBe(category);
      }
    }
  });

  it("her kategoride en az bir terim vardır", () => {
    for (const category of GLOSSARY_CATEGORIES) {
      expect(GLOSSARY.some((item) => item.category === category), category).toBe(true);
    }
  });

  it("tekerlekli sandalye kodlarını doğru ayırır", () => {
    expect(term("WCHR").definition).toContain("tekerlekli sandalye");
    expect(term("WCHR").definition).toContain("merdiven çıkabilen");
    expect(term("WCHS").definition).toContain("Merdiven çıkamayan");
    expect(term("WCHS").definition).toContain("yürüyebilen");
    expect(term("WCHC").definition).toContain("taşınması");
  });

  it("bebek, çocuk ve refakatsiz çocuk tanımlarını içerir", () => {
    expect(term("INFT").definition).toContain("2 yaşın altında");
    expect(term("CHLD").definition).toContain("2–12");
    expect(term("UMNR").definition).toContain("Refakatsiz");
  });
});

describe("glossary arama ve slug", () => {
  it("wch araması yalnızca WCHR, WCHS ve WCHC terimlerini getirir", () => {
    const results = GLOSSARY.filter((item) => matchesGlossaryQuery(item, "wch"))
      .map((item) => item.term)
      .sort();

    expect(results).toEqual(["WCHC", "WCHR", "WCHS"]);
  });

  it("Türkçe büyük/küçük harf duyarsız olarak tanımda arar", () => {
    const results = GLOSSARY.filter((item) =>
      matchesGlossaryQuery(item, "SINIR DIŞI"),
    ).map((item) => item.term);

    expect(results).toContain("DEPA/DEPU");
  });

  it("terimlerden benzersiz ve bağlantıya uygun slug üretir", () => {
    const slugs = GLOSSARY.map((item) => glossarySlug(item.term));

    expect(new Set(slugs).size).toBe(GLOSSARY.length);
    expect(glossarySlug("METAR")).toBe("metar");
    expect(glossarySlug("IATA havalimanı kodu")).toBe("iata-havalimani-kodu");
    expect(glossarySlug("DEPA/DEPU")).toBe("depa-depu");
    expect(glossarySlug("UTC/Zulu")).toBe("utc-zulu");
  });
});
