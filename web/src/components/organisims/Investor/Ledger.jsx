"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// The investor ledger — announcements, reports and presentations all share it.
//
// WHY NOT A TABLE. A table is for comparing values down columns. Nobody
// compares announcement times to each other; they scan for a date, read a
// headline, and open a PDF. So this is a list of RECORDS, and the structure
// says so: the date is a typographic spine on the left rather than the first
// cell of five, and the row is one link rather than a row containing a link.
//
// Price sensitivity is a property of the record, not a field to compare, so it
// is a Yellow Cake bar on the record's edge instead of a "Yes" in a Sensitive
// column. Yellow Cake is the brand accent and, not incidentally, the product.
// The bar carries the signal rather than the words: at #d4d501 the accent has
// a relative luminance of about 0.61 and is unreadable as text on white, which
// is the same reason readableInk() exists in the Freestyle tokens.
//
// Figures are set in the data face. See src/lib/fonts.js — a column of
// proportional dates and times does not align, and this is a page people read
// by scanning down.

const RULE = "border-t border-brand-accent-alt/40";
const DAY =
  "font-heading text-[26px] font-bold leading-none tabular-nums text-brand-primary-dark";
const MONTH =
  "font-heading text-[11px] font-semibold uppercase leading-none tracking-[0.18em] text-brand-primary";
const YEAR =
  "font-body text-[11px] leading-none tabular-nums text-brand-primary-dark/45";
const META =
  "font-body text-[13px] leading-[18px] tabular-nums text-brand-primary-dark/60";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

// Lodgement date AND time are both rendered in the market's own timezone, not
// the reader's: an ASX lodgement only means something next to the exchange it
// happened on. Same rule as the Investor Centre panel on the home page.
//
// Taking the date from the reader's clock while taking the time from Sydney's
// put the two out of step. It looks fine from Australia, but from the Americas
// a 09:00 Sydney lodgement is still the previous evening, so every row read a
// day early with a Sydney time sitting next to it.
//
// The zone label is read off the same format rather than hardcoded, because
// Sydney is AEDT for roughly five months of the year and every summer
// announcement was captioned AEST.
const sydneyParts = (iso) =>
  Object.fromEntries(
    new Intl.DateTimeFormat("en-AU", {
      timeZone: "Australia/Sydney",
      hour12: false,
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    })
      .formatToParts(new Date(iso))
      .map((p) => [p.type, p.value]),
  );

const stamp = (parts) => `${parts.hour}.${parts.minute} ${parts.timeZoneName}`;

// The year filter has to agree with the year printed on the row, so it reads
// the exchange's calendar too rather than the reader's.
const sydneyYear = (iso) => Number(sydneyParts(iso).year);

const DownloadMark = () => (
  <span
    aria-hidden
    className="mt-1 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand-primary/40 text-brand-primary transition-all group-hover:border-brand-primary group-hover:bg-brand-primary group-hover:text-white sm:inline-flex"
  >
    <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4">
      <path
        d="M8 1v10M4 7.5 8 11.5l4-4M2 14.5h12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </span>
);

const Record = ({ item, href, noteMissing }) => {
  const d = sydneyParts(item.date);
  const body = (
    <>
      {item.priceSensitive && (
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 w-[3px] bg-brand-accent"
        />
      )}
      <span className="flex w-[52px] shrink-0 flex-col gap-1.5 pt-1">
        <span className={DAY}>{d.day}</span>
        <span className={MONTH}>{MONTHS[Number(d.month) - 1]}</span>
        <span className={YEAR}>{d.year}</span>
      </span>

      <span className="min-w-0 flex-1">
        <span className="font-heading block text-[17px] font-semibold leading-[24px] text-brand-primary-dark transition-colors group-hover:text-brand-primary">
          {item.headline}
        </span>
        <span className={cn(META, "mt-1.5 block")}>
          {stamp(d)}
          {item.category && (
            <>
              <span className="px-1.5 text-brand-primary-dark/30">/</span>
              <span>{item.category}</span>
            </>
          )}
          {item.priceSensitive && (
            <>
              <span className="px-1.5 text-brand-primary-dark/30">/</span>
              <span className="font-medium text-brand-primary-dark/80">
                Price sensitive
              </span>
            </>
          )}
          {!href && noteMissing && (
            <>
              <span className="px-1.5 text-brand-primary-dark/30">/</span>
              <span className="italic">Document not yet available</span>
            </>
          )}
        </span>
      </span>

      <DownloadMark />
    </>
  );

  const shell = "group relative flex items-start gap-5 py-6 pl-5 pr-1";

  // No link when the provider has not supplied a path yet — a dead link is
  // worse than plain text, and the meta line says why it is inert.
  return (
    <li className={RULE}>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(shell, "transition-colors hover:bg-brand-sand/60")}
        >
          {body}
        </a>
      ) : (
        <div className={cn(shell, "opacity-70")}>{body}</div>
      )}
    </li>
  );
};

