export type SpecialDayTone = "celebrate" | "remember";

export type SpecialDay = {
  id: string;
  month: number;
  day: number;
  name: string;
  tone: SpecialDayTone;
  sinceYear: number;
  headline: (n: number) => string;
  subline: (year: number) => string;
  quote: { text: string; source: string };
};

export const SPECIAL_DAYS: SpecialDay[] = [
  {
    id: "16-subat",
    month: 2,
    day: 16,
    name: "Türk Hava Kurumu'nun Kuruluşu",
    tone: "celebrate",
    sinceYear: 1925,
    headline: (n) => `Türk Hava Kurumu ${n} yaşında!`,
    subline: (year) => `16 Şubat 1925 — 16 Şubat ${year}`,
    quote: {
      text: "İstikbal göklerdedir.",
      source: "Mustafa Kemal Atatürk",
    },
  },
  {
    id: "18-mart",
    month: 3,
    day: 18,
    name: "Şehitleri Anma Günü ve Çanakkale Deniz Zaferi",
    tone: "remember",
    sinceYear: 1915,
    headline: (n) => `Çanakkale Deniz Zaferi'nin ${n}. yıl dönümü`,
    subline: () => "Tüm şehitlerimizi rahmet ve minnetle anıyoruz.",
    quote: {
      text: "Çanakkale geçilmez!",
      source: "18 Mart 1915",
    },
  },
  {
    id: "23-nisan",
    month: 4,
    day: 23,
    name: "Ulusal Egemenlik ve Çocuk Bayramı",
    tone: "celebrate",
    sinceYear: 1920,
    headline: (n) => `23 Nisan Ulusal Egemenlik ve Çocuk Bayramı'nın ${n}. yılı kutlu olsun!`,
    subline: (year) => `23 Nisan 1920 — 23 Nisan ${year}`,
    quote: {
      text: "Egemenlik kayıtsız şartsız milletindir.",
      source: "Mustafa Kemal Atatürk",
    },
  },
  {
    id: "19-mayis",
    month: 5,
    day: 19,
    name: "Atatürk'ü Anma, Gençlik ve Spor Bayramı",
    tone: "celebrate",
    sinceYear: 1919,
    headline: (n) => `19 Mayıs'ın ${n}. yılı kutlu olsun!`,
    subline: (year) => `19 Mayıs 1919 — 19 Mayıs ${year}`,
    quote: {
      text: "Ey Türk gençliği! Birinci vazifen, Türk istiklâlini, Türk Cumhuriyetini, ilelebet muhafaza ve müdafaa etmektir.",
      source: "Mustafa Kemal Atatürk, Gençliğe Hitabe",
    },
  },
  {
    id: "30-agustos",
    month: 8,
    day: 30,
    name: "Zafer Bayramı",
    tone: "celebrate",
    sinceYear: 1922,
    headline: (n) => `Zafer Bayramı'nın ${n}. yılı kutlu olsun!`,
    subline: (year) => `30 Ağustos 1922 — 30 Ağustos ${year}`,
    quote: {
      text: "Ordular! İlk hedefiniz Akdeniz'dir. İleri!",
      source: "Mustafa Kemal Atatürk",
    },
  },
  {
    id: "29-ekim",
    month: 10,
    day: 29,
    name: "Cumhuriyet Bayramı",
    tone: "celebrate",
    sinceYear: 1923,
    headline: (n) => `Cumhuriyetimizin ${n}. yılı kutlu olsun!`,
    subline: (year) => `29 Ekim 1923 — 29 Ekim ${year}`,
    quote: {
      text: "Ne mutlu Türk'üm diyene!",
      source: "Mustafa Kemal Atatürk, Onuncu Yıl Nutku",
    },
  },
  {
    id: "10-kasim",
    month: 11,
    day: 10,
    name: "Atatürk'ü Anma Günü",
    tone: "remember",
    sinceYear: 1938,
    headline: (n) =>
      `Ulu Önder Gazi Mustafa Kemal Atatürk'ü aramızdan ayrılışının ${n}. yıl dönümünde saygı, minnet ve özlemle anıyoruz.`,
    subline: () => "10 Kasım 1938, 09.05",
    quote: {
      text: "Benim naçiz vücudum elbet bir gün toprak olacaktır, ancak Türkiye Cumhuriyeti ilelebet payidar kalacaktır.",
      source: "Mustafa Kemal Atatürk",
    },
  },
];

const istanbulFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Istanbul",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

/** Verilen anı İstanbul takvimine göre yıl/ay/gün olarak döndürür. */
export function istanbulDateParts(date: Date): { year: number; month: number; day: number } {
  const parts = istanbulFormatter.formatToParts(date);
  const find = (type: "year" | "month" | "day") =>
    Number(parts.find((part) => part.type === type)?.value);

  return { year: find("year"), month: find("month"), day: find("day") };
}

/** O gün özel bir günse kaydı, yılı ve kutlanan/anılan yıl sayısını döndürür. */
export function getSpecialDay(
  date: Date,
): { day: SpecialDay; year: number; count: number } | null {
  const { year, month, day } = istanbulDateParts(date);
  const specialDay = SPECIAL_DAYS.find((item) => item.month === month && item.day === day);

  if (!specialDay) return null;

  return { day: specialDay, year, count: year - specialDay.sinceYear };
}

/** "YYYY-MM-DD" önizleme tarihini o günün İstanbul öğlesine çevirir. */
export function parsePreviewDate(value: string | null): Date | null {
  if (!value) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(`${value}T12:00:00+03:00`);

  if (Number.isNaN(date.getTime())) return null;

  const parts = istanbulDateParts(date);
  if (parts.year !== year || parts.month !== month || parts.day !== day) return null;

  return date;
}
