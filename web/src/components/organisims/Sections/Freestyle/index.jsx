import SanityImage from "@/components/atoms/Images/SanityImage";
import { FadeInUpInView } from "@/components/animations";
import { sectionDelay, timing } from "@/components/animations/timing";
import { cn } from "@/lib/utils";
import { getBackground, PHOTO_OPACITY, sectionPad } from "../backgrounds";
import {
  ALIGNS,
  BLEEDS,
  BLOCK_BACKGROUNDS,
  BORDER_COLORS,
  BORDER_WIDTHS,
  CARD_SHADOW,
  FLAT_PADDINGS,
  GUTTERS,
  GAPS,
  HEADING_COLORS,
  MOBILE_ORDERS,
  PADDINGS,
  RADII,
  SECTION_RULES,
  SELF_ALIGNS,
  SPACINGS,
  SPANS,
  TEXT_ALIGNS,
  TEXT_COLORS,
  WIDTHS,
  resolveLayout,
} from "./tokens";
import {
  CardBlock,
  CtaBlock,
  DetailsBlock,
  EmbedBlock,
  MediaBlock,
  QuoteBlock,
  RichTextBlock,
  StatBlock,
  VideoBlock,
} from "./blocks";
import FormBlock from "./FormBlock";
import {
  AnnouncementsBlock,
  FiguresBlock,
  MxeneLayersBlock,
  NoticeBlock,
  TimelineBlock,
} from "./ectBlocks";

// Freestyle — the open-ended page-builder section. Section band (brand
// background + width) → token-resolved CSS grid → typed blocks, each possibly
// boxed into a card by its own background token. Subgrids nest exactly once.

const BLOCK_COMPONENTS = {
  fsRichText: RichTextBlock,
  fsMedia: MediaBlock,
  fsCard: CardBlock,
  fsCta: CtaBlock,
  fsVideo: VideoBlock,
  fsStat: StatBlock,
  fsQuote: QuoteBlock,
  fsEmbed: EmbedBlock,
  fsForm: FormBlock,
  fsDetails: DetailsBlock,
  fsFigures: FiguresBlock,
  fsTimeline: TimelineBlock,
  fsNotice: NoticeBlock,
  fsAnnouncements: AnnouncementsBlock,
  fsMxeneLayers: MxeneLayersBlock,
};

// The accent rule over a block (.platform-line li). `!` because a divided
// Row draws its own hairlines on the same children when it stacks.
const TOP_RULES = {
  primary: "!border-t-2 !border-t-brand-primary pt-7",
  accentAlt: "!border-t-2 !border-t-brand-accent-alt pt-7",
};

// Card accents cycle the brand hues by position, but the cycle must count
// CARDS — not blocks — or a heading sharing the grid shunts every accent one
// colour along. Maps each card's _key to its position among the cards.
const cardSequence = (blocks) => {
  const seq = new Map();
  let n = 0;
  (blocks || []).forEach((b) => {
    if (b._type === "fsCard") seq.set(b._key, n++);
  });
  return seq;
};

// Resolves a block's shared layout/style tokens to wrapper classes. `onDark`
// is what the block's CONTENT sits on: its own card surface if boxed,
// otherwise the section band.
const blockShell = (block, columnCount, sectionDark) => {
  const box = BLOCK_BACKGROUNDS[block.background || "none"];
  const border = BORDER_COLORS[block.borderColor];
  const boxed = Boolean(box || border); // background OR border makes it a card
  const span = Math.min(block.span || 1, columnCount);
  // Inline badge cards are compact list items — flat padding at every
  // breakpoint so a column of them holds a tight rhythm.
  const pads =
    block._type === "fsCard" && block.cardLayout === "inline"
      ? FLAT_PADDINGS
      : PADDINGS;
  const classes = cn(
    boxed && [pads[block.padding || "md"], RADII[block.corners ?? "none"]],
    box?.className,
    border && [BORDER_WIDTHS[block.borderWidth || "1"], border],
    boxed && block.shadow && CARD_SHADOW,
    // A boxed Row clips its children to its corners (the two application
    // panels inside one rounded frame).
    boxed && block._type === "fsSubgrid" && block.corners && block.corners !== "none" && "overflow-hidden",
    TOP_RULES[block.topRule],
    block.justifySelf && "lg:justify-self-end",
    // cards fill the row unless self-aligned
    boxed && !SELF_ALIGNS[block.alignSelf] && "h-full",
    span > 1 && SPANS[span],
    SELF_ALIGNS[block.alignSelf],
    MOBILE_ORDERS[block.mobileOrder],
    block.hideOnMobile && "hidden lg:block",
    block.hideOnDesktop && "lg:hidden",
    TEXT_ALIGNS[block.textAlign],
    HEADING_COLORS[block.headingColor],
    TEXT_COLORS[block.textColor],
    // A watermark is absolutely placed against this wrapper and clipped by
    // the card's own corners.
    block.watermark?.asset && "relative overflow-hidden",
  );
  return { classes, style: box?.style, onDark: box ? box.dark : sectionDark };
};

// A decorative image set into the bottom-left of a Row's card and multiplied
// into it — the Figma home intro card carries an atom illustration this way.
// It is deliberately NOT a block: it overlaps the grid and escapes the card's
// padding, which is exactly what a block must never do. Multiply is what makes
// a white-background illustration merge into a brand band instead of sitting
// on it as a white rectangle.
const Watermark = ({ image }) =>
  image?.asset ? (
    <div
      aria-hidden
      // A letterbox window rather than the whole illustration: the Figma masks
      // its atom to a 421×236 crop of the top of the artwork, which is what
      // keeps it a texture behind the heading instead of a picture competing
      // with it. Inset from the card's left edge by the card's own padding,
      // and flush with its bottom.
      className="pointer-events-none absolute bottom-0 left-6 aspect-[16/9] w-[min(52%,420px)] overflow-hidden mix-blend-multiply lg:left-12"
    >
      <SanityImage
        image={image}
        sizes="420px"
        className="absolute inset-0 h-full w-full object-cover object-top"
      />
    </div>
  ) : null;

