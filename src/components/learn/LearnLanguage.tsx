"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LEARN_LANG_COOKIE, LEARN_LANG_MAX_AGE, LEARN_LANGS, type LearnLang } from "@/lib/learn-lang";

function saveLang(code: LearnLang) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${LEARN_LANG_COOKIE}=${code}; Max-Age=${LEARN_LANG_MAX_AGE}; Path=/; SameSite=Lax${secure}`;
}

/**
 * Language button for the Learn pages. Opens a centered picker; on the first visit
 * (no saved choice yet) the picker opens by itself.
 */
export function LearnLanguage({
  lang,
  chosen,
  label,
  title,
  text,
}: {
  lang: LearnLang;
  chosen: boolean;
  label: string;
  title: string;
  text: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(!chosen);
  const current = LEARN_LANGS.find((l) => l.code === lang) ?? LEARN_LANGS[0];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const pick = (code: LearnLang) => {
    saveLang(code);
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      <button type="button" className="btn btn-sm learn-lang-btn" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
        <span className="sr-only">{label}: </span>
        {current.name}
      </button>
      {open ? (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <div className="modal panel learn-lang-modal" role="dialog" aria-modal="true" aria-labelledby="learn-lang-title" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2 id="learn-lang-title" className="display">
                {title}
              </h2>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => setOpen(false)} aria-label="Close">
                ✕
              </button>
            </div>
            <p className="muted">{text}</p>
            <div className="learn-lang-list">
              {LEARN_LANGS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  lang={l.code}
                  className={`learn-lang-option${l.code === lang && chosen ? " active" : ""}`}
                  aria-current={l.code === lang && chosen ? "true" : undefined}
                  onClick={() => pick(l.code)}
                >
                  <span className="learn-lang-name">{l.name}</span>
                  <small lang="en">{l.english}</small>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
