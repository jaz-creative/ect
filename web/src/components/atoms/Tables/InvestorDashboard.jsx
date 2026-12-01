"use client";

import { useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  fetchAnnouncements,
  fetchChartData,
  fetchMarketData,
  formatCurrency,
  formatNumber,
  formatPercent,
  getAnnouncementPdfUrl,
} from "@/lib/marketData";
import { MARKET_STATE, describeSession, getMarketSession } from "@/lib/marketHours";

// Investor dashboard.
//
// What went: three white cards with drop shadows, a canvas chart filled with a
// peach gradient that appears nowhere else in the brand, a "Share Price
// Summary" label/value table, and a tooltip that read "ASX: ASX: PEN".
//
// The price is the thesis of this page, so it is set once and set large, in
// the data face, with the movement beside it. Everything else is support: the
// chart is a shape, not a centrepiece, and the session figures sit in the same
// hairline grid used on the contact page and digital media.
//
// The chart is SVG rather than canvas. It scales without device-pixel-ratio
// juggling, stays crisp at any width, and can carry a text description for
// anyone not reading it visually — which a canvas cannot.

// 1D is the intraday session off the 5-minute feed; MAX reaches back to the
// 2004 listing. WebLink thins the interval as the window widens (5-minute →
// daily → weekly → monthly), so every one of these is a sensible point count
// without the chart having to ask for anything different.
const PERIODS = [
  { value: "1d", label: "1D" },
  { value: "1w", label: "1W" },
  { value: "1m", label: "1M" },
  { value: "1q", label: "1Q" },
  { value: "1y", label: "1Y" },
  { value: "5y", label: "5Y" },
  { value: "max", label: "MAX" },
];

// An intraday point wants a clock time against it; anything daily or coarser
// wants a date. Same reason the axis labels differ between 1D and MAX.
const isIntraday = (interval) => interval === "1min" || interval === "5min";

const pointLabel = (point, interval) => {
  const when = new Date(point.at || point.date);
  if (Number.isNaN(when.getTime())) return point.date || "";
  return when.toLocaleString("en-AU", {
    timeZone: "Australia/Sydney",
    ...(isIntraday(interval)
      ? { hour: "2-digit", minute: "2-digit", hour12: false }
      : { day: "2-digit", month: "short", year: "numeric" }),
  });
};

const LABEL =
  "font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-primary-dark/50";
const FIGURE =
  "font-heading text-[19px] font-semibold leading-none tabular-nums text-brand-primary-dark";

/* ------------------------------------------------------------------ */

