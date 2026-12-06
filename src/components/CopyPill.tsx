"use client";

import { useState } from "react";

export function CopyPill({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="pill copy"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        } catch {
          window.prompt("Copy:", value);
        }
      }}
      aria-label={`Copy address ${value}`}
    >
      {done ? "Copied" : label}
    </button>
  );
}
