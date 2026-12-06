import type { ReactNode } from "react";

export interface ArticleSection {
  id: string;
  title: string;
  /** Paragraphs, bullet lists (string[]) or custom nodes. */
  body: Array<string | string[] | ReactNode>;
}

function Block({ part }: { part: string | string[] | ReactNode }) {
  if (typeof part === "string") return <p>{part}</p>;
  if (Array.isArray(part) && part.every((x) => typeof x === "string")) {
    return (
      <ul>
        {(part as string[]).map((li) => {
          // "Term: text", or "术语：文本" with a full-width colon (Chinese).
          const ascii = li.indexOf(": ");
          const wide = li.indexOf("：");
          const useWide = wide > 0 && (ascii < 0 || wide < ascii);
          const i = useWide ? wide : ascii;
          return (
            <li key={li}>
              {i > 0 && i < 40 ? (
                useWide ? (
                  <>
                    <b>{li.slice(0, i)}：</b>
                    {li.slice(i + 1)}
                  </>
                ) : (
                  <>
                    <b>{li.slice(0, i)}:</b> {li.slice(i + 2)}
                  </>
                )
              ) : (
                li
              )}
            </li>
          );
        })}
      </ul>
    );
  }
  return <>{part}</>;
}

/** Long-form learning page with a sticky table of contents. */
export function Article({
  eyebrow,
  title,
  accent,
  lead,
  sections,
  aside,
  footer,
  tocLabel = "On this page",
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  lead: string;
  sections: ArticleSection[];
  aside?: ReactNode;
  footer?: ReactNode;
  tocLabel?: string;
}) {
  return (
    <div className="article">
      <header className="prose article-head">
        <p className="label" style={{ color: "var(--yellow)" }}>
          {eyebrow}
        </p>
        <h1>
          {title} {accent ? <span className="grad">{accent}</span> : null}
        </h1>
        <p className="lead">{lead}</p>
      </header>
      {aside}
      <div className="article-layout">
        <nav className="toc" aria-label={tocLabel}>
          <p className="label">{tocLabel}</p>
          <ol>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="article-body">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="article-section">
              <span className="num">{String(i + 1).padStart(2, "0")}</span>
              <h2>{s.title}</h2>
              {s.body.map((part, j) => (
                <Block key={j} part={part} />
              ))}
            </section>
          ))}
          {footer}
        </div>
      </div>
    </div>
  );
}