const PriceChart = ({ points, interval, rising }) => {
  const gradientId = useId();
  const [hover, setHover] = useState(null);
  const W = 1000;
  const H = 280;

  const geometry = useMemo(() => {
    const clean = (points || []).filter((p) => Number.isFinite(p.close));
    if (clean.length < 2) return null;

    const closes = clean.map((p) => p.close);
    const min = Math.min(...closes);
    const max = Math.max(...closes);
    // A flat series would divide by zero and collapse the line onto an edge;
    // giving it a nominal range parks it mid-height instead.
    const range = max - min || max || 1;
    const pad = range * 0.12;
    // Floored at zero: over a long window the range dwarfs the low, and the
    // padding pushed the axis into negative territory — MAX was labelling its
    // baseline -$8.551, which is not a price a share can trade at.
    const lo = Math.max(0, min - pad);
    const hi = max + pad;

    const x = (i) => (i / (clean.length - 1)) * W;
    const y = (v) => H - ((v - lo) / (hi - lo)) * H;

    const line = clean.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.close).toFixed(1)}`).join("");
    return {
      clean,
      line,
      area: `${line}L${W},${H}L0,${H}Z`,
      lo,
      hi,
      x,
      y,
      first: clean[0],
      last: clean[clean.length - 1],
      ticks: [hi, (hi + lo) / 2, lo],
    };
  }, [points]);

  // The pointer is tracked in the SVG's own coordinate space rather than
  // pixels, because preserveAspectRatio="none" stretches x and y by different
  // factors — reading clientX against the element's width would drift further
  // from the cursor the wider the chart got.
  const track = (event) => {
    if (!geometry) return;
    const box = event.currentTarget.getBoundingClientRect();
    if (!box.width) return;
    const ratio = (event.clientX - box.left) / box.width;
    const i = Math.round(ratio * (geometry.clean.length - 1));
    setHover(Math.min(Math.max(i, 0), geometry.clean.length - 1));
  };

  if (!geometry) {
    return (
      <div className="flex h-[220px] items-center justify-center border-y border-brand-accent-alt/40">
        <p className="font-body text-[15px] text-brand-primary-dark/50">
          Price history isn&apos;t available yet.
        </p>
      </div>
    );
  }

  const stroke = rising ? "var(--color-brand-accent-alt)" : "var(--color-brand-primary)";

  const active = hover == null ? null : geometry.clean[hover];

  return (
    <figure className="relative">
      {/* Readout. Reserved space whether or not anything is hovered, so the
          chart doesn't jump down the page as the pointer crosses it. */}
      <figcaption className="font-body mb-2 flex h-5 items-center gap-2 text-[13px] tabular-nums">
        {active ? (
          <>
            <span className="font-heading font-semibold text-brand-primary-dark">
              {formatCurrency(active.close)}
            </span>
            <span className="text-brand-primary-dark/50">
              {pointLabel(active, interval)}
            </span>
          </>
        ) : (
          <span className="text-brand-primary-dark/40">
            {isIntraday(interval)
              ? "Hover the chart for a time and price"
              : "Hover the chart for a date and price"}
          </span>
        )}
      </figcaption>

      <div className="flex">
        <div
          className="relative h-[200px] w-full touch-none lg:h-[280px]"
          onMouseMove={track}
          onMouseLeave={() => setHover(null)}
          onPointerDown={track}
        >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="h-full w-full"
            role="img"
            aria-label={`Share price from ${geometry.first.date} to ${geometry.last.date}, ranging between ${formatCurrency(geometry.lo)} and ${formatCurrency(geometry.hi)}.`}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={stroke} stopOpacity="0.18" />
                <stop offset="100%" stopColor={stroke} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={geometry.area} fill={`url(#${gradientId})`} />
            <path
              d={geometry.line}
              fill="none"
              stroke={stroke}
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {active && (
              // A vertical line survives the non-uniform scale unchanged. The
              // marker dot does not, which is why it sits outside the SVG.
              <line
                aria-hidden
                x1={geometry.x(hover)}
                y1="0"
                x2={geometry.x(hover)}
                y2={H}
                stroke="currentColor"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                className="text-brand-primary-dark/25"
              />
            )}
          </svg>

          {active && (
            <span
              aria-hidden
              className="pointer-events-none absolute h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white"
              style={{
                left: `${(hover / (geometry.clean.length - 1)) * 100}%`,
                top: `${(geometry.y(active.close) / H) * 100}%`,
                backgroundColor: stroke,
              }}
            />
          )}
        </div>

        {/* Axis labels sit outside the stretched SVG so the type is never
            distorted by preserveAspectRatio="none". */}
        <div className="flex w-14 shrink-0 flex-col justify-between py-0 pl-3 text-right">
          {geometry.ticks.map((t) => (
            <span key={t} className="font-body text-[11px] tabular-nums text-brand-primary-dark/45">
              {formatCurrency(t)}
            </span>
          ))}
        </div>
      </div>

      {/* Time axis. Three marks is enough to anchor the span without the
          crowding a full axis brings at 1D resolution. */}
      <div className="font-body mt-2 flex justify-between pr-14 text-[11px] tabular-nums text-brand-primary-dark/45">
        <span>{pointLabel(geometry.first, interval)}</span>
        <span className="hidden sm:inline">
          {pointLabel(geometry.clean[Math.floor(geometry.clean.length / 2)], interval)}
        </span>
        <span>{pointLabel(geometry.last, interval)}</span>
      </div>
    </figure>
  );
};

/* ------------------------------------------------------------------ */

const Stat = ({ label, children }) => (
  <div className="bg-white px-5 py-4">
    <p className={LABEL}>{label}</p>
    <p className={cn(FIGURE, "mt-2")}>{children}</p>
  </div>
);

// While the ASX is trading the quote is worth re-asking for; once it has
// closed the number cannot change until 10am Sydney the next weekday, so
// polling it is just noise. The route caches on the same rule.
const POLL_MS = 60_000;

