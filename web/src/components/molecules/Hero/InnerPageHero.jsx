import SanityImage from "@/components/atoms/Images/SanityImage";
import { cn } from "@/lib/utils";

// Inner-page hero — Figma frame 81:26 (nodes 81:239, 81:114, 81:120).
//
// Peninsula's treatment, which replaces the PLC template's photo-then-blue-bar
// stack: a short photographic band with the page title on a Dark Blue tab that
// sits ON the photograph, flush with its bottom edge and aligned to the left of
// the content column. Same tab language as the home hero's caption panel and
// the Investor Centre's heading, so the three read as one system.
//
//   ┌──────────────────────────────────────────┐
//   │  photograph                              │  350px
//   │        ┌───────────────┐                 │
//   └────────┤ Page title    ├─────────────────┘  ← tab, rounded top corners
//            └───────────────┘
//
// No parallax and no fade-in timer (both PLC leftovers): the band is 350px of
// static photograph in the design, and dropping them lets this stay a server
// component.

// Figma: the tab is 574 wide and 120 tall, with the title 58px in from its
// left edge and 39px down from its top. It is allowed to grow taller than 120
// if a page title runs to two lines — the design's own title is one line, and
// clipping a longer one would be worse than a slightly deeper tab.
const TAB =
  "inline-block rounded-t-[10px] bg-brand-primary-dark px-8 pb-8 pt-8 sm:min-w-[574px] lg:px-[58px] lg:pb-[37px] lg:pt-[39px]";

const HeroMedia = ({ hero }) => {
  if (hero?.mediaType === "video" && hero?.videoUrl) {
    return (
      <video
        className="h-full w-full object-cover"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
      >
        <source src={hero.videoUrl} type="video/mp4" />
      </video>
    );
  }
  if (hero?.mediaType === "image" && hero?.image?.asset) {
    return (
      <SanityImage
        image={hero.image}
        className="h-full w-full object-cover"
        sizes="100vw"
        priority
        loading="eager"
      />
    );
  }
  // No photograph set yet: a flat brand band still gives the tab something to
  // sit on, rather than collapsing the hero to just the title.
  return <div className="h-full w-full bg-brand-primary" />;
};

const InnerPageHero = ({ data }) => {
  const title = data?.hero?.title || data?.title;

  return (
    <section className="relative h-[220px] overflow-hidden md:h-[280px] lg:h-[350px]">
      <div className="absolute inset-0">
        <HeroMedia hero={data?.hero} />
      </div>

      {/* The tab is pinned to the band's bottom edge, and its left edge sits on
          the content column — the same `px-6` outside / `max-w-site` inside
          pairing every other band uses, so it lines up with the copy below. */}
      {title && (
        <div className="absolute inset-x-0 bottom-0 px-6">
          <div className="mx-auto max-w-site">
            <div className={cn(TAB)}>
              <h1 className="font-heading text-[28px] font-semibold leading-[1.1] text-white lg:text-[40px]">
                {title}
              </h1>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default InnerPageHero;
