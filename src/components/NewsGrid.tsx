import type { NewsItem } from "@/lib/coingecko/types";
import { timeAgo } from "@/lib/format";

/** Full-width news section shown at the bottom of a report. */
export function NewsSection({
  news,
  checked,
  emptyText,
  title = "Latest news",
  note,
}: {
  news: NewsItem[];
  checked: boolean;
  emptyText?: string;
  title?: string;
  note?: string;
}) {
  // CoinGecko sometimes returns the same article twice; show each story once.
  const seen = new Set<string>();
  const items = news.filter((n) => (seen.has(n.url) ? false : (seen.add(n.url), true)));
  const headingId = `h-news-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section className="panel rise" aria-labelledby={headingId}>
      <div className="panel-head">
        <div className="panel-title">
          <h2 id={headingId} className="h-card">
            {title}
          </h2>
        </div>
        <span className="muted tiny">Live</span>
      </div>
      {note ? (
        <p className="muted small" style={{ marginTop: -6 }}>
          {note}
        </p>
      ) : null}
      {items.length ? (
        <div className="news-grid">
          {items.map((n) => (
            <a key={n.url} className="news-card" href={n.url} target="_blank" rel="noopener noreferrer nofollow">
              {n.image ? <img className="news-img" src={n.image} alt="" loading="lazy" /> : null}
              <div className="news-title">{n.title}</div>
              <div className="muted tiny">
                {n.source_name ?? "News"} · {timeAgo(n.posted_at)}
              </div>
            </a>
          ))}
        </div>
      ) : (
        <p className="muted" style={{ margin: 0 }}>
          {checked
            ? emptyText ?? "No news about this token. If the price is jumping with no news, be careful."
            : "News is only available for well-known tokens."}
        </p>
      )}
    </section>
  );
}
