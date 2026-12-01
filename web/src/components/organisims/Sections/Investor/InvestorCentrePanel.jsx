"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  fetchAnnouncements,
  fetchMarketData,
  fetchUraniumSpotPrice,
  formatCurrency,
  formatSpotPrice,
  getAnnouncementPdfUrl,
} from "@/lib/marketData";
import { cn } from "@/lib/utils";

// Investor Centre — Figma nodes 32:196–32:206 and 32:16–32:19.
//
// Five tiles butted edge to edge, each rounding only the corners that face
// open space, so the assembly reads as one panel stepping down from its
// heading. A Dark Blue strip behind the row 2 / row 3 seam is what those
// rounded corners reveal — see SeamStrip below.
//
//   ┌────────────┐
//   │ Investor   │                                  ← tab (PEL Blue)
//   │ Centre     │
//   ├────────────┼────────────┬────────────┐
//   │ share      │ spot       │ latest     │        ← PEL / Dark / PEL
//   │ price      │ price      │ preso      │
//   ├────────────┼────────────┴────────────┤
//   │ latest     │ latest announcements    │        ← Dark / Light Blue
//   │ media      │                         │
//   └────────────┴─────────────────────────┘
//
// The tiles are placed explicitly rather than flowing, because the tab
// occupies column one of its own row and the two cells beside it stay empty —
// that step is what puts the heading above the panel instead of inside it.

const ASX_CODE = process.env.NEXT_PUBLIC_ASX_CODE || "PEN";

// The design's link affordance: a right-angle stroke turned 45° CLOCKWISE,
// which lands the corner on the right and the two arms up-left and down-left —
// a ">" chevron. Turned the other way it reads as "^" and points at nothing.
// Same mark on announcements (PEL Blue) and the presentation (white).
const Chevron = ({ className }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    className={cn("h-5 w-5 shrink-0 rotate-45", className)}
    aria-hidden
  >
    <path d="M0 1H14V15" stroke="currentColor" strokeWidth="2" />
  </svg>
);

// The design's 58px tile padding only fits once the columns are wide enough:
// at exactly 1024px a third-width tile has 225px of room and the widest pill
// ("View All Announcements") needs about 230. It steps up at xl instead.
const TILE = "px-8 py-8 lg:px-10 lg:py-10 xl:px-[58px]";

// Row 3 sits deeper than row 2 in the design: 56.77 top / 53.91 bottom,
// against row 2's 36.75 / 41. Stepped at xl, where the 1200px column makes
// a tile exactly the design's 400px — same reasoning as xl:px-[58px] above.
const ROW3_PAD = "xl:pt-[57px] xl:pb-[54px]";

// Figma gap from a tile's label to the content under it: 42.06px.
const LABEL_GAP = "mt-6 xl:mt-[42px]";

const LABEL = "font-heading text-[18px] font-bold uppercase leading-[22px]";
const FIGURE = "font-heading text-[38px] font-extrabold leading-none lg:text-[50px]";
const META = "font-body text-[16px] leading-[22px] text-brand-sand";
// `whitespace-nowrap` because the design's pills are single-line: "View All
// Announcements" is 22 characters in an 18px face and wraps in a third of the
// content column the moment the padding is anything but tight.
const OUTLINE_BUTTON =
  "inline-flex items-center justify-center whitespace-nowrap rounded-full border-2 border-white px-6 py-2.5 font-heading text-[17px] font-bold capitalize text-white transition-colors hover:bg-white hover:text-brand-primary-dark xl:text-[18px]";

