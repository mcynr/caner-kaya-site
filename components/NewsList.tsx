import type { NewsItem } from "@/lib/news-types";

const dateFormatter = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Istanbul",
});

function formatDate(date: string): string | null {
  if (!date) return null;
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return null;
  return dateFormatter.format(parsed);
}

type NewsListProps = {
  items: NewsItem[];
};

export default function NewsList({ items }: NewsListProps) {
  if (items.length === 0) {
    return (
      <div className="ks-card p-8 text-center font-medium text-white/60">
        Şu anda haberlere ulaşılamıyor. Lütfen daha sonra tekrar deneyin.
      </div>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const formattedDate = formatDate(item.date);
        return (
          <li key={`${item.link}-${item.title}`}>
            <article className="ks-card flex h-full flex-col p-5">
              <h3 className="text-base font-bold leading-snug">
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-ks-ember"
                >
                  {item.title}
                </a>
              </h3>
              <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-5 text-xs font-semibold text-white/50">
                <span className="ks-chip py-1.5 text-xs">{item.source}</span>
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-white/45">
                  {item.category}
                </span>
                {formattedDate ? <time dateTime={item.date}>{formattedDate}</time> : null}
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
