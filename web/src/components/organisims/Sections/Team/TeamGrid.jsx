"use client";
import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import SanityImage from "@/components/atoms/Images/SanityImage";
import PortableContent from "@/components/atoms/PortableContent";
import { cn } from "@/lib/utils";

// A grid of people where choosing one opens their bio as a Dark Blue band
// directly beneath their row, rather than in a side sheet: the reader keeps
// their place on the page, and a Yellow Cake notch points back at the person
// they chose. Cards use the site's "ruled" treatment (tile, accent rule,
// copy), the same device as the home page highlights.

// Stands in for a headshot. "Mr David Coyne" → "DC"; a firm such as
// "WWC Engineering" → "WE".
const initials = (name = "") =>
  name
    .replace(/^(Mr|Mrs|Ms|Dr)\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .filter((c) => /[a-z]/i.test(c))
    .slice(0, 2)
    .join("")
    .toUpperCase();

// Matches the grid's gap-x-8, so the notch can find a column's centre.
const GAP = "2rem";

// The number of columns the grid is actually laid out in at this width, read
// from the browser rather than mirrored from the breakpoints, so the band
// always opens after the real end of the row.
const useColumnCount = (ref) => {
  const [cols, setCols] = useState(4);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const tracks = getComputedStyle(el).gridTemplateColumns.split(" ");
      setCols(Math.max(1, tracks.filter(Boolean).length));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return cols;
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const PersonCard = ({ member, selected, panelId, onSelect, cardRef }) => (
  <button
    ref={cardRef}
    type="button"
    onClick={onSelect}
    aria-expanded={selected}
    aria-controls={selected ? panelId : undefined}
    className="group self-start text-left focus-visible:outline-none"
  >
    <div
      className={cn(
        "relative aspect-square overflow-hidden transition-colors duration-200",
        "group-focus-visible:outline-3 group-focus-visible:outline-offset-4 group-focus-visible:outline-brand-primary",
        selected
          ? "bg-brand-primary-dark"
          : "bg-brand-primary-light group-hover:bg-brand-primary/20",
      )}
    >
      {member.image ? (
        <SanityImage
          image={member.image}
          alt=""
          className="h-full w-full object-cover object-top"
          sizes="(min-width: 1024px) 300px, 50vw"
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 flex items-center justify-center text-5xl font-semibold tracking-tight transition-colors duration-200 lg:text-6xl",
            selected ? "text-white" : "text-brand-primary",
          )}
        >
          {initials(member.name)}
        </span>
      )}
    </div>
    <div
      aria-hidden="true"
      className={cn(
        // Thickened with a transform, not height, so the selected card's
        // name stays level with its neighbours.
        "mt-5 h-1 origin-top bg-brand-accent transition-transform duration-200",
        selected && "scale-y-200",
      )}
    />
    <h3 className="mt-4 text-lg font-semibold leading-snug text-brand-primary-dark">
      {member.name}
    </h3>
    <p className="mt-1 text-sm leading-snug text-brand-text">
      {member.position}
    </p>
  </button>
);

