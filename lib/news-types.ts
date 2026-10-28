export const NEWS_CATEGORIES = [
  "Havayolları",
  "Havalimanları",
  "Savunma & Uzay",
  "Sektör",
  "Genel",
] as const;

export type NewsCategory = (typeof NEWS_CATEGORIES)[number];

export type NewsItem = {
  title: string;
  link: string;
  source: string;
  date: string; // ISO 8601, geçersiz/eksik tarihlerde ""
  category: NewsCategory;
};
