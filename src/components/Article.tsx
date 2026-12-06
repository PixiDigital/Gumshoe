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
          const i = li.indexOf(": ");
          return (
            <li key={li}>
              {i > 0 && i < 40 ? (
                <>
                  <b>{li.slice(0, i)}:</b> {li.slice(i + 2)}
                </>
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
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  lead: string;
  sections: ArticleSection[];
  aside?: ReactNode;
  footer?: ReactNode;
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
        <nav className="toc" aria-label="On this page">
          <p className="label">On this page</p>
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
