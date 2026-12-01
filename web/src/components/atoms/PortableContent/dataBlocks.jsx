import Link from "next/link";
import SanityImage from "@/components/atoms/Images/SanityImage";
import { MineralTable } from "@/components/atoms/Tables/MineralTable";
import { cn } from "@/lib/utils";

// Renderers for the data & disclosure blocks available inside `content`.
// These are the pieces a mining company needs in body copy: JORC resource
// tables, figures with attribution, headline numbers, ASX disclosure notices
// and document downloads.

/* ------------------------------------------------------------------ */
/* Footnotes                                                          */
/* ------------------------------------------------------------------ */

// Footnote numbering is derived from a single pass over the whole portable-text
// value BEFORE rendering, rather than a counter incremented as marks render.
// A render-time counter would double-count under React's development double
// render and would renumber inconsistently when the same field is rendered
// twice on a page. Returns a Map of markDef._key → 1-based number.
export const buildFootnoteIndex = (value) => {
  const index = new Map();
  if (!Array.isArray(value)) return index;
  value.forEach((block) => {
    // Only text blocks carry markDefs; order within the array is document order.
    (block?.markDefs || []).forEach((def) => {
      if (def?._type === "footnote" && !index.has(def._key)) {
        index.set(def._key, index.size + 1);
      }
    });
  });
  return index;
};

// Collects the note text in numbered order for the list rendered at the end.
export const collectFootnotes = (value) => {
  const seen = new Map();
  if (!Array.isArray(value)) return [];
  value.forEach((block) => {
    (block?.markDefs || []).forEach((def) => {
      if (def?._type === "footnote" && !seen.has(def._key)) {
        seen.set(def._key, def.text || "");
      }
    });
  });
  return [...seen.entries()].map(([key, text], i) => ({
    key,
    text,
    number: i + 1,
  }));
};

export const FootnoteList = ({ footnotes }) =>
  footnotes.length > 0 ? (
    <ol className="mt-10 border-t border-brand-grey/30 pt-4 space-y-1.5">
      {footnotes.map((f) => (
        <li
          key={f.key}
          id={`footnote-${f.number}`}
          className="text-[13px] leading-snug text-brand-text/70 flex gap-2"
        >
          <span className="font-semibold shrink-0">{f.number}.</span>
          <span>{f.text}</span>
        </li>
      ))}
    </ol>
  ) : null;

/* ------------------------------------------------------------------ */
/* Notices / disclosure statements                                    */
/* ------------------------------------------------------------------ */

// Default headings so an editor doesn't have to retype the standard wording.
const CALLOUT_DEFAULTS = {
  info: { title: null, className: "border-brand-primary bg-brand-primary-light/50" },
  caution: { title: "Caution", className: "border-brand-accent bg-brand-accent/10" },
  important: { title: "Important", className: "border-brand-primary bg-brand-primary-light/60" },
  competentPerson: {
    title: "Competent Person Statement",
    className: "border-brand-grey bg-brand-sand",
  },
  forwardLooking: {
    title: "Forward-Looking Statements",
    className: "border-brand-grey bg-brand-sand",
  },
};

export const CalloutBox = ({ value, renderBody }) => {
  const tone = CALLOUT_DEFAULTS[value?.tone] || CALLOUT_DEFAULTS.info;
  const title = value?.title || tone.title;
  // The legal statements are set smaller — they're reference text, not copy
  // the reader is meant to be drawn into.
  const isDisclosure =
    value?.tone === "competentPerson" || value?.tone === "forwardLooking";
  return (
    <aside
      className={cn(
        "my-8 border-l-4 px-5 py-4 lg:px-6 lg:py-5",
        tone.className,
        isDisclosure && "text-[13px] leading-relaxed",
      )}
    >
      {title && (
        <p
          className={cn(
            "font-heading font-semibold text-brand-primary-dark",
            isDisclosure ? "text-[13px] mb-1" : "text-[17px] mb-2",
          )}
        >
          {title}
        </p>
      )}
      <div
        className={cn(
          "[&_p]:text-brand-text [&_a]:underline",
          isDisclosure
            ? "[&_p]:text-[13px] [&_p]:leading-relaxed [&_p:not(:first-child)]:mt-2"
            : "[&_p]:text-base [&_p:not(:first-child)]:mt-2",
        )}
      >
        {renderBody(value?.body)}
      </div>
    </aside>
  );
};

/* ------------------------------------------------------------------ */
/* Key figures                                                        */
/* ------------------------------------------------------------------ */

