"use client";

import { useEffect } from "react";

/**
 * Hides the browser's link preview (the address shown in the bottom corner while the mouse is
 * over a link). While the pointer is on a link its address is moved from `href` to
 * `data-href`, so the browser has nothing to show, and put back when the pointer leaves.
 * Search engines and the server-rendered page still get normal links.
 *
 * Clicks keep working: Next.js links navigate on their own; for other links, and for
 * new-tab clicks (Cmd/Ctrl/Shift click, middle click), this component opens the address.
 */
export function HideLinkPreview() {
  useEffect(() => {
    let current: HTMLAnchorElement | null = null;

    const restore = () => {
      if (current?.dataset.href !== undefined) {
        current.setAttribute("href", current.dataset.href);
        delete current.dataset.href;
      }
      current = null;
    };

    const onOver = (e: PointerEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a === current) return;
      restore();
      current = a;
      a.dataset.href = a.getAttribute("href") ?? "";
      a.removeAttribute("href");
    };

    const onOut = (e: PointerEvent) => {
      if (!current) return;
      const to = e.relatedTarget as Node | null;
      if (to && current.contains(to)) return;
      restore();
    };

    const open = (a: HTMLAnchorElement, newTab: boolean) => {
      const href = a.dataset.href ?? a.getAttribute("href");
      if (!href) return;
      if (newTab || a.target === "_blank") window.open(href, "_blank", "noopener");
      else window.location.assign(href);
    };

    // Runs after React's own handlers: a click a Next.js link already handled is left alone.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a") as HTMLAnchorElement | null;
      if (!a || a.dataset.href === undefined || e.defaultPrevented || a.hasAttribute("download")) return;
      e.preventDefault();
      open(a, e.metaKey || e.ctrlKey || e.shiftKey);
    };

    const onAuxClick = (e: MouseEvent) => {
      if (e.button !== 1) return;
      const a = (e.target as Element | null)?.closest?.("a") as HTMLAnchorElement | null;
      if (!a || a.dataset.href === undefined) return;
      e.preventDefault();
      open(a, true);
    };

    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    window.addEventListener("click", onClick);
    window.addEventListener("auxclick", onAuxClick);
    return () => {
      restore();
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("click", onClick);
      window.removeEventListener("auxclick", onAuxClick);
    };
  }, []);

  return null;
}
