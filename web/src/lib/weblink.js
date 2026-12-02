import "server-only";
import { quoteTtlSeconds } from "./marketHours";

// WebLink, the ASX data provider behind the share price and announcements.
// Server only: WebLink sends no CORS headers and the account URL should stay
// out of the public bundle, so Freestyle blocks call these functions while
// rendering on the server.
//
// Base URL: https://wcsecure.weblink.com.au/Clients/EnvironmentalClean
//
// Endpoints used, all JSON:
//   /pricejson.aspx     → { quote: [ {...} ] }   last price and movement
//   /quotejson.aspx     → [ {...} ]               full quote (404 on ECT's
//                                                 account, so getQuote falls
//                                                 back to pricejson)
//   /headlinejson.aspx  → { WebLinkHeadlineData: { totalHeadlines,
//                           totalPages, pageNumber, oldestYear, latestYear,
//                           headlines: [...] } }
//
// Field spellings vary between WebLink accounts (ECT's headline rows say
// `marketSensitive`, others `marketsensitive`), so the mappers accept both.
// headlinejson nests everything one level deeper, under WebLinkHeadlineData,
// than the other endpoints do.

const BASE = process.env.WEBLINK_BASE_URL;

export const isConfigured = () => Boolean(BASE);

const get = async (path, revalidate) => {
  if (!BASE) throw new Error("WEBLINK_BASE_URL is not configured");
  const res = await fetch(`${BASE}${path}`, { next: { revalidate } });
  if (!res.ok) throw new Error(`WebLink ${res.status} on ${path}`);
  return res.json();
};

/* ------------------------------------------------------------------ */
/* Announcement categories — WebLink's own numbering.                  */
/*                                                                     */
/* These replace the headline regexes the reports and presentations    */
/* pages were using. Matching /quarterly.*report/i against a headline  */
/* was always a guess; the provider already classifies every lodgement */
/* and will keep doing so for announcements nobody has thought of yet. */
/* ------------------------------------------------------------------ */

export const CATEGORY = {
  ALL: 0,
  ANNUAL_REPORTS: 1,
  QUARTERLY_REPORTS: 2,
  AGM: 3,
  PRESENTATIONS: 4,
  OTHERS: 5,
  ANNUAL_HALF_YEAR: 6,
  HALF_YEAR: 7,
  FINANCIAL_REPORTS: 8,
  DIVIDENDS: 9,
  ISSUED_CAPITAL: 10,
  STOCK_EXCHANGE: 11,
  NTA: 13,
  CORPORATE_GOVERNANCE: 14,
  ANNUAL_HALF_QUARTERLY: 16,
  ESG: 17,
  APPENDIX_4G: 18,
  NOTICE_OF_MEETING: 20,
};

/* ------------------------------------------------------------------ */
/* Mapping — WebLink's field names onto the shapes our components use. */
/* Everything downstream of here speaks OUR contract, so swapping      */
/* provider is a change to this file and nothing else.                 */
/* ------------------------------------------------------------------ */

const num = (v) => {
  const n = typeof v === "string" ? Number(v.replace(/[^0-9.\-]/g, "")) : v;
  return Number.isFinite(n) ? n : null;
};

/* ------------------------------------------------------------------ */
/* Dates — WebLink speaks Sydney wall-clock, in two separate strings.   */
/* ------------------------------------------------------------------ */

// Every timestamp WebLink returns is exchange local time, split across a date
// and a time field, in one of two shapes depending on the account:
//
//   compact (ECT, all endpoints) → "20260817" + "130419"
//   day-first display form    → "17/08/2026" + "13:04"
//
// Neither survives `new Date` directly: the compact form parses as Invalid
// Date (which is what made the previous version throw a RangeError and fail
// the quote route outright), and the day-first form is read month-first.
// Recombining into one real ISO instant is what lets lists sort reliably,
// rather than sorting formatted strings.

const SYDNEY = "Australia/Sydney";

// What UTC offset (in minutes) Sydney was on at a given instant. Sydney is
// +10:00 in winter and +11:00 under daylight saving, so a hardcoded +10:00
// would mis-stamp roughly half the year's announcements by an hour — enough to
// push an early-morning lodgement onto the previous day.
const sydneyOffsetMinutes = (instantMs) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: SYDNEY,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(instantMs));
  const f = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const asIfUtc = Date.UTC(
    +f.year,
    +f.month - 1,
    +f.day,
    +f.hour % 24,
    +f.minute,
    +f.second,
  );
  return (asIfUtc - instantMs) / 60000;
};

// Sydney wall-clock → UTC instant. Two passes: guess the offset by reading the
// wall-clock as if it were UTC, then re-check it at the corrected instant,
// which settles the two changeover days each year.
const sydneyToUtc = (y, mo, d, h, mi, s) => {
  const naive = Date.UTC(y, mo - 1, d, h, mi, s);
  const firstPass = naive - sydneyOffsetMinutes(naive) * 60000;
  return naive - sydneyOffsetMinutes(firstPass) * 60000;
};

