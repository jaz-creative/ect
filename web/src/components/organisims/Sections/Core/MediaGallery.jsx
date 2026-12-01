"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import SanityImage from "@/components/atoms/Images/SanityImage";

// Digital media. Unlike announcements and reports, this genuinely IS a visual
// index — a still is how you tell one interview from another — so it keeps a
// grid rather than moving to the ledger.
//
// What went: rounded-2xl cards with drop shadows, pill badges, a gradient
// scrim and a "Watch Now →" call to action under every tile. The whole card is
// the link, so the CTA was a second affordance for the same click, and the
// shadows belong to a different design system than the rest of this site.
//
// What replaced it: the hairline grid used on the contact page's offices, with
// New Teal showing through 1px gaps so the rules are structural. Dates and the
// media type are set in the data face, matching the ledger.

const FILTERS = [
  { value: "all", label: "All media" },
  { value: "video", label: "Video" },
  { value: "article", label: "Articles" },
];

const RAIL_ITEM =
  "font-heading relative px-3 py-1.5 text-[14px] font-medium transition-colors";

export function MediaGallery({ section }) {
  const {
    mediaGalleryTitle,
    mediaGalleryDescription,
    mediaItems,
    mediaGalleryFilter = true,
  } = section;
  const [filter, setFilter] = useState("all");

  // Sorted with a copy, not in place: the previous version called .sort() on
  // the prop array, which mutates the section data React handed it.
  const items = useMemo(() => {
    const list = (mediaItems || []).filter((item) =>
      filter === "all" ? true : item.contentType === filter,
    );
    return [...list].sort((a, b) => {
      if (!a.publishedDate) return 1;
      if (!b.publishedDate) return -1;
      return new Date(b.publishedDate) - new Date(a.publishedDate);
    });
  }, [filter, mediaItems]);

  return (
    <section className="px-6 py-12 lg:py-16">
      <div className="mx-auto max-w-site">
        {(mediaGalleryTitle || mediaGalleryDescription) && (
          <div className="mb-8 max-w-[60ch]">
            {mediaGalleryTitle && (
              <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-brand-primary-dark lg:text-[36px]">
                {mediaGalleryTitle}
              </h2>
            )}
            {mediaGalleryDescription && (
              <p className="font-body mt-4 text-[17px] leading-[27px] text-brand-primary-dark/75">
                {mediaGalleryDescription}
              </p>
            )}
          </div>
        )}

        {mediaGalleryFilter && (
          <div className="flex flex-wrap items-center gap-x-1 gap-y-2 border-t border-brand-accent-alt/40 pb-5 pt-4">
            {FILTERS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setFilter(option.value)}
                aria-pressed={filter === option.value}
                className={cn(
                  RAIL_ITEM,
                  filter === option.value
                    ? "text-brand-primary-dark"
                    : "text-brand-primary-dark/45 hover:text-brand-primary",
                )}
              >
                {option.label}
                {filter === option.value && (
                  <span
                    aria-hidden
                    className="absolute inset-x-3 -bottom-px h-[3px] bg-brand-accent"
                  />
                )}
              </button>
            ))}
          </div>
        )}

        {items.length === 0 ? (
          <p className="border-t border-brand-accent-alt/40 py-14 text-center font-body text-[16px] text-brand-primary-dark/60">
            Nothing here yet. New interviews and coverage appear as they are
            published.
          </p>
        ) : (
          <div className="grid border-t border-brand-accent-alt/40 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, i) => (
              <MediaCard key={item._key || i} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

const PlayMark = () => (
  <span
    aria-hidden
    className="absolute inset-0 flex items-center justify-center"
  >
    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-primary-dark/80 text-white transition-colors group-hover:bg-brand-primary">
      <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5" fill="currentColor">
        <path d="M8 5v14l11-7z" />
      </svg>
    </span>
  </span>
);

function MediaCard({ item }) {
  const isVideo = item.contentType === "video";
  const date = item.publishedDate
    ? new Date(item.publishedDate).toLocaleDateString("en-AU", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : null;

  const shell =
    "group flex flex-col border-b border-brand-accent-alt/40 bg-white transition-colors sm:[&:not(:nth-child(2n))]:border-r lg:[&:not(:nth-child(2n))]:border-r-0 lg:[&:not(:nth-child(3n))]:border-r";

  const body = (
    <>
      <span className="relative block aspect-video overflow-hidden bg-brand-primary-light">
        {item.thumbnailImage?.asset && (
          <SanityImage
            image={item.thumbnailImage}
            alt={item.title || ""}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
        {isVideo && <PlayMark />}
      </span>

      <span className="flex flex-1 flex-col p-6 lg:p-7">
        <span className="font-heading flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-brand-primary">
          {isVideo ? "Video" : "Article"}
          {date && (
            <>
              <span className="text-brand-primary-dark/25">/</span>
              <span className="tracking-normal text-brand-primary-dark/55">
                {date}
              </span>
            </>
          )}
        </span>

        <span className="font-heading mt-3 block text-[18px] font-semibold leading-[25px] text-brand-primary-dark transition-colors group-hover:text-brand-primary">
          {item.title}
        </span>

        {item.description && (
          <span className="font-body mt-2 line-clamp-2 block text-[15px] leading-[23px] text-brand-primary-dark/65">
            {item.description}
          </span>
        )}
      </span>
    </>
  );

  // An item without a link renders as a plain tile rather than a dead anchor,
  // the same rule the ledger follows for announcements with no PDF yet.
  if (!item.externalLink) {
    return <div className={cn(shell, "opacity-80")}>{body}</div>;
  }

  return (
    <a
      href={item.externalLink}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(shell, "hover:bg-brand-sand/60")}
    >
      {body}
    </a>
  );
}
