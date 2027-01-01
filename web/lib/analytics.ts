export function trackEvent(name: string, params?: Record<string, string | undefined>): void {
  try {
    if (typeof window === "undefined" || typeof (window as any).gtag !== "function") {
      return;
    }
    (window as any).gtag("event", name, params || {});
  } catch {
    // silently fail
  }
}