// → [year, month, day], or null if the value is neither shape.
const parseDateParts = (value) => {
  const s = String(value ?? "").trim();
  const compact = /^(\d{4})(\d{2})(\d{2})$/.exec(s);
  if (compact) return [+compact[1], +compact[2], +compact[3]];
  const parts = s.split(/[/-]/);
  if (parts.length !== 3 || parts.some((p) => !/^\d+$/.test(p))) return null;
  // "2026-08-17" leads with the year; "17/08/2026" trails it.
  const [d, m, y] = parts[0].length === 4 ? [parts[2], parts[1], parts[0]] : parts;
  return [+(y.length === 2 ? `20${y}` : y), +m, +d];
};

// "130419" | "13:04:19" | "13:04" | "" → [h, m, s]
const parseTimeParts = (value) => {
  const digits = String(value ?? "")
    .replace(/\D/g, "")
    .padEnd(6, "0");
  return [+digits.slice(0, 2), +digits.slice(2, 4), +digits.slice(4, 6)];
};

const toIso = (date, time) => {
  const d = parseDateParts(date);
  if (!d) return null;
  const t = parseTimeParts(time);
  const ms = sydneyToUtc(d[0], d[1], d[2], t[0], t[1], t[2]);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null;
};

export const mapAnnouncement = (raw) => ({
  sendGuid: String(raw.headlineid ?? raw.sendGuid ?? raw.HeadlineText),
  headline: raw.HeadlineText ?? raw.headline ?? "",
  date: toIso(raw.date ?? raw.formattedDate, raw.time ?? raw.formattedTime),
  // `marketsensitive` is lowercase in headlinejson. Spelling it the camelCase
  // way silently marked every announcement as not price sensitive.
  priceSensitive: Boolean(
    raw.marketsensitive ?? raw.marketSensitive ?? raw.priceSensitive,
  ),
  // Already an absolute URL from WebLink.
  localPath: raw.pdfLink ?? raw.localPath ?? null,
  category: raw.categoryName ?? raw.category ?? null,
});

export const mapMarketData = (raw = {}) => ({
  ticker: raw.symbol ? `ASX: ${raw.symbol}` : null,
  last: num(raw.lastprice),
  movement: num(raw.movement),
  movementPercent: num(raw.movementPercent),
  open: num(raw.open),
  high: num(raw.high),
  low: num(raw.low),
  volume: num(raw.volume),
  high52Week: num(raw.oneYearHigh),
  low52Week: num(raw.oneYearLow),
  marketCap: num(raw.marketCap),
  prevClose: num(raw.prevClose),
  // quotejson calls them date/time; pricejson calls them tradeddate/tradedtime.
  updated: toIso(raw.date ?? raw.tradeddate, raw.time ?? raw.tradedtime),
});

/* ------------------------------------------------------------------ */
/* Public server API                                                   */
/* ------------------------------------------------------------------ */

export async function getQuote() {
  // Cached to the exchange's clock rather than a constant — see marketHours.js.
  // Not every WebLink account has the full quote endpoint: ECT's returns a
  // 404 page for quotejson, so fall back to pricejson (last price, movement
  // and trade time only).
  let data;
  try {
    data = await get("/quotejson.aspx", quoteTtlSeconds());
  } catch {
    data = await get("/pricejson.aspx", quoteTtlSeconds());
  }
  const row = Array.isArray(data) ? data[0] : data?.quote?.[0] || data;
  return row ? mapMarketData(row) : null;
}

/* ------------------------------------------------------------------ */
/* Downsampling — MAX is 5,809 daily points (822KB) back to May 2004.  */
/* ------------------------------------------------------------------ */

// WebLink caps a page at 200 however large a headlinesPerPage you ask for, so
// reaching the whole archive means paging (`all: true`).
const PAGE_CAP = 200;

export async function getHeadlines({
  page = 1,
  perPage = PAGE_CAP,
  category = CATEGORY.ALL,
  year,
  sensitive,
  all = false,
} = {}) {
  const buildParams = (pageNumber) => {
    const params = new URLSearchParams({
      headlinesPerPage: String(Math.min(perPage, PAGE_CAP)),
      pageNumber: String(pageNumber),
      category: String(category),
    });
    if (year) params.set("year", String(year));
    if (sensitive === true || sensitive === false) {
      params.set("sensitive", String(sensitive));
    }
    return params;
  };

  const fetchPage = async (n) => {
    const raw = await get(`/headlinejson.aspx?${buildParams(n)}`, 300);
    return raw?.WebLinkHeadlineData ?? raw ?? {};
  };

  const first = await fetchPage(page);

  if (all && (first.totalPages ?? 1) > 1) {
    // Pages 2..N in parallel. Each is a distinct URL so Next caches them
    // individually, and a revalidate only re-fetches what actually expired.
    const rest = await Promise.all(
      Array.from({ length: first.totalPages - 1 }, (_, i) => fetchPage(i + 2)),
    );
    const headlines = [first, ...rest].flatMap((d) => d.headlines || []);
    return {
      total: first.totalHeadlines ?? headlines.length,
      totalPages: 1,
      oldestYear: first.oldestYear ?? null,
      latestYear: first.latestYear ?? null,
      items: headlines.map(mapAnnouncement),
    };
  }

  // Already unwrapped by fetchPage — this endpoint nests its payload one level
  // deeper than the others, under WebLinkHeadlineData.
  return {
    total: first.totalHeadlines ?? 0,
    totalPages: first.totalPages ?? 1,
    oldestYear: first.oldestYear ?? null,
    latestYear: first.latestYear ?? null,
    items: (first.headlines || []).map(mapAnnouncement),
  };
}