export function InvestorDashboard() {
  const [market, setMarket] = useState(null);
  const [series, setSeries] = useState({ interval: null, points: [] });
  const [news, setNews] = useState([]);
  const [period, setPeriod] = useState("1y");

  useEffect(() => {
    // Five rows, so one page rather than the whole archive.
    fetchAnnouncements({ limit: 200 })
      .then((items) =>
        setNews(
          [...items].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5),
        ),
      )
      .catch(console.error);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let timer;

    const tick = async () => {
      try {
        const quote = await fetchMarketData();
        if (cancelled) return;
        setMarket(quote);
        // Rescheduled after each response rather than on a fixed interval, so
        // the page stops polling by itself the moment the market closes under
        // someone who left the tab open.
        const { state } = getMarketSession();
        if (state === MARKET_STATE.OPEN || state === MARKET_STATE.CLOSING) {
          timer = setTimeout(tick, POLL_MS);
        }
      } catch (err) {
        console.error(err);
      }
    };

    tick();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchChartData(period)
      .then((data) => !cancelled && setSeries(data))
      .catch(console.error);
    return () => {
      cancelled = true;
    };
  }, [period]);

  const rising = (market?.movementPercent ?? 0) >= 0;
  const session = describeSession(market?.updated);

  return (
    <div className="w-full">
      {/* ── Price ─────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-brand-accent-alt/40 pb-8">
        <div>
          {/* `ticker` already carries the "ASX: " prefix from the provider
              mapping, which is why the old tooltip read "ASX: ASX: PEN". */}
          <p className="font-heading text-[13px] font-semibold uppercase tracking-[0.18em] text-brand-primary">
            {market?.ticker || "ASX: PEN"}
          </p>
          <div className="mt-3 flex flex-wrap items-baseline gap-4">
            <span className="font-heading text-[52px] font-bold leading-none tabular-nums text-brand-primary-dark lg:text-[68px]">
              {market ? formatCurrency(market.last) : "—"}
            </span>
            {market?.movementPercent != null && (
              <span
                className={cn(
                  "font-heading inline-flex items-baseline gap-1.5 text-[18px] font-semibold tabular-nums",
                  rising ? "text-brand-accent-alt" : "text-brand-primary",
                )}
              >
                <span aria-hidden>{rising ? "▲" : "▼"}</span>
                {formatPercent(market.movementPercent)}
                {market.movement != null && (
                  <span className="text-brand-primary-dark/45">
                    ({formatCurrency(Math.abs(market.movement))})
                  </span>
                )}
              </span>
            )}
          </div>
          {/* Rendered only once the quote has landed, which keeps it out of
              the server pass — the session is a function of the clock, and a
              server and a browser a minute apart would disagree at the open. */}
          {market?.updated && (
            <p className="font-body mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] tabular-nums text-brand-primary-dark/50">
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden
                  className={cn(
                    "h-[7px] w-[7px] rounded-full",
                    session.live
                      ? "bg-brand-accent-alt"
                      : "bg-brand-primary-dark/30",
                  )}
                />
                {session.label}
              </span>
              <span aria-hidden className="text-brand-primary-dark/25">/</span>
              Last traded{" "}
              {/* The zone label comes off the format rather than being
                  hardcoded — Sydney runs on AEDT for about five months of the
                  year, which the fixed "AEST" got wrong every summer. */}
              {new Date(market.updated).toLocaleString("en-AU", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
                timeZone: "Australia/Sydney",
                timeZoneName: "short",
              })}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPeriod(p.value)}
              aria-pressed={period === p.value}
              className={cn(
                "font-heading relative px-3 py-1.5 text-[14px] font-medium transition-colors",
                period === p.value
                  ? "text-brand-primary-dark"
                  : "text-brand-primary-dark/45 hover:text-brand-primary",
              )}
            >
              {p.label}
              {period === p.value && (
                <span
                  aria-hidden
                  className="absolute inset-x-3 -bottom-px h-[3px] bg-brand-accent"
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ── Chart ─────────────────────────────────────────────────── */}
      <div className="py-8">
        <PriceChart
          points={series.points}
          interval={series.interval}
          rising={rising}
        />
      </div>

      {/* ── Session ───────────────────────────────────────────────── */}
      <div className="grid gap-px bg-brand-accent-alt/40 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Open">{market ? formatCurrency(market.open) : "—"}</Stat>
        <Stat label="Day range">
          {market ? `${formatCurrency(market.low)} – ${formatCurrency(market.high)}` : "—"}
        </Stat>
        <Stat label="Volume">{market ? formatNumber(market.volume) : "—"}</Stat>
        <Stat label="52 week range">
          {market
            ? `${formatCurrency(market.low52Week)} – ${formatCurrency(market.high52Week)}`
            : "—"}
        </Stat>
      </div>

      {/* ── Latest lodgements ─────────────────────────────────────── */}
      <div className="mt-14">
        <div className="flex items-baseline justify-between gap-4 border-b border-brand-accent-alt/40 pb-4">
          <h2 className="font-heading text-[22px] font-semibold text-brand-primary-dark">
            Latest announcements
          </h2>
          <Link
            href="/investors/announcements"
            className="font-heading text-[14px] font-semibold text-brand-primary hover:underline"
          >
            View all
          </Link>
        </div>
        <ul>
          {news.map((item) => {
            const href = getAnnouncementPdfUrl(item.localPath);
            const inner = (
              <>
                {item.priceSensitive && (
                  <span
                    aria-hidden
                    className="absolute inset-y-0 left-0 w-[3px] bg-brand-accent"
                  />
                )}
                <span className="font-body w-[92px] shrink-0 text-[13px] font-medium tabular-nums text-brand-primary-dark/55">
                  {/* Sydney, not the reader's zone: from the Americas a
                      morning ASX lodgement is still the previous day. */}
                  {new Date(item.date).toLocaleDateString("en-AU", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    timeZone: "Australia/Sydney",
                  })}
                </span>
                <span className="font-heading flex-1 text-[16px] font-semibold leading-[23px] text-brand-primary-dark transition-colors group-hover:text-brand-primary">
                  {item.headline}
                </span>
              </>
            );
            const shell =
              "group relative flex items-baseline gap-5 border-b border-brand-accent-alt/40 py-4 pl-5";
            return (
              <li key={item.sendGuid}>
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(shell, "hover:bg-brand-sand/60")}
                  >
                    {inner}
                  </a>
                ) : (
                  <div className={cn(shell, "opacity-70")}>{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
