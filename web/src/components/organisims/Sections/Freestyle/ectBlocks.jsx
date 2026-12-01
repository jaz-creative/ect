import ButtonLink from "@/components/atoms/ButtonLink";
import MxeneLayers from "@/components/ect/MxeneLayers";
import { getHeadlines, isConfigured } from "@/lib/weblink";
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

const shortDate = (iso) =>
  new Date(iso).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Australia/Sydney",
  });

export const FiguresBlock = ({ rows, note, columnLabels, colour }) => (
  <div>
    <table className={cn("sheet", pf(colour) && "pf")}>
      <thead>
        <tr>
          <th>{columnLabels?.value || "Figure"}</th>
          <th>{columnLabels?.meaning || "What it means"}</th>
          <th className="src">{columnLabels?.source || "Source"}</th>
        </tr>
      </thead>
      <tbody>
        {rows?.map((r) => (
          <tr key={r._key}>
            <td className="v">{r.value}</td>
            <td>{r.meaning}</td>
            <td className="src">{r.source}</td>
          </tr>
        ))}
      </tbody>
    </table>
    {note && <p className="small mt-3">{note}</p>}
  </div>
);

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
          {items.map((a) => (
            <li key={a.sendGuid}>
              <time dateTime={a.date}>{shortDate(a.date)}</time>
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
