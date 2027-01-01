"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export default function AnalyticsClickTracker() {
  useEffect(() => {
    let lastTrackedTime = 0;

    const handleEvent = (event: MouseEvent) => {
      if (event.type === "auxclick" && event.button !== 1) return;

      const now = Date.now();
      if (now - lastTrackedTime < 100) return;

      const target = event.target as Node;
      const element = target instanceof Element ? target : (target as Element | null)?.parentElement;
      const anchor = element?.closest("a");
      if (!anchor) return;

      const href = anchor.href;
      const text = (anchor.textContent || "").toLowerCase();

      try {
        const url = new URL(href);
        const hostname = url.hostname;
        const pathname = url.pathname;
        let eventName: string | null = null;

        if (hostname.includes("wa.me") || hostname.includes("api.whatsapp")) {
          eventName = "whatsapp_click";
        } else if (pathname === "/pay" || pathname === "/pay/" || text.includes("book consultation")) {
          eventName = "book_consultation_click";
        } else if (pathname.startsWith("/calculators/")) {
          eventName = "calculator_open";
        } else if (hostname === "forms.gle" || (hostname === "docs.google.com" && pathname.startsWith("/forms"))) {
          eventName = "volunteer_form_open";
        }

        if (eventName) {
          lastTrackedTime = now;
          trackEvent(eventName, { link_url: href });
        }
      } catch {
        // ignore invalid URLs
      }
    };

    document.addEventListener("click", handleEvent, true);
    document.addEventListener("auxclick", handleEvent, true);
    return () => {
      document.removeEventListener("click", handleEvent, true);
      document.removeEventListener("auxclick", handleEvent, true);
    };
  }, []);

  return null;
}