// Every rounded corner along the row 2 / row 3 seam needs something behind it
// to reveal, or it cuts a white notch out of the panel. That something is one
// Dark Blue strip running the full width behind the seam. The tiles then just
// butt: no overlaps, no negative margins, no load-bearing z-order, and the
// announcements tile's top-left corner stays visible instead of being buried
// under its neighbour.
//
// 24px tall, straddling the seam, so it covers the 10px radius on both sides.
const SeamStrip = () => (
  <div
    aria-hidden
    className="pointer-events-none relative z-0 hidden lg:col-span-3 lg:col-start-1 lg:row-start-3 lg:block lg:h-0 lg:self-start"
  >
    <div className="absolute inset-x-0 -top-3 h-6 bg-brand-primary-dark" />
  </div>
);

// One tile of the panel. `surface` is the coloured, rounded layer, kept as a
// sibling of the content so the radius can never be clipped by the padding
// box. Below `lg` the tiles stack into a single column, so per-tile rounding
// would notch every seam: only the ends of the stack round there.
const Tile = ({ surface, radius = "lg:rounded-b-[10px]", className, children }) => (
  <div className={cn("relative z-[1]", TILE, className)}>
    <div aria-hidden className={cn("absolute inset-0", radius, surface)} />
    <div className="relative flex h-full flex-col">{children}</div>
  </div>
);

// "13.10 AEST 17/08/2026" — the design's own format. Rendered in the market's
// own timezone rather than the reader's, because a lodgement time only means
// something next to the exchange it happened on.
//
// `timezone` is an override for a non-Sydney source; left unset the label is
// read off the format, which is what keeps it honest across daylight saving —
// Sydney is AEDT for roughly five months a year, and the old hardcoded "AEST"
// default mislabelled every announcement over the summer.
const formatStamp = (iso, timezone, zone = "Australia/Sydney") => {
  if (!iso) return null;
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-AU", {
      timeZone: zone,
      hour12: false,
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    })
      .formatToParts(new Date(iso))
      .map((x) => [x.type, x.value]),
  );
  return `${p.hour}.${p.minute} ${timezone ?? p.timeZoneName} ${p.day}/${p.month}/${p.year}`;
};

// Pinned to the source's own calendar rather than the reader's. Both things
// this formats need it: an ASX lodgement date reads a day early from the
// Americas, and the uranium settlement date arrives as an instant at Sydney
// midnight, so it slips for any viewer to the west — Perth, where Peninsula is
// based, included.
const formatListDate = (iso, zone = "Australia/Sydney") =>
  iso
    ? new Date(iso).toLocaleDateString("en-AU", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: zone,
      })
    : "";

