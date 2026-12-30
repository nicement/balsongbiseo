/**
 * Google Analytics funnel events (step reached + counts only).
 * Never pass customer data here: no names, phone numbers, addresses, photos, file names or API keys.
 */
export function track(event: string, params?: Record<string, string | number>) {
  (window as any).gtag?.('event', event, params);
}
