import ButtonLink from "@/components/atoms/ButtonLink";
import PortableContent from "@/components/atoms/PortableContent";
import MxeneLayers from "@/components/ect/MxeneLayers";
import { Href } from "@/components/ect/EctLink";
import { getHeadlines, getQuote, isConfigured } from "@/lib/weblink";
import { cn } from "@/lib/utils";
import { HEADING_SIZES } from "./tokens";

// Renderers for the Freestyle blocks added for ECT
// (studio/schemas/freestyle/blocks/ectBlocks.js). The table, timeline,
// announcement list and animation use the design's own component classes
// from app/styles/ect.css, so they match design/approved-build exactly.

const pf = (colour) => colour === "accentAlt";

// "18 November 2026" from "2026-11-18", fixed to en-AU and UTC so the server
// and browser agree.
const longDate = (iso) =>
  iso
    ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-AU", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    : "";

// WebLink can send a date toIso can't parse (null): show nothing rather than
// "1 Jan 1970".
const shortDate = (iso) =>
  iso &&
  new Date(iso).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Australia/Sydney",
  });

// A note under a table: portable text, or a plain string from before the
// field became rich text.
const Note = ({ note, className = "mt-3" }) =>
  !note || (Array.isArray(note) && !note.length) ? null : (
    <div className={cn("small mb-[14px]", className, "[&_p]:m-0 [&_p]:!text-[14px] [&_p]:!text-brand-grey")}>
      {typeof note === "string" ? <p>{note}</p> : <PortableContent value={note} />}
    </div>
  );

// .sheet td.v at 22px or 24px, for a word (e.g. "Control") rather than a
// number.
const VALUE_SIZES = { word: "!text-[22px]", wordLarge: "!text-[24px]" };

