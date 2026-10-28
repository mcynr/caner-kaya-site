"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import {
  GLOSSARY,
  GLOSSARY_CATEGORIES,
  glossarySlug,
  matchesGlossaryQuery,
  type GlossaryCategory,
} from "@/content/glossary";

type CategoryFilter = GlossaryCategory | "all";

const ALL_CATEGORIES: CategoryFilter = "all";

export default function GlossaryBrowser() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>(ALL_CATEGORIES);

  const sorted = useMemo(
    () => [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term, "tr")),
    [],
  );

  const counts = useMemo(() => {
    const map = new Map<GlossaryCategory, number>();
    for (const item of GLOSSARY) {
      map.set(item.category, (map.get(item.category) ?? 0) + 1);
    }
    return map;
  }, []);

  const filtered = useMemo(
    () =>
      sorted.filter(
        (item) =>
          (category === ALL_CATEGORIES || item.category === category) &&
          matchesGlossaryQuery(item, query),
      ),
    [category, query, sorted],
  );

  function clearFilters() {
    setQuery("");
    setCategory(ALL_CATEGORIES);
  }

  return (
    <div>
      <div>
        <label htmlFor="glossary-search" className="sr-only">
          Sözlükte ara
        </label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-6 top-1/2 h-5 w-5 -translate-y-1/2 text-black/35"
          />
          <input
            id="glossary-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Terim, açılım veya tanımda ara…"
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
          Tümü {GLOSSARY.length}
        </button>
        {GLOSSARY_CATEGORIES.map((name) => {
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
        {filtered.length} terim
      </p>

      <div className="mt-4">
        {filtered.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <li key={item.term}>
                <article
                  id={glossarySlug(item.term)}
                  className="ks-card flex h-full scroll-mt-28 flex-col p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h2 className="text-2xl font-black leading-tight">{item.term}</h2>
                    <span className="ks-chip">{item.category}</span>
                  </div>
                  {item.full ? (
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.08em] text-black/45">
                      {item.full}
                    </p>
                  ) : null}
                  <p className="mt-4 text-sm font-medium leading-relaxed text-black/65">
                    {item.definition}
                  </p>
                  {item.example ? (
                    <p className="mt-auto pt-4 text-sm font-medium leading-relaxed text-black/55">
                      <span className="font-extrabold text-ink">Örnek:</span> {item.example}
                    </p>
                  ) : null}
                </article>
              </li>
            ))}
          </ul>
        ) : (
          <div className="ks-card p-8 text-center">
            <p className="font-medium text-black/60">Eşleşen terim yok.</p>
            <button type="button" onClick={clearFilters} className="ks-pill mt-5">
              Filtreleri temizle
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
