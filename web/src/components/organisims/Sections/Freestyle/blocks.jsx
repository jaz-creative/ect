import SanityImage from "@/components/atoms/Images/SanityImage";
import AssetImage from "@/components/atoms/Images/AssetImage";
import ButtonLink from "@/components/atoms/ButtonLink";
import PortableContent from "@/components/atoms/PortableContent";
import VideoFacade from "./VideoFacade";
import LoopVideo from "./LoopVideo";
import { cn } from "@/lib/utils";
import {
  BADGE_ACCENTS,
  BADGE_ACCENT_HEX,
  BODY_COLUMNS,
  DETAIL_GAPS,
  DETAIL_SIZES,
  EYEBROW_COLORS,
  EYEBROW_SIZES,
  HEADING_MARGINS,
  HEADING_MEASURES,
  HEADING_SPACINGS,
  LIST_STYLES,
  TAGLINE_COLORS,
  HEADING_SIZES,
  MEDIA_ASPECTS,
  MEDIA_FRAMES,
  MEDIA_CUSTOM_HEIGHT_CLASS,
  MEDIA_HEIGHTS,
  MEDIA_MAX_WIDTHS,
  PILL_TINT_ALPHA,
  RADII,
  TEXT_MEASURES,
  TEXT_SIZES,
  readableInk,
} from "./tokens";

// The per-type Freestyle block renderers. Each receives its Sanity block data
// plus `onDark` — whether the surface behind it (section band or its own card
// background) is dark, which drives text colour. Box styling (padding, corners,
// shadow) is applied by the wrapper in index.jsx, not here.

// An explicit colour token is applied by the wrapper in index.jsx as a child
// selector of the SAME specificity as these classes, so a tie would be broken
// by stylesheet order rather than intent. When a token is set, the component
// simply doesn't emit its own auto-contrast colour and the token stands alone.
const auto = (token) => !token || token === "auto";

const headingClass = (onDark, size, headingColor, measure) =>
  cn(
    HEADING_SIZES[size] || HEADING_SIZES.base,
    HEADING_MEASURES[measure],
    "font-heading font-semibold",
    // ECT headings are ink on light surfaces, white on dark.
    auto(headingColor) && (onDark ? "text-white" : "text-brand-text"),
  );

// Blocks render an h3 by default; `headingLevel` promotes a section's leading
// heading so the page outline stays h1 → h2 → h3.
const Heading = ({ level, className, children }) => {
  const Tag = level === "h1" || level === "h2" ? level : "h3";
  return <Tag className={className}>{children}</Tag>;
};

// Small uppercase label that names a band above its heading ("Contact",
// "Offices"). Auto is the light accent on dark, Navy on light. A span rather
// than a <p>: the block's body text colour targets paragraphs, and would
// otherwise repaint the eyebrow too.
const Eyebrow = ({ text, size, color, onDark }) =>
  text ? (
    <span
      className={cn(
        "block",
        EYEBROW_SIZES[size] || EYEBROW_SIZES.base,
        EYEBROW_COLORS[color] ||
          (onDark ? "text-brand-accent" : "text-brand-primary"),
      )}
    >
      {text}
    </span>
  ) : null;

// Heading accent: words wrapped in *asterisks* render in the block's accent
// colour, e.g. "Destroying *forever chemicals*". 'auto' picks a colour that
// pops against the surface.
const ACCENT_CLASSES = {
  primary: "text-brand-primary",
  primaryLight: "text-brand-primary-light",
  accent: "text-brand-accent",
  accentAlt: "text-brand-accent-alt",
  white: "text-white",
};
const Accent = ({ text, token, onDark }) => {
  if (!text) return null;
  const cls =
    ACCENT_CLASSES[token] ||
    (onDark ? ACCENT_CLASSES.accent : ACCENT_CLASSES.primary);
  return text.split(/(\*[^*]+\*)/g).map((part, i) =>
    part.length > 2 && part.startsWith("*") && part.endsWith("*") ? (
      <span key={i} className={cls}>
        {part.slice(1, -1)}
      </span>
    ) : (
      part
    ),
  );
};

// PortableContent sets a fixed size on every <p> (`.text-body`), which beats
// the size set here on the wrapper. For anything other than the base size the
// paragraphs are told to inherit it, or "Large" and "Lead" change nothing.
const INHERIT_SIZE = "[&_p]:[font-size:inherit] [&_p]:[line-height:inherit]";