export const FiguresBlock = ({
  rows,
  note,
  columnLabels,
  colour,
  showHeader,
  valueSize,
  lastColumn,
}) => {
  const status = lastColumn === "status";
  // The last column only appears when a row has something in it.
  const hasLast = rows?.some((r) => r.source);
  const lastClass = (r) =>
    status
      ? cn("st", r?.status === "done" && "done", r?.status === "now" && "now")
      : "src";
  return (
    <div>
      <table className={cn("sheet", pf(colour) && "pf", status && "path")}>
        {showHeader !== false && (
          <thead>
            <tr>
              <th>{columnLabels?.value || "Figure"}</th>
              <th>{columnLabels?.meaning || "What it means"}</th>
              {hasLast && (
                <th className={status ? "st" : "src"}>
                  {columnLabels?.source || (status ? "Timing" : "Source")}
                </th>
              )}
            </tr>
          </thead>
        )}
        <tbody>
          {rows?.map((r) => (
            <tr key={r._key}>
              <td className={cn("v", VALUE_SIZES[valueSize])}>{r.value}</td>
              <td>
                {r.meaning}
                {r.link?.text && r.link?.slug?.current && (
                  <>
                    {" "}
                    <Href href={r.link.slug.current}>{r.link.text}</Href>
                  </>
                )}
              </td>
              {hasLast && <td className={lastClass(r)}>{r.source}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <Note note={note} />
    </div>
  );
};

// A comparison table (.sheet with a highlighted column). Scrolls sideways on
// a narrow screen rather than squashing five columns.
export const TableBlock = ({ columns, rows, highlightColumn, note }) => {
  const hi = (i) => highlightColumn > 0 && i === highlightColumn - 1;
  return (
    <div>
      <div className="overflow-x-auto">
        <table className="sheet min-w-[640px]">
          {columns?.some(Boolean) && (
            <thead>
              <tr>
                {columns.map((c, i) => (
                  <th key={i} className={cn(hi(i) && "!text-brand-primary")}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {rows?.map((r) => (
              <tr key={r._key}>
                {(r.cells || []).map((c, i) =>
                  hi(i) ? (
                    <td key={i}>
                      <strong>{c}</strong>
                    </td>
                  ) : (
                    <td key={i}>{c}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Note note={note} />
    </div>
  );
};

// .docs: a ruled list of documents, in two columns on desktop.
export const DocumentsBlock = ({ heading, items, columns, headingLevel, onDark }) => {
  const Tag = headingLevel === "h2" ? "h2" : "h3";
  const list = (items || []).filter((d) => d.title);
  if (!heading && !list.length) return null;
  return (
    <div>
      {heading && (
        <Tag
          className={cn(
            "mb-3",
            headingLevel === "h2" ? HEADING_SIZES.large : HEADING_SIZES.base,
            "font-heading font-semibold",
            onDark ? "text-white" : "text-brand-text",
          )}
        >
          {heading}
        </Tag>
      )}
      <ul className={cn("docs", columns === "1" && "!columns-1")}>
        {list.map((d) => (
          <li key={d._key}>
            {d.file?.url ? (
              // An uploaded PDF opens in a new tab, as the ASX ones do.
              <a href={d.file.url} target="_blank" rel="noopener noreferrer">
                {d.title}
              </a>
            ) : d.href ? (
              <Href href={d.href}>{d.title}</Href>
            ) : (
              d.title
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

const price = (n) =>
  n == null
    ? null
    : `$${n.toLocaleString("en-AU", { minimumFractionDigits: 3, maximumFractionDigits: 3 })}`;

// Live from WebLink (pricejson on ECT's account): last price, the day's move
// and when it last traded. Says so plainly if the feed is unavailable.
// .ticker: the code large in Navy, the exchange under it, then the price.
const TickerHead = ({ heading, subheading, onDark }) => (
  <>
    {heading && (
      <p
        className={cn(
          "m-0 font-heading text-[30px] font-bold leading-[1.6] [font-stretch:118%]",
          onDark ? "text-white" : "text-brand-primary",
        )}
      >
        {heading}
      </p>
    )}
    {subheading && (
      <p className={cn("mt-0.5 mb-4 text-[14px]", onDark ? "text-white/80" : "text-brand-grey")}>
        {subheading}
      </p>
    )}
  </>
);

export const SharePriceBlock = async ({ heading, subheading, label, fallback, onDark }) => {
  let q = null;
  if (isConfigured()) {
    try {
      q = await getQuote();
    } catch (err) {
      console.error("[fsSharePrice]", err.message);
    }
  }
  if (!q?.last) {
    return (
      <div>
        <TickerHead heading={heading} subheading={subheading} onDark={onDark} />
        <p className={cn("m-0 text-[16px]", onDark ? "text-white/80" : "text-brand-grey")}>
          {fallback || "The share price is not available right now."}
        </p>
      </div>
    );
  }
  const up = (q.movement ?? 0) > 0;
  const down = (q.movement ?? 0) < 0;
  const when = q.updated
    ? new Date(q.updated).toLocaleString("en-AU", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Australia/Sydney",
      })
    : null;
  return (
    <div>
      <TickerHead heading={heading} subheading={subheading} onDark={onDark} />
      {label && (
        <p className={cn("m-0 mb-1 text-[14px] font-medium", onDark ? "text-white/80" : "text-brand-grey")}>
          {label}
        </p>
      )}
      <p className="m-0 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span
          className={cn(
            "font-heading text-[28px] font-semibold [font-stretch:112%]",
            onDark ? "text-white" : "text-brand-text",
          )}
        >
          {price(q.last)}
        </span>
        {q.movement != null && (
          <span
            className={cn(
              "text-[16px] font-medium",
              up && "text-brand-accent-alt",
              down && "text-[#b3261e]",
              !up && !down && "text-brand-grey",
            )}
          >
            {up ? "+" : ""}
            {q.movement.toFixed(3)} ({up ? "+" : ""}
            {(q.movementPercent ?? 0).toFixed(2)}%)
          </span>
        )}
      </p>
      {when && (
        <p className={cn("m-0 mt-1 text-[13px]", onDark ? "text-white/70" : "text-brand-grey")}>
          Last trade {when} (Sydney time). Prices may be delayed.
        </p>
      )}
    </div>
  );
};

export const TimelineBlock = ({ items, colour }) => (
  <ol className={cn("timeline", pf(colour) && "pf")}>
    {items?.map((m) => (
      <li key={m._key} className={m.status === "next" ? "next" : "done"}>
        {m.status === "next" ? (
          <span className="when">{m.when || "Next"}</span>
        ) : (
          m.when && <time>{m.when}</time>
        )}
        <h3>{m.title}</h3>
        {m.text && <p>{m.text}</p>}
      </li>
    ))}
  </ol>
);

// One line between hairlines under the home hero (.pulse-strip).
export const NoticeBlock = ({ date, text, link, onDark }) =>
  text ? (
    <p className="m-0 flex flex-wrap items-baseline gap-x-6 gap-y-1.5 text-[16px]">
      {date && (
        <time
          dateTime={date}
          className={cn("font-medium", onDark ? "text-white" : "text-brand-primary")}
        >
          {longDate(date)}
        </time>
      )}
      <span>{text}</span>
      {link?.text && (
        <ButtonLink button={link} variant="link" onDark={onDark} />
      )}
    </p>
  ) : null;

// Live from WebLink. ECT is ASX-listed, so there is no sample data: until the
// feed is configured (WEBLINK_BASE_URL), or if it fails, this says so plainly
// and points to the ASX instead of showing invented announcements.
export const AnnouncementsBlock = async ({
  heading,
  link,
  count = 3,
  headingLevel = "h2",
  onDark,
}) => {
  let items = [];
  if (isConfigured()) {
    try {
      items = (
        await getHeadlines({ page: 1, perPage: Math.max(count, 1) })
      ).items.slice(0, count);
    } catch (err) {
      console.error("[fsAnnouncements]", err.message);
    }
  }
  const Tag = headingLevel === "h3" ? "h3" : "h2";
  return (
    <div>
      {(heading || link?.text) && (
        // .head: heading left, link right, on one baseline.
        <div className="mb-12 flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          {heading && (
            <Tag
              className={cn(
                HEADING_SIZES.large,
                "max-w-[20ch] font-heading font-semibold",
                onDark ? "text-white" : "text-brand-text",
              )}
            >
              {heading}
            </Tag>
          )}
          {link?.text && (
            <ButtonLink button={link} variant="link" onDark={onDark} />
          )}
        </div>
      )}
      {items.length > 0 ? (
        <ul className="ann">
          {items.map((a, i) => (
            <li key={`${a.sendGuid}-${i}`}>
              <time dateTime={a.date || undefined}>{shortDate(a.date)}</time>
              <span className="t">{a.headline}</span>
              {a.localPath && (
                <a href={a.localPath} target="_blank" rel="noopener noreferrer">
                  PDF
                </a>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-note">
          Announcements are not available right now. See ECT&rsquo;s
          announcements on{" "}
          <a
            href="https://www.asx.com.au/markets/trade-our-cash-market/announcements.ect"
            target="_blank"
            rel="noopener noreferrer"
          >
            the ASX website
          </a>
          .
        </p>
      )}
    </div>
  );
};

export const MxeneLayersBlock = ({ caption, _key }) => {
  const capId = caption ? `layers-cap-${_key}` : undefined;
  return (
    <figure className="layers" aria-describedby={capId}>
      <MxeneLayers />
      {caption && (
        <figcaption id={capId} className="small">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};
