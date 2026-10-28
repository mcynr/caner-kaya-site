import type { NewsItem } from "@/lib/news";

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
      <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center text-white/60">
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
            <article className="flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-[#ff5a1f]/40 hover:bg-white/[0.05]">
              <h3 className="text-base font-semibold leading-snug">
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-[#ff5a1f]"
                >
                  {item.title}
                </a>
              </h3>
              <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-4 text-xs text-white/50">
                <span className="rounded-full bg-white/5 px-2.5 py-1 text-white/70">{item.source}</span>
                {formattedDate ? <time dateTime={item.date}>{formattedDate}</time> : null}
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