const proseClass = (onDark, size, textColor) =>
  cn(
    "font-body",
    TEXT_SIZES[size] || TEXT_SIZES.base,
    TEXT_SIZES[size] && size !== "base" && INHERIT_SIZE,
    auto(textColor) &&
      // The PortableContent renderers hardcode a dark ink on paragraphs, list
      // items and inline links, so each has to be overridden here or it stays
      // dark blue on a dark band.
      (onDark
        ? "text-[#e3eef4] [&_p]:text-[#e3eef4] [&_li]:text-[#e3eef4] [&_p_a]:text-white [&_li_a]:text-white [&_p_a]:underline [&_li_a]:underline"
        : "text-brand-text [&_p]:text-brand-text [&_li]:text-brand-text"),
  );

// The design's .actions row: 32px under the copy, 12px x 16px between
// buttons. `flush` drops the top margin when the buttons are all the block
// holds; `pinned` pushes them to the foot of a card (.app .push, and
// .route .push with its 12px above when the card has a border). A row of
// only text links runs inline like the design's, wrapping as a sentence.
const isTextLink = (button, buttonStyle) =>
  String(
    button.variant && button.variant !== "auto" ? button.variant : buttonStyle,
  ).startsWith("link");

const Buttons = ({
  buttons,
  onDark,
  center,
  right,
  buttonStyle,
  flush,
  pinned,
  pinGap,
}) =>
  buttons?.length > 0 ? (
    <div
      className={cn(
        buttons.every((b) => isTextLink(b, buttonStyle))
          ? "block leading-[1.6] [&>a]:!inline [&>a:not(:last-child)]:mr-[14px]"
          : "flex flex-wrap items-center gap-x-4 gap-y-3",
        pinned ? cn("mt-auto", pinGap && "pt-3") : !flush && "mt-8",
        center && "justify-center",
        right && "lg:justify-end",
      )}
    >
      {buttons.map((button, i) => (
        <ButtonLink
          key={i}
          button={button}
          onDark={onDark}
          // 'Auto' → solid white on the Navy bands, solid Navy on light ones.
          variant={
            auto(buttonStyle)
              ? onDark
                ? "solidWhite"
                : "primary"
              : buttonStyle
          }
        />
      ))}
    </div>
  ) : null;

// Space above a text block's small print (buttonNoteSpacing).
const BUTTON_NOTE_SPACING = { close: "mt-3", normal: "mt-4", apart: "mt-8" };

// A short coloured line straight under a heading. Under a panel heading it
// has room to breathe (.app .tag); under a board member's name (.person .role)
// or a partner (.chain .what, 14px) it sits close.
const TAGLINE_FITS = {
  person: "text-[15px] mb-2.5",
  medium: "text-[14px] mb-3.5",
  small: "text-[15px] mb-3.5",
  // .compare: a plain 18px line under the panel heading.
  base: "text-[18px] font-normal mb-4",
};
const Tagline = ({ text, color, onDark, headingSize }) =>
  text ? (
    <span
      className={cn(
        "block font-medium leading-[1.6]",
        TAGLINE_FITS[headingSize] || "text-[15px] mb-[22px]",
        TAGLINE_COLORS[color] ||
          (onDark
            ? headingSize === "base"
              ? "text-[#BDE8DE]" // .compare .rem
              : "text-[#9ed6f0]"
            : "text-brand-primary"),
      )}
    >
      {text}
    </span>
  ) : null;

// SanityImage feeds width/height from the Sanity image builder, so a cover
// crop is done with CSS rather than next/image's `fill` (passing both `fill`
// and width/height is an error). The classes below let the intrinsic size act
// as the aspect hint while the box does the cropping.
const CoverImage = ({ image, sizes, className }) => (
  <SanityImage
    image={image}
    sizes={sizes}
    className={cn("absolute inset-0 h-full w-full object-cover", className)}
  />
);