// `latestMedia` arrives as a prop from the server wrapper — see
// InvestorCentreBlock.jsx. Market data is the only thing fetched in the
// browser, because it is the only thing that has to stay fresh after the page
// is cached.
const InvestorCentrePanel = ({ latestMedia = null }) => {
  const [marketData, setMarketData] = useState(null);
  const [spot, setSpot] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [presentation, setPresentation] = useState(null);

  useEffect(() => {
    fetchMarketData().then(setMarketData).catch(console.error);
    fetchUraniumSpotPrice().then(setSpot).catch(console.error);

    // One page, not the whole 2004-onward archive: this tile shows three rows
    // and the newest presentation, and 200 lodgements is over two years of
    // history to find one in.
    fetchAnnouncements({ limit: 200 })
      .then((items = []) => {
        // Newest first, whatever order the provider hands them back in.
        const sorted = [...items].sort(
          (a, b) => new Date(b.date) - new Date(a.date),
        );
        setAnnouncements(sorted.slice(0, 3));
        setPresentation(
          sorted.find(
            (item) =>
              item.category === "Presentation" ||
              /presentation/i.test(item.headline || ""),
          ) || null,
        );
      })
      .catch(console.error);
  }, []);

  const presentationHref = presentation
    ? getAnnouncementPdfUrl(presentation.localPath)
    : null;

  return (
    // `z-10` lifts the whole panel over BOTH neighbouring bands: the Lance
    // photograph it rises into, and the email-alerts band it settles onto
    // (a later sibling, so it would otherwise paint on top).
    //
    // The white background stays on the section while the negative margins
    // that produce those two overhangs go on the grid. That way the section
    // still measures exactly the white gap between the bands, and only the
    // tiles overhang it. `flow-root` is what holds that apart: with no
    // vertical padding the grid's negative margins would otherwise collapse
    // out through the section and drag the section box with them, taking the
    // white background up over the last 98px of the photograph.
    <section className="relative z-10 flow-root bg-white py-12 lg:py-0">
      <div className="px-6">
        <div className="mx-auto grid max-w-site grid-cols-1 lg:-mt-[98px] lg:-mb-[54px] lg:grid-cols-3">
          <SeamStrip />

          {/* ── Title tab ─────────────────────────────────────────── */}
          {/* 98px tall so it lands exactly inside the Lance band above: the
              band's bottom edge and the tab's are the same line in the Figma
              (y 2370.40), which is what the -mt-[98px] on the grid buys. */}
          <Tile
            surface="bg-brand-primary"
            radius="rounded-t-[10px]"
            className="lg:col-start-1 lg:row-start-1 lg:h-[98px] lg:py-0 lg:pt-[34px]"
          >
            <h2 className="font-heading text-[26px] font-semibold leading-[1.1] text-white lg:text-[30px]">
              Investor Centre
            </h2>
            <hr className="mt-5 border-0 border-t-2 border-white lg:mt-auto" />
          </Tile>

          {/* ── Latest share price ────────────────────────────────── */}
          {/* Top of the stack, so its two rounded feet are the ones that show
              the navy of Latest Media behind them. */}
          <Tile
            surface="bg-brand-primary"
            className="lg:col-start-1 lg:row-start-2"
          >
            <p className={cn(LABEL, "text-white")}>Latest Share Price</p>
            <p className={cn(FIGURE, "mt-4 text-brand-sand")}>
              {marketData ? formatCurrency(marketData.last) : "—"}
            </p>
            <div className={cn(META, "mt-4")}>
              {marketData?.updated && (
                <p>Last updated: {formatStamp(marketData.updated)}</p>
              )}
              <p>ASX: {ASX_CODE}</p>
            </div>
            <div className="mt-auto pt-8">
              <Link href="/investors/investor-dashboard" className={OUTLINE_BUTTON}>
                More Information
              </Link>
            </div>
          </Tile>

          {/* ── Uranium spot price ────────────────────────────────── */}
          <Tile
            surface="bg-brand-primary-dark"
            className="lg:col-start-2 lg:row-start-2"
          >
            <p className={cn(LABEL, "text-white")}>Uranium Spot Price</p>
            <p className={cn(FIGURE, "mt-4 text-brand-sand")}>
              {formatSpotPrice(spot)}
            </p>
            {spot?.updated && (
              // Date only, deliberately. UxC publishes a settlement price for a
              // trading day, and the feed's time field is always "000000" — so
              // rendering a clock time here would invent precision the source
              // does not have (it used to read "00.00 CT").
              <p className={cn(META, "mt-4")}>
                Last updated: {formatListDate(spot.updated)}
              </p>
            )}
          </Tile>

          {/* ── Latest presentation ───────────────────────────────── */}
          <Tile
            surface="bg-brand-primary"
            className="lg:col-start-3 lg:row-start-2"
          >
            <p className={cn(LABEL, "text-white")}>Latest Presentation</p>
            {presentation ? (
              <PanelLink href={presentationHref} className="mt-5 text-white">
                <span className="block">
                  <span className="font-heading block text-[16px] font-semibold leading-5">
                    {formatListDate(presentation.date)}
                  </span>
                  <span className="font-body mt-2.5 block text-[16px] leading-5">
                    {presentation.headline}
                  </span>
                </span>
                <Chevron />
              </PanelLink>
            ) : (
              <p className={cn(META, "mt-5")}>No presentation available</p>
            )}
            <hr className="mt-auto border-0 border-t-2 border-white" />
            <div className="pt-8">
              <Link href="/investors/announcements" className={OUTLINE_BUTTON}>
                View All Announcements
              </Link>
            </div>
          </Tile>

          {/* ── Latest media ──────────────────────────────────────── */}
          {/* Sits UNDER the share price tile above it, so that tile's rounded
              feet read as navy rather than as two white bites. */}
          <Tile
            surface="bg-brand-primary-dark"
            radius="lg:rounded-bl-[10px]"
            className={cn(ROW3_PAD, "lg:col-start-1 lg:row-start-3")}
          >
            <p className={cn(LABEL, "text-white")}>Latest Media</p>
            <MediaTile media={latestMedia} />
          </Tile>

          {/* ── Latest announcements ──────────────────────────────── */}
          {/* Bottom of the stack. It runs 24px left beneath Latest Media, so
              that tile's bottom-right corner curves onto light blue. */}
          <Tile
            surface="bg-brand-primary-light"
            radius="rounded-b-[10px] lg:rounded-bl-none lg:rounded-tl-[10px]"
            className={cn(ROW3_PAD, "lg:col-span-2 lg:col-start-2 lg:row-start-3")}
          >
            <p className={cn(LABEL, "text-brand-primary")}>
              Latest Announcements
            </p>
            <ul className={LABEL_GAP}>
              {announcements.length > 0 ? (
                announcements.map((item) => (
                  <li
                    key={item.sendGuid || item.headline}
                    className="border-b-2 border-white py-3 first:pt-0 xl:py-[20.5px] xl:first:pt-0"
                  >
                    <PanelLink
                      href={getAnnouncementPdfUrl(item.localPath)}
                      className="items-center gap-0 text-brand-primary"
                    >
                      <span className="font-heading w-[130px] shrink-0 text-[16px] font-semibold leading-5 xl:w-[147px]">
                        {formatListDate(item.date)}
                      </span>
                      <span className="font-body flex-1 pr-6 text-[16px] leading-5">
                        {item.headline}
                      </span>
                      <Chevron />
                    </PanelLink>
                  </li>
                ))
              ) : (
                <li className="font-body text-[16px] text-brand-primary">
                  No announcements available
                </li>
              )}
            </ul>
          </Tile>
        </div>
      </div>
    </section>
  );
};

