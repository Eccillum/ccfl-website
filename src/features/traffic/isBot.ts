const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|gtmetrix|phantom|puppeteer|playwright|selenium|preview|facebookexternalhit|embedly|whatsapp|telegram|discord|slack|curl|wget|python|java\/|go-http|axios|node-fetch|monitor|uptime|scan|check/i;

/** True for known crawlers, link-preview fetchers and automated or headless browsers, so they are not counted as visitors. */
export function isBot(): boolean {
  if (typeof navigator === 'undefined') return true;
  const nav = navigator as Navigator & { webdriver?: boolean };
  if (nav.webdriver) return true;
  if (BOT.test(nav.userAgent || '')) return true;
  if (!nav.languages || nav.languages.length === 0) return true;
  return false;
}