const IconChevron = ({ flip }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={cn("h-4 w-4 shrink-0", flip && "rotate-180")}
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

const BioPanel = ({
  member,
  column,
  cols,
  panelId,
  headingRef,
  previous,
  next,
  onStep,
  onClose,
}) => (
  <div
    id={panelId}
    role="region"
    aria-labelledby={`${panelId}-name`}
    // The scroll margins keep the band clear of the sticky header when it is
    // scrolled into view.
    className="team-bio-reveal col-span-full grid scroll-mt-28 scroll-mb-6"
  >
    <div className="min-h-0 overflow-hidden">
      <div className="relative pt-4">
        {/* Notch: centred under the chosen card, pointing back up at it. */}
        <span
          aria-hidden="true"
          className="absolute top-0 h-0 w-0 -translate-x-1/2 border-x-[14px] border-b-[16px] border-x-transparent border-b-brand-accent"
          style={{
            left: `calc((100% - (${cols} - 1) * ${GAP}) / ${cols} * ${column + 0.5} + ${column} * ${GAP})`,
          }}
        />
        <div className="border-t-4 border-brand-accent bg-brand-primary-dark text-white">
          <div
            key={member._id}
            className="team-bio-content relative grid gap-8 px-6 py-10 md:px-10 lg:grid-cols-12 lg:gap-12 lg:px-14 lg:py-14"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${member.name}’s bio`}
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-brand-accent lg:right-6 lg:top-6"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>

            <div className="lg:col-span-5">
              <h3
                id={`${panelId}-name`}
                ref={headingRef}
                tabIndex={-1}
                className="pr-12 text-3xl font-semibold leading-tight focus:outline-none lg:text-4xl"
              >
                {member.name}
              </h3>
              <p className="mt-3 text-lg font-medium leading-snug text-brand-accent">
                {member.position}
              </p>
              {member.qualifications && (
                <p className="mt-2 text-sm text-white/70">
                  {member.qualifications}
                </p>
              )}
              {member.linkedin && (
                <a
                  href={member.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center rounded-full border-2 border-white/60 px-5 py-2 text-sm font-semibold transition-colors hover:border-white hover:bg-white hover:text-brand-primary-dark"
                >
                  LinkedIn profile
                </a>
              )}
            </div>

            <div className="max-w-[62ch] text-base leading-relaxed lg:col-span-7 [&_li]:text-white/90 [&_p]:text-white/90 [&_a]:text-white [&_a]:underline">
              {member.bio && <PortableContent value={member.bio} />}
            </div>

            {(previous || next) && (
              <nav
                aria-label="More people"
                className="flex flex-wrap gap-3 border-t border-white/15 pt-6 lg:col-span-12"
              >
                {previous && (
                  <button
                    type="button"
                    onClick={() => onStep(previous)}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-white/60 px-5 py-2 text-sm font-semibold transition-colors hover:border-white hover:bg-white hover:text-brand-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                  >
                    <IconChevron />
                    <span className="sr-only">Previous: </span>
                    {previous.name}
                  </button>
                )}
                {next && (
                  <button
                    type="button"
                    onClick={() => onStep(next)}
                    className="ml-auto inline-flex items-center gap-2 rounded-full border-2 border-white/60 px-5 py-2 text-sm font-semibold transition-colors hover:border-white hover:bg-white hover:text-brand-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                  >
                    <span className="sr-only">Next: </span>
                    {next.name}
                    <IconChevron flip />
                  </button>
                )}
              </nav>
            )}
          </div>
        </div>
      </div>
    </div>
  </div>
);

const TeamGrid = ({ members }) => {
  const gridRef = useRef(null);
  const headingRef = useRef(null);
  const cardRefs = useRef({});
  const cols = useColumnCount(gridRef);
  const [selectedId, setSelectedId] = useState(null);
  const panelId = `team-bio-${useId().replace(/:/g, "")}`;

  const index = members.findIndex((m) => m._id === selectedId);
  const selected = index >= 0 ? members[index] : null;

  const close = useCallback(() => {
    const id = selectedId;
    setSelectedId(null);
    // Hand focus back to the card the reader opened.
    if (id) requestAnimationFrame(() => cardRefs.current[id]?.focus());
  }, [selectedId]);

  const open = useCallback((member) => {
    setSelectedId(member._id);
    const reduced = prefersReducedMotion();
    requestAnimationFrame(() =>
      headingRef.current?.focus({ preventScroll: true }),
    );
    // Bring the band into view once it has finished unfolding: measured any
    // earlier it is still a sliver, so "nearest" wouldn't scroll at all.
    setTimeout(
      () =>
        headingRef.current?.closest("[role=region]")?.scrollIntoView({
          block: "nearest",
          behavior: reduced ? "auto" : "smooth",
        }),
      reduced ? 0 : 400,
    );
  }, []);

  useEffect(() => {
    if (!selected) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selected, close]);

  // The band goes in after the last card of the chosen person's row.
  const rowEnd = selected
    ? Math.min(members.length - 1, Math.floor(index / cols) * cols + cols - 1)
    : -1;

  return (
    <div
      ref={gridRef}
      className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-3 lg:grid-cols-4"
    >
      {members.map((member, i) => (
        <React.Fragment key={member._id}>
          <PersonCard
            member={member}
            selected={member._id === selectedId}
            panelId={panelId}
            cardRef={(el) => {
              cardRefs.current[member._id] = el;
            }}
            onSelect={() =>
              member._id === selectedId ? close() : open(member)
            }
          />
          {i === rowEnd && (
            <BioPanel
              member={selected}
              column={index % cols}
              cols={cols}
              panelId={panelId}
              headingRef={headingRef}
              previous={members[index - 1]}
              next={members[index + 1]}
              onStep={open}
              onClose={close}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export default TeamGrid;