// A row that becomes a link only when there is somewhere to go. Announcement
// PDFs are served by the market-data provider, and until one is configured
// `localPath` is null — a link to nowhere is worse than plain text.
const PanelLink = ({ href, className, children }) => {
  const inner = (
    <span className={cn("flex justify-between gap-4", className)}>
      {children}
    </span>
  );
  if (!href) return inner;
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="block transition-opacity hover:opacity-80"
    >
      {inner}
    </Link>
  );
};

// One 16:9 still with a dark scrim and the chevron mark over it, per the
// design. The tile links out to the item; it does not play in place — the
// Digital Media page is where media is watched.
const MediaTile = ({ media }) => {
  const thumbnail = media?.thumbnailImage?.asset?.url;
  const frame = (
    <span className={cn(LABEL_GAP, "relative block aspect-video w-full overflow-hidden rounded-[5px] bg-brand-primary-light")}>
      {thumbnail && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={thumbnail}
          alt={media?.title || ""}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <span className="absolute inset-0 flex items-center justify-center bg-black/40">
        <Chevron className="h-11 w-11 text-white" />
      </span>
    </span>
  );

  if (!media) {
    return (
      <div className={cn(LABEL_GAP, "aspect-video w-full rounded-[5px] bg-brand-primary-light/30")} />
    );
  }

  return media.externalLink ? (
    <a
      href={media.externalLink}
      target="_blank"
      rel="noopener noreferrer"
      className="group block"
      aria-label={media.title || "Watch the latest media"}
    >
      {frame}
    </a>
  ) : (
    frame
  );
};

export default InvestorCentrePanel;