export const RichTextBlock = ({
  eyebrow,
  eyebrowSize,
  eyebrowColor,
  heading,
  body,
  buttons,
  onDark,
  textAlign,
  headingAccent,
  headingSize,
  headingLevel,
  headingColor,
  textSize,
  textColor,
  measure,
  bodyColumns,
  buttonStyle,
  headingSpacing,
  headingMeasure,
  tagline,
  taglineColor,
  listStyle,
  pinButtons,
  hideHeading,
  buttonNote,
  buttonNoteSpacing,
  buttonNoteSize,
  borderColor,
  beside,
}) => {
  // .head / .cta: heading left, intro or buttons right, wrapping underneath
  // when the two don't fit on one line.
  const sideBy =
    heading && !hideHeading && ["intro", "buttons"].includes(beside) && beside;
  const headingEl = heading && (
    <Heading
      level={headingLevel}
      className={
        hideHeading
          ? "sr-only"
          : cn(
              sideBy
                ? "mb-0"
                : HEADING_SPACINGS[headingSpacing] ||
                    HEADING_MARGINS[headingSize] ||
                    HEADING_MARGINS.base,
              headingClass(onDark, headingSize, headingColor, headingMeasure),
            )
      }
    >
      <Accent text={heading} token={headingAccent} onDark={onDark} />
    </Heading>
  );
  const bodyEl = body && (
    <div
      className={cn(
        proseClass(onDark, textSize, textColor),
        TEXT_MEASURES[measure],
        BODY_COLUMNS[bodyColumns],
        LIST_STYLES[listStyle],
        listStyle === "flow" && onDark && "on-dark",
        measure === "narrow" && textAlign === "center" && "mx-auto",
        sideBy === "intro" && "[&_p]:m-0",
      )}
    >
      <PortableContent value={body} />
    </div>
  );
  const buttonsEl = (
    <Buttons
      buttons={buttons}
      onDark={onDark}
      center={textAlign === "center"}
      right={textAlign === "right"}
      buttonStyle={buttonStyle}
      flush={sideBy === "buttons" || (!heading && !body && !eyebrow)}
      pinned={pinButtons}
      pinGap={Boolean(borderColor)}
    />
  );
  return (
    <div className={cn(pinButtons && "flex h-full flex-col")}>
      <Eyebrow
        text={eyebrow}
        size={eyebrowSize}
        color={eyebrowColor}
        onDark={onDark}
      />
      {sideBy ? (
        <div
          className={cn(
            "flex flex-wrap justify-between",
            sideBy === "intro"
              ? "items-end gap-x-12 gap-y-4"
              : "items-center gap-x-12 gap-y-6",
          )}
        >
          {headingEl}
          {sideBy === "intro" ? bodyEl : buttonsEl}
        </div>
      ) : (
        headingEl
      )}
      <Tagline
        text={tagline}
        color={taglineColor}
        onDark={onDark}
        headingSize={headingSize}
      />
      {sideBy !== "intro" && bodyEl}
      {sideBy !== "buttons" && buttonsEl}
      {buttonNote?.length > 0 && (
        <div
          className={cn(
            BUTTON_NOTE_SPACING[buttonNoteSpacing] || BUTTON_NOTE_SPACING.close,
            // "body" is the contact cards' note (16px in .route's colour).
            buttonNoteSize === "body"
              ? cn(
                  proseClass(onDark, "smallPlus", "auto"),
                  "[&_p]:!leading-[1.5] [&_.portable-content>div:last-child>.portable-p]:mb-0",
                  !onDark && "[&_p]:!text-[#34495A]",
                )
              : cn(proseClass(onDark, "note", "auto"), !onDark && "[&_p]:text-brand-grey"),
          )}
        >
          <PortableContent value={buttonNote} />
        </div>
      )}
    </div>
  );
};

