// Google Analytics 4 for the public site (property ccfl-452f6, web stream "ccfl"). The measurement id is public by design.
const MEASUREMENT_ID = 'G-KM5GQEXJTP';

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window { dataLayer?: unknown[]; gtag?: Gtag }
}

let loaded = false;

function load() {
  if (loaded) return;
  loaded = true;
  window.dataLayer = window.dataLayer ?? [];
  // gtag.js needs the raw `arguments` object pushed, not an array.
  // eslint-disable-next-line prefer-rest-params
  window.gtag = function gtag() { window.dataLayer!.push(arguments); };
  window.gtag('js', new Date());
  // Pages are routed in the browser, so each route change sends its own page_view below.
  window.gtag('config', MEASUREMENT_ID, { send_page_view: false });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.appendChild(s);
}

/** Sends a page view to Google Analytics. Does nothing on localhost so test visits do not pollute the data. */
export function trackPageView(path: string) {
  if (['localhost', '127.0.0.1'].includes(window.location.hostname)) return;
  load();
  window.gtag?.('event', 'page_view', { page_path: path, page_location: window.location.origin + path, page_title: document.title });
}