export const KeyFigures = ({ value }) => {
  const figures = value?.figures || [];
  if (!figures.length) return null;
  // Up to 4 across on desktop; beyond that they wrap rather than shrinking to
  // an unreadable size.
  const cols =
    { 1: "sm:grid-cols-1", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" }[
      figures.length
    ] || "sm:grid-cols-2 lg:grid-cols-4";
  return (
    <dl className={cn("my-8 grid grid-cols-1 gap-6", cols)}>
      {figures.map((f, i) => (
        <div key={i} className="border-t-2 border-brand-accent pt-3">
          <dd className="font-heading text-3xl font-semibold leading-none text-brand-primary lg:text-4xl">
            {/* whitespace-nowrap so a figure never splits from its unit */}
            <span className="whitespace-nowrap">
              {f.value}
              {f.unit && (
                <span className="ml-1 text-xl font-semibold lg:text-2xl">
                  {f.unit}
                </span>
              )}
            </span>
          </dd>
          {f.label && (
            <dt className="mt-2 text-[15px] font-semibold text-brand-text">
              {f.label}
            </dt>
          )}
          {f.note && (
            <p className="mt-0.5 text-[12px] text-brand-text/60">{f.note}</p>
          )}
        </div>
      ))}
    </dl>
  );
};

/* ------------------------------------------------------------------ */
/* Figures / diagrams                                                 */
/* ------------------------------------------------------------------ */

const FIGURE_WIDTHS = {
  full: "w-full",
  "two-thirds": "w-full lg:w-2/3",
  half: "w-full lg:w-1/2",
};

export const DataFigure = ({ value }) => {
  if (!value?.image?.asset) return null;
  return (
    <figure className={cn("my-8", FIGURE_WIDTHS[value.width] || FIGURE_WIDTHS.full)}>
      <div className={cn(value.background && "bg-brand-sand p-4 lg:p-6")}>
        <SanityImage
          image={value.image}
          alt={value.image?.alt || value.caption || ""}
          sizes="(max-width: 1024px) 100vw, 800px"
          className="h-auto w-full"
        />
      </div>
      {(value.caption || value.figureNumber || value.source) && (
        <figcaption className="mt-3 text-[13px] leading-snug text-brand-text/70">
          {value.figureNumber && (
            <span className="font-semibold text-brand-text">
              {value.figureNumber}
              {value.caption ? ": " : ""}
            </span>
          )}
          {value.caption}
          {value.source && (
            <span className="mt-1 block italic">{value.source}</span>
          )}
        </figcaption>
      )}
    </figure>
  );
};

/* ------------------------------------------------------------------ */
/* Document download                                                  */
/* ------------------------------------------------------------------ */

// Size comes from the Sanity asset, so it can't drift from the actual file.
const formatBytes = (bytes) => {
  if (!bytes || Number.isNaN(bytes)) return null;
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
};

const formatDate = (iso) => {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  // en-AU: "10 February 2026"
  return d.toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export const DocumentDownload = ({ value }) => {
  const asset = value?.file?.asset;
  if (!asset?.url) return null;
  const meta = [
    asset.extension && asset.extension.toUpperCase(),
    formatBytes(asset.size),
    formatDate(value.date),
  ].filter(Boolean);
  return (
    <Link
      href={asset.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group my-6 flex items-center gap-4 border border-brand-grey/30 bg-white px-5 py-4 transition-colors hover:border-brand-primary hover:bg-brand-primary-light/40"
    >
      <span
        aria-hidden
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-primary-light text-brand-primary"
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
          <path
            d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="min-w-0">
        <span className="font-heading block font-semibold text-brand-primary-dark group-hover:text-brand-primary">
          {value.title}
        </span>
        {value.description && (
          <span className="mt-0.5 block text-[14px] text-brand-text/70">
            {value.description}
          </span>
        )}
        {meta.length > 0 && (
          <span className="mt-1 block text-[12px] uppercase tracking-wide text-brand-text/55">
            {meta.join(" · ")}
          </span>
        )}
      </span>
    </Link>
  );
};

/* ------------------------------------------------------------------ */
/* Divider                                                            */
/* ------------------------------------------------------------------ */

export const ContentDivider = ({ value }) => {
  if (value?.style === "space") return <div className="h-10 lg:h-14" />;
  if (value?.style === "accent")
    return (
      <hr className="my-10 h-1 w-16 border-0 bg-brand-accent" aria-hidden />
    );
  return <hr className="my-10 border-t border-brand-grey/30" aria-hidden />;
};

/* ------------------------------------------------------------------ */
/* Mineral / resource table                                           */
/* ------------------------------------------------------------------ */

export const MineralTableBlock = ({ value }) => (
  <div className="my-8">
    <MineralTable
      tableData={value?.tableData}
      tableTitle={value?.tableTitle}
      notes={value?.notes}
      styling={value?.styling}
    />
  </div>
);