export const MediaBlock = ({
  image,
  caption,
  fit,
  height,
  heightCustom,
  aspect,
  maxWidth,
  corners,
  frame,
  overlay,
  overlayImage,
  onDark,
  textAlign,
}) => {
  if (!image?.asset) return null;
  // A fixed height wins over a shape, and a shape wins over natural fit —
  // both crop, so the most specific instruction takes precedence.
  const custom = height === "custom" && heightCustom;
  const bannerClass =
    (custom ? MEDIA_CUSTOM_HEIGHT_CLASS : MEDIA_HEIGHTS[height]) ||
    MEDIA_ASPECTS[aspect];
  const cover = Boolean(bannerClass) || fit === "cover";
  const radius = RADII[corners ?? "none"];
  // Drawn on the image frame rather than the block, so it hugs the photo.
  const rule = MEDIA_FRAMES[frame];
  // A capped image is only as wide as its token allows, so it needs to know
  // which edge to sit against — it follows the block's text alignment. It
  // always centres on mobile: once the columns stack, an image shoved to one
  // edge of a full-width block just reads as broken alignment.
  // A shape (aspect) crops but keeps the image's width, so it can be capped
  // too; a fixed height or a fill-the-cell cover can't.
  const sized = custom || MEDIA_HEIGHTS[height] || (cover && !MEDIA_ASPECTS[aspect]);
  const cap = !sized && MEDIA_MAX_WIDTHS[maxWidth];
  const capAlign = cap
    ? { right: "mx-auto lg:mr-0", left: "mx-auto lg:ml-0" }[textAlign] ||
      "mx-auto"
    : "";
  return (
    <figure className={cn(cover && !bannerClass && "h-full", cap, capAlign)}>
      <div
        className={cn(
          "overflow-hidden",
          radius,
          rule,
          bannerClass
            ? `relative ${bannerClass}`
            : cover
              ? "relative h-full min-h-[240px]"
              : "",
        )}
        style={custom ? { "--fs-media-h": `${heightCustom}px` } : undefined}
      >
        {cover ? (
          <CoverImage image={image} sizes="(max-width: 1024px) 100vw, 1280px" />
        ) : (
          <SanityImage
            image={image}
            sizes="(max-width: 1024px) 100vw, 640px"
            className="h-auto w-full"
          />
        )}
        {/* Tinted scrim + centred mark — for a reversed logo that has to read
            over an arbitrary photo. */}
        {overlay && overlay !== "none" && (
          <div
            className={cn(
              "absolute inset-0",
              overlay === "light" ? "bg-white/60" : "bg-brand-primary-dark/60",
            )}
          />
        )}
        {overlayImage?.asset && (
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <div className="relative h-[80px] w-[150px] lg:h-[105px] lg:w-[182px]">
              <CoverImage
                image={overlayImage}
                sizes="182px"
                className="object-contain"
              />
            </div>
          </div>
        )}
      </div>
      {caption && (
        <figcaption
          className={cn(
            // .cap (a photo at the foot of a column also keeps 1em under its
            // caption, set on the Subgrid in index.jsx).
            "mt-2.5 text-[13px] leading-[1.6]",
            onDark ? "text-white/80" : "text-brand-grey",
          )}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
};

const Check = () => (
  <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5" aria-hidden>
    <path
      d="M4 10.5l3.5 3.5L16 5.5"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Capability-list card: a badge at the left, heading (and any copy) beside it.
// `badgeAccent: 'auto'` cycles the brand hues by grid position, which is what
// gives a run of these cards its multi-coloured look.
const InlineCard = ({
  heading,
  body,
  button,
  icon,
  badge = "tick",
  badgeAccent,
  onDark,
  headingAccent,
  blockIndex = 0,
}) => {
  const accent =
    BADGE_ACCENT_HEX[badgeAccent] ||
    BADGE_ACCENTS[blockIndex % BADGE_ACCENTS.length];
  return (
    <div className="flex gap-4">
      {badge === "icon" && icon?.asset ? (
        <span className="shrink-0">
          <AssetImage
            image={icon}
            sizes="48px"
            className="h-12 w-12 object-contain"
          />
        </span>
      ) : badge === "tick" ? (
        <span
          aria-hidden
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
          style={
            onDark
              ? { backgroundColor: "rgba(255,255,255,0.15)", color: "#fff" }
              : // Same tint-on-tint legibility problem as the pill card.
                { backgroundColor: `${accent}1F`, color: readableInk(accent) }
          }
        >
          <Check />
        </span>
      ) : null}
      <div className="self-center">
        {heading && (
          <h3
            className={cn(
              "font-heading text-[19px] font-semibold leading-snug",
              onDark ? "text-white" : "text-brand-primary",
            )}
          >
            <Accent text={heading} token={headingAccent} onDark={onDark} />
          </h3>
        )}
        {body && (
          <div className={cn(proseClass(onDark), "mt-1.5 !text-[16px]")}>
            <PortableContent value={body} />
          </div>
        )}
        {button?.text && (
          <div className="mt-4">
            <ButtonLink
              button={button}
              variant={onDark ? "accent" : "primary"}
            />
          </div>
        )}
      </div>
    </div>
  );
};

// Ruled card — the Figma icon-feature treatment: an icon, a short accent rule
// beneath it, then the copy. Used in a 4-up row under the home intro.
const RuledCard = ({
  heading,
  body,
  button,
  icon,
  badgeAccent,
  onDark,
  headingAccent,
  blockIndex = 0,
}) => {
  const accent =
    BADGE_ACCENT_HEX[badgeAccent] ||
    BADGE_ACCENTS[blockIndex % BADGE_ACCENTS.length];
  return (
    <div className="flex h-full flex-col">
      {/* Figma: a ~76px two-tone line icon, 24px of air, then the rule. The
          icons are SVG, so they route through AssetImage — see that file. */}
      {icon?.asset && (
        <div className="mb-6">
          <AssetImage
            image={icon}
            sizes="96px"
            className="h-[76px] w-auto object-contain object-left"
          />
        </div>
      )}
      {/* The rule is the card's accent — a 250×4 bar in the Figma. */}
      <div
        aria-hidden
        className="mb-4 h-1 w-full"
        style={{ backgroundColor: accent }}
      />
      {heading && (
        <h3
          className={cn(
            "font-heading mb-2 text-[16px] font-semibold leading-[22px]",
            onDark ? "text-white" : "text-brand-primary",
          )}
        >
          <Accent text={heading} token={headingAccent} onDark={onDark} />
        </h3>
      )}
      {body && (
        <div
          className={cn(
            proseClass(onDark),
            "grow !text-[15px] leading-snug",
            INHERIT_SIZE,
          )}
        >
          <PortableContent value={body} />
        </div>
      )}
      {button?.text && (
        <div className="mt-4">
          <ButtonLink button={button} variant={onDark ? "accent" : "primary"} />
        </div>
      )}
    </div>
  );
};

// Pill card — a tinted single-line row with a filled check. One accent token
// drives the tint, the icon and the label, so a row of pills stays coherent.
const PillCard = ({ heading, badgeAccent, blockIndex = 0 }) => {
  const accent =
    BADGE_ACCENT_HEX[badgeAccent] ||
    BADGE_ACCENTS[blockIndex % BADGE_ACCENTS.length];
  if (!heading) return null;
  // The tint keeps the accent's identity; the ink drops to Dark Blue when the
  // accent is too light to read against its own tint (see readableInk).
  const ink = readableInk(accent);
  return (
    <div
      className="flex min-h-[60px] items-center gap-4 rounded-full px-6 py-3"
      style={{ backgroundColor: `${accent}${PILL_TINT_ALPHA}` }}
    >
      <span className="shrink-0" style={{ color: ink }} aria-hidden>
        <Check />
      </span>
      <span
        className="font-heading text-[18px] font-semibold leading-snug"
        style={{ color: ink }}
      >
        {heading}
      </span>
    </div>
  );
};

const StackedCard = ({
  image,
  heading,
  body,
  button,
  onDark,
  headingAccent,
}) => (
  <div className="flex h-full flex-col">
    {image?.asset && (
      <div className="relative mb-5 aspect-[3/2] w-full overflow-hidden">
        <CoverImage image={image} sizes="(max-width: 1024px) 100vw, 420px" />
      </div>
    )}
    {heading && (
      <h3
        className={cn(
          "font-heading mb-3 text-xl font-semibold lg:text-[22px]",
          onDark ? "text-white" : "text-brand-primary",
        )}
      >
        <Accent text={heading} token={headingAccent} onDark={onDark} />
      </h3>
    )}
    {body && (
      <div className={cn(proseClass(onDark), "grow !text-[16px]")}>
        <PortableContent value={body} />
      </div>
    )}
    {button?.text && (
      <div className="mt-5">
        <ButtonLink button={button} variant={onDark ? "accent" : "primary"} />
      </div>
    )}
  </div>
);

export const CardBlock = ({ cardLayout, ...props }) =>
  cardLayout === "pill" ? (
    <PillCard {...props} />
  ) : cardLayout === "ruled" ? (
    <RuledCard {...props} />
  ) : cardLayout === "inline" ? (
    <InlineCard {...props} />
  ) : (
    <StackedCard {...props} />
  );

export const CtaBlock = ({
  eyebrow,
  eyebrowSize,
  eyebrowColor,
  heading,
  text,
  buttons,
  onDark,
  textAlign,
  headingAccent,
  headingSize,
  headingLevel,
  headingColor,
  headingMeasure,
  buttonStyle,
}) => (
  <div>
    <Eyebrow
      text={eyebrow}
      size={eyebrowSize}
      color={eyebrowColor}
      onDark={onDark}
    />
    {heading && (
      <Heading
        level={headingLevel}
        className={headingClass(
          onDark,
          headingSize,
          headingColor,
          headingMeasure,
        )}
      >
        <Accent text={heading} token={headingAccent} onDark={onDark} />
      </Heading>
    )}
    {text && (
      <p
        className={cn(
          "font-body mt-3 text-[18px]",
          onDark ? "text-white/90" : "text-brand-text",
        )}
      >
        {text}
      </p>
    )}
    <Buttons
      buttons={buttons}
      onDark={onDark}
      center={textAlign !== "left"}
      buttonStyle={buttonStyle}
    />
  </div>
);

// What tapping a detail does follows from its type, so editors never build
// tel:/mailto: links by hand. Fax, ABN and addresses have nowhere to go.
const detailHref = (type, value) =>
  type === "phone"
    ? `tel:${value.replace(/[^\d+]/g, "")}`
    : type === "email"
      ? `mailto:${value.trim()}`
      : null;

const detailValueClass = (type, size, onDark, linked) => {
  if (linked) {
    if (onDark)
      return "text-white transition-colors group-hover:text-brand-accent";
    // An office's numbers read as links in blue; a large or medium figure
    // stays dark and only turns blue on hover, so it doesn't shout.
    return size === "small"
      ? "text-brand-primary group-hover:underline"
      : "text-brand-primary-dark transition-colors group-hover:text-brand-primary";
  }
  if (type === "address")
    return onDark ? "text-white/70" : "text-brand-primary-dark/70";
  return onDark ? "text-white/80" : "text-brand-primary-dark";
};

const Detail = ({ type = "text", label, value, size, onDark }) => {
  if (!value) return null;
  const href = detailHref(type, value);
  const inner = (
    <>
      {label && (
        <span
          className={cn(
            "font-heading block text-[12px] font-semibold uppercase tracking-[0.18em]",
            onDark ? "text-white/50" : "text-brand-primary-dark/50",
          )}
        >
          {label}
        </span>
      )}
      <span
        className={cn(
          "font-body block break-words",
          DETAIL_SIZES[size],
          label && "mt-1",
          type === "address" && "whitespace-pre-line",
          detailValueClass(type, size, onDark, Boolean(href)),
        )}
      >
        {value}
      </span>
    </>
  );
  // An address sits apart from the numbers under it, as on a letterhead.
  const spacing = type === "address" && "mb-3 last:mb-0";
  return href ? (
    <a href={href} className={cn("group block", spacing)}>
      {inner}
    </a>
  ) : (
    <div className={cn(spacing)}>{inner}</div>
  );
};

export const DetailsBlock = ({
  eyebrow,
  eyebrowSize,
  eyebrowColor,
  heading,
  items,
  buttons,
  size = "small",
  arrangement = "stack",
  buttonStyle,
  onDark,
  textAlign,
}) => {
  const row = arrangement === "row";
  const sz = DETAIL_SIZES[size] ? size : "small";
  return (
    <div>
      <Eyebrow
        text={eyebrow}
        size={eyebrowSize}
        color={eyebrowColor}
        onDark={onDark}
      />
      {heading && (
        <h3
          className={cn(
            "font-heading text-[20px] font-semibold leading-[1.2]",
            onDark ? "text-white" : "text-brand-primary-dark",
          )}
        >
          {heading}
        </h3>
      )}
      {items?.length > 0 && (
        <div
          className={cn(
            row
              ? "flex flex-wrap items-start gap-x-12 gap-y-6"
              : ["flex flex-col", DETAIL_GAPS[sz]],
            heading && "mt-3",
          )}
        >
          {items.map((item, i) => (
            <Detail key={item._key || i} {...item} size={sz} onDark={onDark} />
          ))}
          {/* In a row the buttons sit at the end of the strip, level with
              the details, rather than on a line of their own. */}
          {row &&
            buttons?.map((button, i) => (
              <ButtonLink
                key={i}
                button={button}
                variant={
                  auto(buttonStyle)
                    ? onDark
                      ? "accent"
                      : "primary"
                    : buttonStyle
                }
              />
            ))}
        </div>
      )}
      {(!row || !items?.length) && (
        <Buttons
          buttons={buttons}
          onDark={onDark}
          center={textAlign === "center"}
          buttonStyle={buttonStyle}
        />
      )}
    </div>
  );
};

// YouTube / Vimeo URLs become iframe embeds; anything else plays as <video>.
const embedSrc = (url) => {
  const yt = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/,
  );
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
};

export const VideoBlock = ({
  url,
  file,
  poster,
  caption,
  corners,
  onDark,
  playback,
  description,
}) => {
  // An uploaded file (or a direct .mp4) set to loop plays like the design's
  // .site-video: silent, on repeat, no controls.
  const fileUrl = file?.url;
  if (playback === "loop" && (fileUrl || (url && !embedSrc(url)))) {
    return (
      <LoopVideo
        src={fileUrl || url}
        poster={poster}
        label={description || caption}
        className={RADII[corners ?? "soft"]}
      />
    );
  }
  if (fileUrl && !url) url = fileUrl;
  // A poster on its own is a valid state: the band can be composed and
  // reviewed before anyone has the final video link.
  if (!url && !poster?.asset) return null;
  const src = url ? embedSrc(url) : null;
  const frameClass = cn(
    "relative aspect-video w-full overflow-hidden bg-brand-primary-dark/20",
    RADII[corners ?? "none"],
  );
  return (
    <figure>
      {/* The facade covers embeds and the not-yet-linked state. A direct .mp4
          plays in a <video> element, which carries its own poster frame. */}
      {poster?.asset && (src || !url) ? (
        <VideoFacade
          poster={poster}
          src={src}
          title={caption}
          className={frameClass}
        />
      ) : (
        <div className={frameClass}>
          {src ? (
            <iframe
              src={src}
              title={caption || "Video"}
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video
              src={url}
              controls
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
        </div>
      )}
      {caption && (
        <figcaption
          className={cn(
            "mt-3 text-[15px]",
            onDark ? "text-white/80" : "text-brand-text/70",
          )}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
};

export const StatBlock = ({ value, label, caption, onDark }) => (
  <div>
    <p
      className={cn(
        "font-heading text-4xl font-semibold lg:text-5xl",
        onDark ? "text-white" : "text-brand-primary",
      )}
    >
      {value}
    </p>
    {label && (
      <p
        className={cn(
          "font-heading mt-2 text-[18px] font-semibold",
          onDark ? "text-white/90" : "text-brand-text",
        )}
      >
        {label}
      </p>
    )}
    {caption && (
      <p
        className={cn(
          "font-body mt-1 text-[14px]",
          onDark ? "text-white/70" : "text-brand-text/60",
        )}
      >
        {caption}
      </p>
    )}
  </div>
);

// Centring a quote switches it to the testimonial-band treatment: larger type,
// a rule under the quote, and the attribution stacked beneath. Left- or
// right-aligned it stays a compact pull quote with inline attribution.
export const QuoteBlock = ({ quote, author, company, onDark, textAlign }) => {
  if (!quote) return null;
  const centred = textAlign === "center";
  // Don't double up when the copy already carries its own quotation marks.
  const quoted = /^\s*["'“‘«]/.test(quote);
  return (
    <blockquote>
      <p
        className={cn(
          "font-body font-normal italic leading-snug",
          centred ? "text-2xl lg:text-[30px]" : "text-xl lg:text-[24px]",
          onDark ? "text-white" : "text-brand-text",
        )}
      >
        {quoted ? quote : `“${quote}”`}
      </p>
      {(author || company) && (
        <footer className={onDark ? "text-white/90" : "text-brand-text/70"}>
          {centred && (
            <div
              aria-hidden
              className={cn(
                "mx-auto mt-8 h-px w-12",
                onDark ? "bg-white/70" : "bg-brand-text/40",
              )}
            />
          )}
          {centred ? (
            <>
              {author && <p className="mt-6 text-[20px] italic">{author}</p>}
              {company && (
                <p className="text-[18px] font-light italic">{company}</p>
              )}
            </>
          ) : (
            <p className="mt-5 text-[16px] italic">
              {author}
              {author && company && " · "}
              {company}
            </p>
          )}
        </footer>
      )}
    </blockquote>
  );
};

export const EmbedBlock = ({ code }) =>
  code ? (
    <div className="fs-embed" dangerouslySetInnerHTML={{ __html: code }} />
  ) : null;