const PAGE = 20;

const Ledger = ({
  items = [],
  hrefFor,
  searchLabel = "Search announcements",
  emptyLabel = "No announcements match that search.",
  showSensitiveFilter = true,
  // Reports and presentations carry a derived `category` (Quarterly, Annual,
  // Corporate…). Where they do, it becomes a second rail under the years —
  // two rails read as one filter bar, where a rail plus a select would read
  // as two different mechanisms doing the same job.
  showCategories = false,
}) => {
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("all");
  const [category, setCategory] = useState("all");
  const [sensitiveOnly, setSensitiveOnly] = useState(false);
  const [shown, setShown] = useState(PAGE);

  const years = useMemo(
    () =>
      [...new Set(items.map((i) => sydneyYear(i.date)))].sort((a, b) => b - a),
    [items],
  );

  const categories = useMemo(
    () =>
      showCategories
        ? [...new Set(items.map((i) => i.category).filter(Boolean))].sort()
        : [],
    [items, showCategories],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((i) => (year === "all" ? true : sydneyYear(i.date) === year))
      .filter((i) => (category === "all" ? true : i.category === category))
      .filter((i) => (sensitiveOnly ? i.priceSensitive : true))
      .filter((i) => (q ? (i.headline || "").toLowerCase().includes(q) : true))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [items, query, year, category, sensitiveOnly]);

  // True once at least one record has a file, i.e. the provider is live.
  const someLinked = useMemo(
    () => items.some((i) => Boolean(hrefFor?.(i))),
    [items, hrefFor],
  );

  const reset = (fn) => (value) => {
    fn(value);
    setShown(PAGE);
  };

  return (
    <div>
      {/* Years are a rail, not a select. The archive IS chronological, so the
          years are navigation rather than an arbitrary filter, and a rail
          shows how far back the record goes without being opened. */}
      {/* Rail and controls stack on a phone and sit side by side from lg,
          where the rail takes the slack (min-w-0 so it can actually shrink
          rather than pushing the search off the end). */}
      <div
        className={cn(
          RULE,
          "flex flex-col gap-3 pb-4 pt-5 lg:flex-row lg:items-center lg:gap-6",
        )}
      >
        <ScrollRail signature={years.join()} className="lg:flex-1">
          <YearTab active={year === "all"} onClick={() => reset(setYear)("all")}>
            All
          </YearTab>
          {years.map((y) => (
            <YearTab key={y} active={year === y} onClick={() => reset(setYear)(y)}>
              {y}
            </YearTab>
          ))}
        </ScrollRail>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {showSensitiveFilter && (
            // One toggle, not three pills: "non-sensitive only" is a filter
            // nobody has ever wanted.
            <label className="flex cursor-pointer items-center gap-2 text-[13px] text-brand-primary-dark/70">
              <input
                type="checkbox"
                checked={sensitiveOnly}
                onChange={(e) => reset(setSensitiveOnly)(e.target.checked)}
                className="h-4 w-4 accent-brand-primary"
              />
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden className="h-3 w-[3px] bg-brand-accent" />
                Price sensitive only
              </span>
            </label>
          )}
          <input
            type="search"
            value={query}
            onChange={(e) => reset(setQuery)(e.target.value)}
            placeholder={searchLabel}
            aria-label={searchLabel}
            className="font-body w-full rounded-full border border-brand-primary-dark/15 bg-white px-4 py-2 text-[13px] text-brand-primary-dark placeholder:text-brand-primary-dark/40 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/25 sm:w-64"
          />
        </div>
      </div>

      {categories.length > 1 && (
        <ScrollRail signature={categories.join()} className="py-3">
          <YearTab active={category === "all"} onClick={() => reset(setCategory)("all")}>
            All types
          </YearTab>
          {categories.map((c) => (
            <YearTab
              key={c}
              active={category === c}
              onClick={() => reset(setCategory)(c)}
            >
              {c}
            </YearTab>
          ))}
        </ScrollRail>
      )}

      {filtered.length === 0 ? (
        <p className={cn(RULE, "py-14 text-center font-body text-[16px] text-brand-primary-dark/60")}>
          {emptyLabel}
        </p>
      ) : (
        <>
          <ul>
            {filtered.slice(0, shown).map((item, i) => (
              <Record
                key={item.sendGuid || `${item.date}-${i}`}
                item={item}
                href={hrefFor?.(item)}
                noteMissing={someLinked}
              />
            ))}
          </ul>

          <div className={cn(RULE, "flex items-center justify-between gap-4 pt-6")}>
            <p className={META}>
              {Math.min(shown, filtered.length)} of {filtered.length}
            </p>
            {/* Show more, not page numbers: page 4 of a date-ordered archive
                means nothing to anyone. */}
            {shown < filtered.length && (
              <button
                type="button"
                onClick={() => setShown((n) => n + PAGE)}
                className="font-heading rounded-full border-2 border-brand-primary px-6 py-2 text-[15px] font-semibold text-brand-primary transition-colors hover:bg-brand-primary hover:text-white"
              >
                Show more
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

// The active year is marked with a Yellow Cake underline rather than a filled
// pill, so the rail stays a line of type and the accent appears once.
// A rail that scrolls sideways instead of wrapping.
//
// The archive reaches back to 2004, so the year rail is 24 tabs and wrapped
// onto a second row on desktop and three or four on a phone — which buried the
// list and made the filter bar the tallest thing on the page. One line that
// scrolls keeps the rail reading as navigation.
//
// The scrollbar is hidden because a visible one under six tabs looks broken;
// the fades are what say "there is more this way", and they only appear on the
// side that actually has more, so a rail that fits shows neither.
//
// `signature` re-measures when the tab set changes. The container's own box
// does not resize when its contents do, so a ResizeObserver alone would miss
// it — reports and presentations swap their category rails as filters change.
const ScrollRail = ({ children, signature, className }) => {
  const scroller = useRef(null);
  const [edge, setEdge] = useState({ start: false, end: false });

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth;
      // 1px of slack: sub-pixel widths mean scrollLeft rarely hits max exactly.
      setEdge({ start: el.scrollLeft > 1, end: el.scrollLeft < max - 1 });
    };
    // Fires once on observe, which is what does the initial measure — calling
    // it here instead would be a setState in the effect body.
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [signature]);

  return (
    <div className={cn("relative min-w-0", className)}>
      <div
        ref={scroller}
        className="flex items-center gap-x-1 overflow-x-auto overscroll-x-contain [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      {/* Sized to a tab's horizontal padding so a half-covered tab still reads. */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-white to-transparent transition-opacity duration-200",
          edge.start ? "opacity-100" : "opacity-0",
        )}
      />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent transition-opacity duration-200",
          edge.end ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
};

const YearTab = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={cn(
      // shrink-0 + nowrap: inside a scrolling rail the default is to compress
      // tabs to fit, which is exactly what the rail exists to avoid.
      "font-heading relative shrink-0 whitespace-nowrap px-3 py-1.5 text-[14px] font-medium transition-colors",
      active
        ? "text-brand-primary-dark"
        : "text-brand-primary-dark/45 hover:text-brand-primary",
    )}
  >
    {children}
    {active && (
      // bottom-0, not -bottom-px: `overflow-x: auto` on the rail makes
      // overflow-y `auto` too, which clipped a marker sitting outside the box.
      <span aria-hidden className="absolute inset-x-3 bottom-0 h-[3px] bg-brand-accent" />
    )}
  </button>
);

export default Ledger;
