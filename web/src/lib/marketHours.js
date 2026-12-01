// ASX trading session.
//
// Shared by the server (how long to cache a quote) and the browser (whether to
// keep polling, and what to tell the reader). No "server-only" import: both
// sides need the same answer, and it is derived purely from the clock.
//
// The exchange's day, in Sydney time:
//
//   07:00–10:00  pre-open       orders accepted, no trading
//   10:00–16:00  open           normal trading (staggered open by ticker over
//                               the first ten minutes, which nothing here
//                               needs to model)
//   16:00–16:12  closing        closing single price auction
//   16:12–07:00  closed
//
// Weekends are closed. Public holidays are NOT hardcoded: an exchange holiday
// calendar goes stale silently and wrongly, and there is a better signal to
// hand — see isStale() below, which asks the data itself.

const SYDNEY = "Australia/Sydney";

// Sydney's own wall clock for a given instant, as numbers.
const sydneyNow = (now = new Date()) => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: SYDNEY,
      hour12: false,
      weekday: "short",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
      .formatToParts(now)
      .map((x) => [x.type, x.value]),
  );
  return {
    weekday: p.weekday,
    date: `${p.year}-${p.month}-${p.day}`,
    // "24" appears at midnight under hour12:false in some engines.
    minutes: (Number(p.hour) % 24) * 60 + Number(p.minute),
  };
};

const OPEN = 10 * 60;
const CLOSE = 16 * 60;
const CLOSING_AUCTION_END = 16 * 60 + 12;
const PRE_OPEN = 7 * 60;

export const MARKET_STATE = {
  PRE_OPEN: "pre-open",
  OPEN: "open",
  CLOSING: "closing",
  CLOSED: "closed",
};

export function getMarketSession(now = new Date()) {
  const { weekday, date, minutes } = sydneyNow(now);
  const weekend = weekday === "Sat" || weekday === "Sun";

  const state = weekend
    ? MARKET_STATE.CLOSED
    : minutes >= OPEN && minutes < CLOSE
      ? MARKET_STATE.OPEN
      : minutes >= CLOSE && minutes < CLOSING_AUCTION_END
        ? MARKET_STATE.CLOSING
        : minutes >= PRE_OPEN && minutes < OPEN
          ? MARKET_STATE.PRE_OPEN
          : MARKET_STATE.CLOSED;

  return { state, tradingDay: date, weekend };
}

// Prices only move while the market is trading, so anything else is a cache
// hint rather than a real refresh rate. Polling a closed exchange every minute
// just bills the provider for the same number 600 times over.
export function quoteTtlSeconds(now = new Date()) {
  const { state } = getMarketSession(now);
  if (state === MARKET_STATE.OPEN || state === MARKET_STATE.CLOSING) return 60;
  if (state === MARKET_STATE.PRE_OPEN) return 300;
  return 900;
}

// Whether a quote's own traded date is behind the current trading day. This is
// what covers public holidays without a calendar to maintain: on Anzac Day the
// clock says Friday 11am, but the feed is still showing Thursday's last trade,
// and that disagreement is the honest signal that nothing is trading.
export function isStale(updatedIso, now = new Date()) {
  if (!updatedIso) return false;
  // sydneyNow() calls this field `date`; it is getMarketSession() that renames
  // it to tradingDay on the way out.
  const { date: tradingDay } = sydneyNow(now);
  const quoteDay = new Intl.DateTimeFormat("en-CA", {
    timeZone: SYDNEY,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(updatedIso));
  return quoteDay !== tradingDay;
}

// What to show the reader. A session that says "open" while the feed is a day
// behind is a holiday, so the data wins over the clock.
export function describeSession(updatedIso, now = new Date()) {
  const { state } = getMarketSession(now);
  const stale = isStale(updatedIso, now);
  const trading = state === MARKET_STATE.OPEN || state === MARKET_STATE.CLOSING;

  if (trading && !stale) {
    return {
      live: true,
      label: state === MARKET_STATE.CLOSING ? "Closing auction" : "Market open",
    };
  }
  if (state === MARKET_STATE.PRE_OPEN && !stale) {
    return { live: false, label: "Pre-open" };
  }
  return { live: false, label: "Market closed" };
}