// One nested grid level. Subgrid children render without their own scroll
// animation — the subgrid animates as a unit.
const Subgrid = ({ block, sectionDark }) => {
  const grid = resolveLayout(block.layout);
  const cards = cardSequence(block.blocks);
  return (
    <>
      <Watermark image={block.watermark} />
      <div
      className={cn(
        // `relative` keeps the grid above the watermark behind it.
        "relative grid grid-cols-1",
        grid.className,
        block.layout?.tabletTwoUp && "sm:grid-cols-2",
        GAPS[block.layout?.gap || "normal"],
        ALIGNS[block.layout?.alignY || "stretch"],
      )}
      style={grid.style}
    >
      {(block.blocks || []).map((child, ci) => {
        const Component = BLOCK_COMPONENTS[child._type];
        if (!Component) return null;
        const shell = blockShell(child, grid.count, sectionDark);
        return (
          <div key={child._key} className={shell.classes} style={shell.style}>
            <Component
              {...child}
              onDark={shell.onDark}
              blockIndex={cards.get(child._key) ?? ci}
            />
          </div>
        );
      })}
      </div>
    </>
  );
};

const Freestyle = ({
  layout,
  blocks,
  background = "white",
  backgroundImage,
  width = "contained",
  spacing = "normal",
  rules,
  anchorId,
  hiddenUntilLinked = false,
  first = false,
  index,
}) => {
  const bg = getBackground(background);
  const grid = resolveLayout(layout);
  const cards = cardSequence(blocks);
  const baseDelay = sectionDelay(index);
  // Spacing token wins; otherwise every band gets the shared rhythm.
  //
  // This deliberately does NOT special-case the first section any more. The
  // old rule dropped a white first band's top padding so it could tuck under
  // the hero, which is what the home page's intro card needs — but that card
  // asks for it explicitly with `spacing: 'flush'`, so the implicit rule only
  // ever fired on inner pages, where the hero is a photo band with a title tab
  // and the copy underneath has to breathe. The Lance design wants 87px there,
  // not zero.
  const pad = SPACINGS[spacing] || sectionPad();
  // With a photograph the band's colour comes from the tint over it, so the
  // flat background class is dropped — it would sit on top of the photo.
  const photo = backgroundImage?.asset ? bg.photoTint : null;

  return (
    <section
      id={anchorId || undefined}
      className={cn(
        pad,
        photo ? "relative" : bg.className,
        SECTION_RULES[rules],
        // Shown only while the URL hash names it; see .fs-reveal in globals.
        hiddenUntilLinked && anchorId && "fs-reveal",
      )}
      style={bg.style}
    >
      {photo && (
        <div
          aria-hidden
          // `isolate` gives the multiply below its own stacking context, and
          // the white base is what the 70% photograph composites onto — the
          // same order the Figma composes the band in.
          className="absolute inset-0 isolate overflow-hidden bg-white"
        >
          <SanityImage
            image={backgroundImage}
            sizes="100vw"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ opacity: PHOTO_OPACITY }}
          />
          <div
            className="absolute inset-0 mix-blend-multiply"
            style={{ backgroundImage: photo }}
          />
        </div>
      )}
      <div
        className={cn(
          WIDTHS[width] || WIDTHS.contained,
          // Above the photographic backdrop.
          photo && "relative",
          "grid grid-cols-1",
          grid.className,
          layout?.tabletTwoUp && "sm:grid-cols-2",
          GAPS[layout?.gap || "normal"],
          ALIGNS[layout?.alignY || "stretch"],
        )}
        style={{
          ...grid.style,
          "--fs-gutter": GUTTERS[width] || GUTTERS.contained,
        }}
      >
        {(blocks || []).map((block, i) => {
          const isSubgrid = block._type === "fsSubgrid";
          const Component = isSubgrid ? Subgrid : BLOCK_COMPONENTS[block._type];
          if (!Component) return null;
          const shell = blockShell(block, grid.count, bg.dark);
          let content = isSubgrid ? (
            <Subgrid block={block} sectionDark={shell.onDark} />
          ) : (
            <Component
              {...block}
              onDark={shell.onDark}
              blockIndex={cards.get(block._key) ?? i}
            />
          );
          // Bleed lives on an inner wrapper: the animation wrapper sets an
          // inline `transform`, which would stomp the bleed's translate.
          // (`true` = legacy boolean value, kept as full-bleed.)
          const bleed = BLEEDS[block.bleed === true ? "full" : block.bleed];
          if (bleed) content = <div className={bleed}>{content}</div>;
          // 'none' opts out of the entrance animation; everything else rises
          // in on the section's delay tier with a sibling stagger.
          if (block.animation === "none") {
            return (
              <div key={block._key} className={shell.classes} style={shell.style}>
                {content}
              </div>
            );
          }
          return (
            <FadeInUpInView
              key={block._key}
              delay={baseDelay + i * timing.step}
              className={shell.classes}
              style={shell.style}
            >
              {content}
            </FadeInUpInView>
          );
        })}
      </div>
    </section>
  );
};

export default Freestyle;
