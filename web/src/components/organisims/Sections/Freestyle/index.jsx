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
import SubscribeBlock from "./SubscribeBlock";
import DocumentArchiveBlock from "./DocumentArchiveBlock";
import {
  AnnouncementsBlock,
  DocumentsBlock,
  FiguresBlock,
  MxeneLayersBlock,
  NoticeBlock,
  SharePriceBlock,
  TableBlock,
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
  fsTable: TableBlock,
  fsDocuments: DocumentsBlock,
  fsSharePrice: SharePriceBlock,
  fsSubscribe: SubscribeBlock,
  fsDocumentArchive: DocumentArchiveBlock,
};

const MEDIA_TYPES = new Set(["fsMedia", "fsVideo", "fsTable", "fsFigures"]);

// The accent rule over a block (.platform-line li). `!` because a divided
// Row draws its own hairlines on the same children when it stacks.
const TOP_RULES = {
  primary: "!border-t-2 !border-t-brand-primary pt-7",
  accentAlt: "!border-t-2 !border-t-brand-accent-alt pt-7",
  grey: "!border-t !border-t-brand-rule pt-6",
};

// On a card (a block with its own border) the rule replaces the card's top
// edge instead (.route.mx / .route.pf), and the card's padding stays.
const TOP_RULES_BOXED = {
  primary: "!border-t-[3px] !border-t-brand-primary",
  accentAlt: "!border-t-[3px] !border-t-brand-accent-alt",
  grey: "",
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
// The vertical gap each layout gap token leaves between stacked blocks, so a
// block can pull itself up to sit close under the one above (a source note
// under a table or a row of cards).
const GAP_Y = { tight: 16, normal: 32, roomy: 48, wide: 32 };
// Close-above space: 12px under a table, 24px for a note closing a section.
const CLOSE_ABOVE = { close: 12, more: 24 };
const ACTIONS_GAP = 32;

const blockShell = (block, columnCount, sectionDark, gap = "normal", prev) => {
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
  // A Text block that is only a visually hidden heading takes no room, so it
  // adds no gap to the grid either.
  const srOnly =
    block._type === "fsRichText" &&
    block.hideHeading &&
    !block.body?.length &&
    !block.buttons?.length &&
    !block.eyebrow;
  const classes = cn(
    srOnly && "sr-only",
    boxed && [pads[block.padding || "md"], RADII[block.corners ?? "none"]],
    box?.className,
    border && [BORDER_WIDTHS[block.borderWidth || "1"], border],
    boxed && block.shadow && CARD_SHADOW,
    // A boxed Row clips its children to its corners (the two application
    // panels inside one rounded frame).
    boxed && block._type === "fsSubgrid" && block.corners && block.corners !== "none" && "overflow-hidden",
    (border ? TOP_RULES_BOXED : TOP_RULES)[block.topRule],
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
    // The design sets intro copy (.lede) a shade darker than other soft copy.
    block.textColor === "soft" && block.textSize === "lead"
      ? "[&_p]:text-[#2b4252]"
      : TEXT_COLORS[block.textColor],
    // A watermark is absolutely placed against this wrapper and clipped by
    // the card's own corners.
    block.watermark?.asset && "relative overflow-hidden",
  );
  const gapY = GAP_Y[gap] || 0;
  // Under text that ends in a paragraph, the paragraph's own bottom margin is
  // the space (as in the design, where the note's margin collapses into it).
  const closeTo =
    prev?._type === "fsRichText" &&
    prev.body?.length &&
    !prev.buttons?.length &&
    !prev.buttonNote?.length
      ? 0
      : CLOSE_ABOVE[block.closeAboveSpace] ?? CLOSE_ABOVE.close;
  // A block of nothing but buttons under another block is the design's
  // .actions row: 32px above it, whatever the section gap.
  const actionsOnly =
    prev &&
    block._type === "fsRichText" &&
    block.buttons?.length &&
    !block.heading &&
    !block.body?.length &&
    !block.eyebrow &&
    !block.tagline;
  const style =
    block.closeAbove && gapY > closeTo
      ? { ...box?.style, marginTop: closeTo - gapY }
      : actionsOnly && gapY > ACTIONS_GAP
        ? { ...box?.style, marginTop: ACTIONS_GAP - gapY }
        : box?.style;
  return { classes, style, onDark: box ? box.dark : sectionDark, actionsOnly };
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
        // A caption at the foot of a column is a <p class="cap"> in the
        // design, so it keeps the paragraph's 1em below it.
        "[&>:last-child_figcaption]:mb-[1em]",
        grid.className,
        block.layout?.tabletTwoUp && "sm:grid-cols-2",
        block.layout?.phoneTwoUp && "grid-cols-2",
        GAPS[block.layout?.gap || "normal"],
        ALIGNS[block.layout?.alignY || "stretch"],
      )}
      style={grid.style}
    >
      {(block.blocks || []).map((child, ci) => {
        const Component = BLOCK_COMPONENTS[child._type];
        if (!Component) return null;
        const shell = blockShell(
          child,
          grid.count,
          sectionDark,
          block.layout?.gap || "normal",
          block.blocks[ci - 1],
        );
        // Text above a photo, video or table (fsFigures is the .sheet table) drops its last paragraph's
        // bottom margin (ect.css, .fs-before-media).
        const beforeMedia = MEDIA_TYPES.has(block.blocks[ci + 1]?._type);
        // A "divided" row that wraps: the first cell of each new line has no
        // rule or padding on its left (the design's .grid4 nth-child(3)).
        const wrapStart =
          block.layout?.gap === "divided" &&
          ci > 0 &&
          grid.count > 1 &&
          ci % grid.count === 0;
        return (
          <div
            key={child._key}
            className={cn(
              shell.classes,
              beforeMedia && "fs-before-media",
              wrapStart && "lg:!border-l-0 lg:!pl-0",
            )}
            style={shell.style}
          >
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
  // and the copy underneath has to breathe.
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
          layout?.phoneTwoUp && "grid-cols-2",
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
          const shell = blockShell(
            block,
            grid.count,
            bg.dark,
            layout?.gap || "normal",
            blocks[i - 1],
          );
          // A group heading after a list of people sits 24px further down
          // (the design's .head margin-top:72px after .people).
          if (blocks[i - 1]?.layout?.gap === "ruled") {
            shell.classes = cn(shell.classes, "mt-6");
          }
          // The home page's link row is a <p class="actions">, so at the foot
          // of a section it keeps the paragraph's 18px below it.
          if (shell.actionsOnly && !block.buttonNote?.length && i === blocks.length - 1) {
            shell.classes = cn(shell.classes, "mb-[18px]");
          }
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
