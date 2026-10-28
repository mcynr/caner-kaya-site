"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import NewsList from "@/components/NewsList";
import { NEWS_CATEGORIES, type NewsCategory, type NewsItem } from "@/lib/news-types";

type CategoryFilter = NewsCategory | "all";

const ALL_CATEGORIES: CategoryFilter = "all";

function isNewsCategory(value: string | null): value is NewsCategory {
  return value != null && (NEWS_CATEGORIES as readonly string[]).includes(value);
}

function parseCategory(value: string | null): CategoryFilter {
  return isNewsCategory(value) ? value : ALL_CATEGORIES;
}

type NewsBrowserProps = {
  items: NewsItem[];
};

export default function NewsBrowser({ items }: NewsBrowserProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [category, setCategory] = useState<CategoryFilter>(() =>
    parseCategory(searchParams.get("kategori")),
  );

  const previous = useRef({ query, category });

  const counts = useMemo(() => {
    const map = new Map<NewsCategory, number>();
    for (const item of items) {
      map.set(item.category, (map.get(item.category) ?? 0) + 1);
    }
    return map;
  }, [items]);

  const availableCategories = useMemo(
    () => NEWS_CATEGORIES.filter((name) => (counts.get(name) ?? 0) > 0),
    [counts],
  );

  const filtered = useMemo(() => {
    const terms = query.toLocaleLowerCase("tr").split(/\s+/).filter(Boolean);
    return items.filter((item) => {
      if (category !== ALL_CATEGORIES && item.category !== category) return false;
      if (terms.length === 0) return true;
      const haystack = `${item.title} ${item.source}`.toLocaleLowerCase("tr");
      return terms.every((term) => haystack.includes(term));
    });
  }, [items, category, query]);

  // Kategori seçimi anında, arama ise 300ms debounce ile URL'ye yazılır.
  useEffect(() => {
    const queryChanged = previous.current.query !== query;
    previous.current = { query, category };

    const params = new URLSearchParams();
    if (category !== ALL_CATEGORIES) params.set("kategori", category);
    const trimmedQuery = query.trim();
    if (trimmedQuery) params.set("q", trimmedQuery);
    const next = params.toString();

    const timer = window.setTimeout(
      () => {
        if (next !== searchParams.toString()) {
          router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
        }
      },
      queryChanged ? 300 : 0,
    );

    return () => window.clearTimeout(timer);
  }, [query, category, pathname, router, searchParams]);

  const hasActiveFilters = category !== ALL_CATEGORIES || query.trim() !== "";

  function clearFilters() {
    setQuery("");
    setCategory(ALL_CATEGORIES);
  }

  return (
    <div>
      <div>
        <label htmlFor="news-search" className="sr-only">
          Haberlerde ara
        </label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-6 top-1/2 h-5 w-5 -translate-y-1/2 text-black/35"
          />
          <input
            id="news-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Başlıkta ara…"
            className="ks-card w-full rounded-full bg-white/60 py-4 pl-14 pr-6 text-base font-semibold placeholder:font-medium placeholder:text-black/35 hover:translate-y-0 hover:rotate-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-ember"
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={category === ALL_CATEGORIES}
          onClick={() => setCategory(ALL_CATEGORIES)}
          className={`${
            category === ALL_CATEGORIES ? "ks-pill" : "ks-chip"
          } px-4 py-2 text-[13px]`}
        >
          Tümü {items.length}
        </button>
        {availableCategories.map((name) => {
          const active = category === name;
          return (
            <button
              key={name}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(name)}
              className={`${active ? "ks-pill" : "ks-chip"} px-4 py-2 text-[13px]`}
            >
              {name} {counts.get(name) ?? 0}
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="mt-6 text-sm font-bold text-black/55">
        {filtered.length} haber
      </p>

      <div className="mt-4">
        {filtered.length > 0 ? (
          <NewsList items={filtered} />
        ) : items.length === 0 ? (
          <NewsList items={[]} />
        ) : (
          <div className="ks-card p-8 text-center">
            <p className="font-medium text-black/60">Aramanızla eşleşen haber bulunamadı.</p>
            {hasActiveFilters ? (
              <button type="button" onClick={clearFilters} className="ks-pill mt-5">
                Filtreleri temizle
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
