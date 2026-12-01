// Market data / ASX announcements provider layer.
//
// Peninsula Energy uses WebLink (weblink.com.au) as its investor-relations
// data provider. Everything the investor components need goes through this
// one module, so switching provider is a change here and nowhere else.
//
// ── STATUS ─────────────────────────────────────────────────────────────────
// LIVE. WEBLINK_BASE_URL is set on the server (no NEXT_PUBLIC_ prefix — see
// src/lib/weblink.js), the endpoints need no auth key, and the field mappings
// were filled in from Peninsula's own live responses.
//
// There is no sample-data path any more. Peninsula is ASX-listed, so the only
// safe failure mode is to show nothing: a stale or invented share price is
// worse than an empty tile, and every surface here already renders an empty
// state. The old marketDataFixtures.js and its NEXT_PUBLIC_MARKET_DATA_FIXTURES
// flag existed to build the layout before the provider was connected, and were
// removed once it was.
// ───────────────────────────────────────────────────────────────────────────

// Configuration lives on the SERVER and is read by src/lib/weblink.js. The
// browser cannot see it, so this module asks our own /api/asx routes rather
// than asking whether it is configured. A 503 from those routes means "no
// provider", which resolves the same way as a network failure: empty.
const api = async (path) => {
  const res = await fetch(path);
  if (res.status === 503) return { unconfigured: true };
  if (!res.ok) throw new Error(`${path} failed (${res.status})`);
  return { data: await res.json() };
};

// Every fetch has the same shape: try the route, fall back to `empty`. `empty`
// is per-call because a missing list is [] and a missing quote is null.
const resolve = async (path, what, empty) => {
  try {
    const { unconfigured, data } = await api(path);
    if (!unconfigured) return data;
    console.error(`[marketData] ${what}: WebLink is not configured`);
  } catch (err) {
    console.error(`[marketData] ${what}:`, err.message);
  }
  return empty;
};

// Unlimited by default, which is the whole ~1,800-lodgement archive back to
// 2004 — the announcements, reports and presentations pages all classify and
// filter client-side, so anything less silently shortens their history.
//
// `limit` opts into a single page for the surfaces that only want the newest
// few (the home panel, the dashboard's sidebar). Those would otherwise pull
// the entire archive down to render three rows.
export async function fetchAnnouncements({ limit } = {}) {
  const query = limit ? `?page=1&perPage=${limit}` : "";
  return resolve(`/api/asx/headlines${query}`, "announcements", []).then((d) => (Array.isArray(d) ? d : d?.items || []));
}

export async function fetchMarketData() {
  return resolve("/api/asx/quote", "market data", null);
}

// Returns { interval, points }. The chart wants the interval to decide whether
// to label an axis with clock times or dates.
export async function fetchChartData(period = "1y") {
  const data = await resolve(`/api/asx/history?period=${period}`, "chart data", null);
  return { interval: data?.interval ?? null, points: data?.points ?? [] };
}

// The uranium spot price is NOT an ASX figure: it is a commodity quote (UxC's
// U3O8 settlement, in US$/lb). Peninsula's WebLink account carries it anyway,
// on /Uraniumpricejson.aspx, so it now comes down the same path as everything
// else. That keeps one data layer rather than two, and components still never
// have to know where a number came from.
export async function fetchUraniumSpotPrice() {
  return resolve("/api/asx/uranium", "uranium spot price", null);
}

export function formatSpotPrice(spot) {
  if (typeof spot?.price !== "number") return "—";
  return `${spot.currency || "US$"}${spot.price}/${spot.unit || "lb"}`;
}

// Announcement PDFs are served from the provider, not from this site.
export function getAnnouncementPdfUrl(localPath) {
  // WebLink's `pdfLink` is already absolute, so this is now a pass-through
  // with a null guard rather than a base-URL join.
  return localPath || null;
}

// Presentation/report thumbnails. WebLink's thumbnail URL convention is not
// yet known, so this returns null (callers already fall back to a placeholder)
// rather than guessing a path that would 404 on every tile.
// WebLink exposes no thumbnail for a lodged PDF, which is why the
// presentations page dropped its thumbnail grid rather than render a wall of
// identical placeholders.
export function getThumbnailUrl() {
  return null;
}

/* ------------------------------------------------------------------ */
/* Formatting helpers — provider-neutral                              */
/* ------------------------------------------------------------------ */

export function getYear(isoDate) {
  return new Date(isoDate).getFullYear();
}

export function getUniqueYears(items) {
  const years = [...new Set((items || []).map((item) => getYear(item.date)))];
  return years.sort((a, b) => b - a);
}

export function formatDate(isoDate) {
  const date = new Date(isoDate);
  return date.toLocaleDateString("en-AU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatTime(isoDate) {
  const date = new Date(isoDate);
  return date.toLocaleTimeString("en-AU", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function formatCurrency(value) {
  return typeof value === "number" ? `$${value.toFixed(3)}` : "—";
}

export function formatNumber(value) {
  return typeof value === "number" ? value.toLocaleString("en-AU") : "—";
}

export function formatPercent(value) {
  if (typeof value !== "number") return "—";
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}
