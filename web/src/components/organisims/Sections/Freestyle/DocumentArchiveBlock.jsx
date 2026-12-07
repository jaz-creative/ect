import { sanityFetch } from "@/lib/sanity";
import { cn } from "@/lib/utils";
import { HEADING_SIZES } from "./tokens";

// Kept in step with DOCUMENT_CATEGORIES in
// studio/schemas/documents/investorDocument.js. The value doubles as the
// heading's anchor, so /investors/reports#annual lands on Annual reports.
const CATEGORIES = {
  annual: "Annual reports",
  halfYear: "Half-year reports",
  quarterly: "Quarterly reports",
  presentation: "Presentations",
  meeting: "Meetings",
  esg: "ESG and climate reports",
};

const day = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
  });

// The Freestyle "Document archive" (fsDocumentArchive): every Investor
// document in the chosen categories, by category and then year. Recent years
// are open; older ones fold into <details>, so the page works without script.
const DocumentArchiveBlock = async ({ categories, openYears = 2, onDark }) => {
  const wanted = (categories || []).filter((c) => CATEGORIES[c]);
  if (!wanted.length) return null;

  const docs = await sanityFetch({
    query: `*[_type == "investorDocument" && category in $wanted && defined(date)]
      | order(date desc){_id, title, category, date, url, "file": file.asset->url}`,
    qParams: { wanted },
    tags: ["investorDocument"],
  });

  const muted = onDark ? "text-white/70" : "text-brand-grey";

  return (
    <div className="flex flex-col gap-14">
      {wanted.map((category) => {
        const items = (docs || []).filter((d) => d.category === category);
        const years = [...new Set(items.map((d) => d.date.slice(0, 4)))];
        return (
          <section key={category} id={category} className="scroll-mt-28">
            <h2
              className={cn(
                "mb-4 font-heading font-semibold",
                HEADING_SIZES.large,
                onDark ? "text-white" : "text-brand-text",
              )}
            >
              {CATEGORIES[category]}
            </h2>
            {!items.length && <p className={muted}>None yet.</p>}
            {years.map((year, i) => (
              <details
                key={year}
                open={i < openYears}
                className="group border-t border-brand-rule last:border-b"
              >
                <summary
                  className={cn(
                    "flex cursor-pointer list-none items-center justify-between py-4 font-heading text-[18px] font-semibold [&::-webkit-details-marker]:hidden",
                    onDark ? "text-white" : "text-brand-text",
                  )}
                >
                  {year}
                  <span aria-hidden className="text-[22px] leading-none transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <ul className="m-0 list-none p-0 pb-4">
                  {items
                    .filter((d) => d.date.startsWith(year))
                    .map((d) => {
                      const href = d.file || d.url;
                      return (
                        <li
                          key={d._id}
                          className="grid grid-cols-[72px_1fr] gap-4 border-t border-brand-rule/60 py-3 text-[16px] first:border-t-0"
                        >
                          <time dateTime={d.date} className={cn("text-[14px] leading-6", muted)}>
                            {day(d.date)}
                          </time>
                          {href ? (
                            <a href={href} target="_blank" rel="noopener noreferrer">
                              {d.title}
                              <span className="sr-only"> (opens in a new tab)</span>
                            </a>
                          ) : (
                            <span>{d.title}</span>
                          )}
                        </li>
                      );
                    })}
                </ul>
              </details>
            ))}
          </section>
        );
      })}
    </div>
  );
};

export default DocumentArchiveBlock;
