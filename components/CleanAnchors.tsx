"use client";

import { useEffect } from "react";

/**
 * Sayfa içi bağlantılar (#projeler, #iletisim) tıklandığında
 * bölüme yumuşakça kaydırır ama adres çubuğuna "#..." eklemez.
 */
export default function CleanAnchors() {
  useEffect(() => {
    // Adreste zaten "#..." varsa temizle
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }

    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as HTMLElement | null)?.closest?.("a[href^='#']") as HTMLAnchorElement | null;
      if (!link) return;

      const id = decodeURIComponent(link.getAttribute("href")!.slice(1));
      e.preventDefault();

      if (!id) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
