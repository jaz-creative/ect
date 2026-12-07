// Frontend mirror of studio/schemas/freestyle/tokens.js — the KEYS must match
// that file exactly; the values here are the Tailwind classes each token
// renders as. Every class string is a LITERAL so Tailwind's scanner keeps it
// (nothing is built by string concatenation); the two genuinely dynamic values
// — custom column tracks and a custom media height — ride in on CSS variables
// consumed by a single literal arbitrary class.
//
// Colours resolve through the brand palette in app/globals.css. No hex values
// live here except the badge accents, which have to be inline styles (see
// BADGE_ACCENTS below).

// Column presets → desktop grid classes. `count` clamps block spans.
export const PRESETS = {
  1: { className: "", count: 1 },
  2: { className: "lg:grid-cols-2", count: 2 },
  "2-1": { className: "lg:grid-cols-[2fr_1fr]", count: 2 },
  "1-2": { className: "lg:grid-cols-[1fr_2fr]", count: 2 },
  3: { className: "lg:grid-cols-3", count: 3 },
  4: { className: "lg:grid-cols-4", count: 4 },
  5: { className: "lg:grid-cols-5", count: 5 },
};

// Custom preset: tracks (validated 12-col span units, e.g. [3, 6, 3]) become
// a --fs-tracks variable consumed by this literal arbitrary class.
export const CUSTOM_TRACKS_CLASS = "lg:[grid-template-columns:var(--fs-tracks)]";
export const tracksToStyle = (tracks) => ({
  "--fs-tracks": tracks.map((t) => `${t}fr`).join(" "),
});

// Resolves a freestyleLayout object to grid props for the renderer.
export const resolveLayout = (layout) => {
  const preset = layout?.preset || "2";
  if (preset === "custom" && layout?.customTracks?.length >= 2) {
    return {
      className: CUSTOM_TRACKS_CLASS,
      style: tracksToStyle(layout.customTracks),
      count: layout.customTracks.length,
    };
  }
  return PRESETS[preset] || PRESETS["2"];
};

export const GAPS = {
  none: "gap-0",
  tight: "gap-4",
  normal: "gap-8",
  roomy: "gap-12",
  // 64px: the drone photo row above the uses row on Defence.
  loose: "gap-16",
  // Split layouts (text beside a table, timeline or photo): .split gap.
  wide: "gap-8 lg:gap-[clamp(32px,6vw,96px)]",
  // Heading beside its intro (.head): apart across, tight when stacked.
  apart: "gap-x-12 gap-y-4",
  // A rule between columns instead of a gap (.platform-line, .uses). The
  // children are the block shells, padded 28px above and 8px below.
  divided:
    "gap-0 [&>*]:border-brand-rule [&>*]:pb-2 max-lg:[&>*+*]:border-t max-lg:[&>*+*]:pt-7 lg:[&>*+*]:border-l lg:[&>*+*]:pl-7 [&>*]:pr-7",
  // Padded white cells with rules between (.chain). Put it on a Row with a
  // grey border, soft corners and no padding.
  cells:
    "gap-0 [&>*]:bg-white [&>*]:p-7 [&>*]:border-brand-rule max-lg:[&>*+*]:border-t lg:[&>*+*]:border-l [&_.portable-content>div:last-child>.portable-p]:mb-0",
  // A numbered row of steps (.steps): a rule over the row and between the
  // steps, each padded 24px, the last paragraph without a margin. The right
  // padding stays when they stack, as in the design.
  steps:
    "gap-0 border-t border-brand-rule [&>*]:border-brand-rule [&>*]:py-6 [&>*]:pr-6 max-lg:[&>*+*]:border-t lg:[&>*+*]:border-l lg:[&>*+*]:pl-6 [&_h3]:!mb-1.5 [&_.portable-content>div:last-child>.portable-p]:mb-0",
  // A ruled list (.people): a rule over the row, one under every item.
  // .person p has no margin, so the last paragraph's is dropped.
  ruled:
    "gap-0 border-t border-brand-rule [&>*]:border-b [&>*]:border-brand-rule [&>*]:pt-6 [&>*]:pb-7 [&>*]:pr-6 [&_.portable-content>div:last-child>.portable-p]:mb-0",
};

export const ALIGNS = {
  stretch: "items-stretch",
  top: "items-start",
  center: "items-center",
  // Pins a shorter column to the foot of the row.
  bottom: "items-end",
};

export const WIDTHS = {
  contained: "mx-auto max-w-site", // the design's .wrap
  narrow: "mx-auto max-w-[68ch]", // reading measure for long-form copy (.prose)
  wide: "mx-auto max-w-[88rem]",
  full: "-mx-[var(--pad)]", // pull the content back to the edges
};

// Heading scale, mirroring the Figma text styles: H3 24, H2 30, H1 40.
// ECT type scale, from design/approved-build/styles.css. The large sizes are
// fluid (clamp), as in the design.
export const HEADING_SIZES = {
  small: "text-[19px] leading-[1.25] [font-stretch:105%] tracking-[-0.015em]", // timeline, grid4 h3
  base: "text-[22px] leading-[1.25] [font-stretch:105%] tracking-[-0.015em]", // h3
  medium: "text-[21px] leading-[1.6] [font-stretch:112%] tracking-[-0.015em]", // .chain .who
  key: "text-[20px] leading-[1.6] [font-stretch:112%] tracking-[-0.015em]", // .platform-line .k
  person: "text-[21px] leading-[1.25] [font-stretch:105%] tracking-[-0.015em]", // .person h3
  panel: "text-[clamp(26px,2.6vw,34px)] leading-[1.25] [font-stretch:112%] tracking-[-0.015em]", // .app h3
  large: "text-[clamp(30px,3.6vw,48px)] leading-[1.08] [font-stretch:112%] tracking-[-0.015em]", // h2
  larger: "text-[clamp(30px,3.6vw,48px)] leading-[1.08] [font-stretch:112%] tracking-[-0.015em]",
  xlarge: "text-[clamp(30px,3.6vw,48px)] leading-[1.08] [font-stretch:112%] tracking-[-0.015em]",
  display:
    "text-[clamp(38px,5.4vw,72px)] leading-[1.02] tracking-[-0.025em] [font-stretch:112%]", // .page-head h1
  hero: "text-[clamp(40px,6.2vw,84px)] leading-[1.02] tracking-[-0.025em] [font-stretch:112%]", // home h1
};

// Heading line length (.hero h1 16ch, .page-head h1 18ch, .head h2 20ch,
// .cta h2 22ch).
export const HEADING_MEASURES = {
  full: "",
  hero: "max-w-[16ch]",
  page: "max-w-[18ch]",
  section: "max-w-[20ch]",
  cta: "max-w-[22ch]",
};

// Space below a heading scales with it — a 40px display heading needs more
// air beneath it than a 24px one, and the gap reads as part of the type scale.
export const HEADING_MARGINS = {
  small: "mb-1",
  base: "mb-2",
  medium: "mb-1",
  person: "mb-0.5",
  key: "mb-2",
  panel: "mb-1.5",
  large: "mb-5",
  larger: "mb-5",
  xlarge: "mb-5",
  display: "mb-6",
  hero: "mb-7",
};

// Body copy scale. Base is the Figma 18px/25px body style. `lead` carries its
// own tighter leading — large intro copy needs it or the lines drift apart.
export const TEXT_SIZES = {
  small: "text-[15px] leading-[1.6]", // .person p
  smallPlus: "text-[16px] leading-[1.6]", // .chain p, .route p
  intro: "text-[17px] leading-[1.6]",
  base: "text-[18px] leading-[1.6]",
  large: "text-[19px] leading-normal lg:text-[21px]",
  lead: "text-[clamp(19px,1.7vw,22px)] leading-[1.5]", // .lede
  note: "text-[14px] leading-[1.5]", // .small
};

// Bullet lists in body copy. 'ruled' is the ECT panel list (.app ul): no
// bullets, a hairline above each item.
export const LIST_STYLES = {
  bullets: "",
  ruled:
    "[&_ul]:ml-0 [&_ul]:mb-7 [&_ul]:list-none [&_ul>li]:mt-0 [&_ul>li]:py-3 [&_ul>li]:border-t [&_ul>li]:border-current/20",
  // Numbered steps joined by a line (.flow), styled in ect.css.
  flow: "ect-flow",
};

// Tagline under a heading. Auto is light blue on dark, Navy on light.
export const TAGLINE_COLORS = {
  accentAlt: "text-brand-accent-alt",
  primary: "text-brand-primary",
  grey: "text-brand-grey",
};

// Body copy line length. `narrow` pulls long prose back to a comfortable
// measure inside a wide block; the heading above it still spans the block.
// Centred text centres the column too, otherwise it hugs the left edge.
export const TEXT_MEASURES = {
  full: "",
  narrow: "max-w-[62ch]", // .lede
  head: "max-w-[52ch]", // .head .lede
  short: "max-w-[38ch]",
  prose: "max-w-[68ch]", // .prose
};

// Two-column body flow: each top-level portable-text child becomes a grid
// item, filling left to right a row at a time. The grid sits on PortableContent's
// own wrapper div (`[&>div]`), not this element: this element's only child is
// that wrapper, so a grid here would put the whole body in one cell. Child
// margins are zeroed because grid items don't collapse them, which would
// double the space between rows; the row gap replaces them.
export const BODY_COLUMNS = {
  1: "",
  2: "md:[&>div]:grid md:[&>div]:grid-cols-2 md:[&>div]:gap-x-12 md:[&>div]:gap-y-4 md:[&>div>*]:my-0!",
};

// Caps a natural-fit image so a logo or illustration doesn't stretch to the
// full column. Pairs with the block's textAlign to sit left/centre/right.
export const MEDIA_MAX_WIDTHS = {
  sm: "max-w-[260px] lg:max-w-[320px]",
  md: "max-w-[420px]",
  lg: "max-w-[480px] lg:max-w-[560px]",
  // A wide figure: 794px centred inside the 1200px column.
  xl: "max-w-full lg:max-w-[794px]",
};

// Card badge / rule hues, cycled by grid position when badgeAccent is 'auto'.
// These must be inline styles: Tailwind purges colour classes it can't see
// being built, and the cycle index is only known at render time. Keep in step
// with the brand palette in globals.css.
export const BADGE_ACCENTS = ["#295569", "#2fa4da", "#17766a", "#0e2232"];

export const BADGE_ACCENT_HEX = {
  primary: "#295569",
  primaryDark: "#0e2232",
  accent: "#2fa4da",
  accentAlt: "#17766a",
  grey: "#556a78",
};

// Pill card: a compact tinted row with a filled check. The tint is the accent
// at ~15%, and the icon and label take their colour from readableInk() below.
export const PILL_TINT_ALPHA = "26"; // hex alpha ≈ 15%

// Ink for text/icons drawn IN an accent colour on a pale tint of that same
// accent. An accent works as a fill at any lightness, but as text it has to
// stay legible: a light accent (relative luminance ≈ 0.6) is unreadable on
// its own 15% tint, while Navy (≈0.18) and Teal (≈0.34) are fine.
//
// Deriving this from luminance rather than naming yellow as a special case
// means it keeps holding when the next site's palette has a light accent in
// some other hue — which is the whole point of a portable token layer.
const INK_FALLBACK = "#0e2232"; // Dark Blue
const LUMINANCE_CEILING = 0.45;

const channel = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};

// WCAG relative luminance of a #rrggbb string.
export const luminance = (hex) => {
  const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex || "");
  if (!m) return 0;
  const [r, g, b] = m.slice(1).map((h) => channel(parseInt(h, 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const readableInk = (hex) =>
  luminance(hex) > LUMINANCE_CEILING ? INK_FALLBACK : hex;

export const SPANS = {
  2: "lg:col-span-2",
  3: "lg:col-span-3",
  4: "lg:col-span-4",
};

export const MOBILE_ORDERS = {
  first: "order-first lg:order-none",
  last: "order-last lg:order-none",
};

// Section vertical spacing overrides. `normal` defers to sectionPad(); the
// hero-snug first-section behaviour only applies to white sections — a
// coloured first band keeps its padding (a flush colour block reads cropped).
// Side padding is the design's --pad; the normal rhythm (sectionPad in
// backgrounds.js) is its --gap-xl.
export const SPACINGS = {
  hero: "px-[var(--pad)] pt-[clamp(56px,8vw,104px)] pb-10", // home .hero
  strip: "px-[var(--pad)] py-[18px]", // .pulse-strip
  noTop: "px-[var(--pad)] pt-0 pb-[var(--gap-xl)]", // .section.tight
  pageHead: "px-[var(--pad)] pt-[clamp(56px,7vw,96px)] pb-[clamp(40px,5vw,64px)]", // .page-head
  topOnly: "px-[var(--pad)] pt-[clamp(40px,5vw,64px)] pb-0", // .video-band
  compact: "px-[var(--pad)] py-8 lg:py-10",
  spacious: "px-[var(--pad)] py-16 lg:py-28",
  underPanel: "px-[var(--pad)] pt-16 pb-16 lg:pt-[90px] lg:pb-[257px]",
  flush: "px-[var(--pad)] py-0",
};

export const SECTION_RULES = {
  top: "border-t border-brand-rule",
  bottom: "border-b border-brand-rule",
  both: "border-y border-brand-rule",
};

export const PADDINGS = {
  none: "p-0",
  sm: "p-4 lg:p-5",
  md: "p-7", // .route, .ticker: 28px at every width
  lg: "p-[clamp(28px,4vw,52px)]", // .app
  panel: "p-[clamp(24px,3vw,40px)]", // .compare panels
};

// Inline badge cards are compact list items, not feature panels: they keep an
// even padding at every breakpoint so a column of them holds a tight rhythm
// instead of ballooning on desktop. Same token names, flat scale.
export const FLAT_PADDINGS = {
  none: "p-0",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

// Fixed banner heights for the Image block: width fills, image cover-crops.
export const MEDIA_HEIGHTS = {
  sm: "h-[260px] lg:h-[340px]",
  md: "h-[380px] lg:h-[500px]",
  lg: "h-[520px] lg:h-[680px]",
};
// Custom height: the pixel value rides in on a CSS variable; the min() cap
// keeps a tall desktop banner sensible on a phone.
export const MEDIA_CUSTOM_HEIGHT_CLASS =
  "h-[min(var(--fs-media-h),75vw)] lg:h-[var(--fs-media-h)]";

// Fixed shapes that scale with the column — literal classes so JIT keeps them.
export const MEDIA_ASPECTS = {
  "16/9": "aspect-[16/9]",
  "3/2": "aspect-[3/2]",
  "4/3": "aspect-[4/3]",
  "1/1": "aspect-square",
  "3/4": "aspect-[3/4]",
};

// Per-block container escapes. `full` stretches to both viewport edges;
// `left`/`right` extend one side only (half-bleed: image escapes, the other
// column stays aligned). One-sided bleeds pull a negative margin equal to
// the container gutter, which the section publishes as --fs-gutter.
// One-sided bleeds go full-width on mobile (stacked single column — a
// one-edge gutter just reads as accidental padding) and keep only their
// chosen edge from lg up, where the columns exist.
export const BLEEDS = {
  full: "relative left-1/2 w-screen max-w-none -translate-x-1/2",
  left: "mx-[calc(var(--fs-gutter,1.5rem)*-1)] lg:mr-0",
  right: "mx-[calc(var(--fs-gutter,1.5rem)*-1)] lg:ml-0",
};

// Distance from the section's content edge to the viewport edge, per width
// token: max(the px-6 page padding, the centring leftover). Published on the
// grid as --fs-gutter so one-sided bleeds know how far to reach.
export const GUTTERS = {
  contained: "max(var(--pad), calc((100vw - 71.5rem) / 2))", // max-w-site
  narrow: "max(var(--pad), calc((100vw - 68ch) / 2))",
  wide: "max(var(--pad), calc((100vw - 88rem) / 2))",
  full: "0px", // content already runs edge to edge
};

// Panels are square by default; the rounded options are opt-ins.
//
// 'softBottom' exists because the design language stacks panels: a tile rounds
// only the corners that face open space, so a panel sitting directly beneath
// another rounds its bottom two and meets the one above square. The home
// intro card is the case — its top edge butts against the hero photograph.
export const RADII = {
  none: "",
  soft: "rounded-[6px]", // the ECT panel corner
  softBottom: "rounded-b-[6px]",
  round: "rounded-[24px]",
};

export const TEXT_ALIGNS = {
  left: "",
  center: "text-center",
  right: "text-right",
};

// Block backgrounds. Brand tokens match getBackground(); `frosted` is
// block-only (a translucent card for use on the dark blue bands).
export const BLOCK_BACKGROUNDS = {
  none: null,
  white: { dark: false, className: "bg-white" },
  sand: { dark: false, className: "bg-brand-sand" },
  primaryLight: { dark: false, className: "bg-brand-primary-light" },
  accentAltLight: { dark: false, className: "bg-brand-accent-alt-light" },
  accentAlt: { dark: true, className: "bg-brand-accent-alt" },
  primary: { dark: true, className: "bg-brand-primary" },
  primaryDark: { dark: true, className: "bg-brand-primary-dark" },
  frosted: { dark: true, className: "bg-white/10 backdrop-blur-sm" },
  frostedLight: { dark: false, className: "bg-white/75" },
};

export const CARD_SHADOW = "shadow-[0_8px_24px_rgba(16,40,58,0.12)]";

export const BORDER_COLORS = {
  grey: "border-brand-rule",
  primary: "border-brand-primary",
  accent: "border-brand-accent",
  white: "border-white/50",
};

// Border drawn on the image itself. Distinct from borderColor/borderWidth,
// which box the whole BLOCK and therefore pad it — the Figma's framed maps
// have the rule tight on the photo. Solid, not the 50% white used for card
// borders.
export const MEDIA_FRAMES = {
  primary: "border-2 border-brand-primary",
  primaryDark: "border-2 border-brand-primary-dark",
  accent: "border-2 border-brand-accent",
  white: "border-2 border-white",
};

export const BORDER_WIDTHS = {
  1: "border",
  2: "border-2",
  3: "border-[3px]",
};

// Text colour overrides ride on child-selector utilities so they beat the
// block components' own auto-contrast classes. Body copy is p; headings are
// h3 by default but a block can opt into h2/h1 (headingLevel), so all three
// are targeted.
export const HEADING_COLORS = {
  white: "[&_h1]:text-white [&_h2]:text-white [&_h3]:text-white",
  primary:
    "[&_h1]:text-brand-primary [&_h2]:text-brand-primary [&_h3]:text-brand-primary",
  primaryDark:
    "[&_h1]:text-brand-primary-dark [&_h2]:text-brand-primary-dark [&_h3]:text-brand-primary-dark",
  text: "[&_h1]:text-brand-text [&_h2]:text-brand-text [&_h3]:text-brand-text",
};

export const TEXT_COLORS = {
  white: "[&_p]:text-white",
  primary: "[&_p]:text-brand-primary",
  text: "[&_p]:text-brand-text",
  muted: "[&_p]:text-brand-grey",
  whiteSoft: "[&_p]:text-white/60",
  soft: "[&_p]:text-[#34495a]",
};

export const SELF_ALIGNS = {
  top: "self-start",
  center: "self-center",
  bottom: "self-end",
};

// Contact details block — value type per size token. Contact details are set
// in the body face, not the investor data face: an address and a phone number
// are read once, as prose, not scanned down a column.
export const DETAIL_SIZES = {
  small: "text-[15px] leading-[24px]",
  medium: "text-[18px] leading-[26px]",
  large: "text-[19px] leading-[28px] lg:text-[22px] lg:leading-[30px]",
};

// Space between stacked details scales with the type, as headings do.
export const DETAIL_GAPS = {
  small: "gap-1",
  medium: "gap-4",
  large: "gap-5",
};

// Heading spacing override. Wins over HEADING_MARGINS when set.
export const HEADING_SPACINGS = {
  none: "mb-0",
  tight: "mb-3",
  loose: "mb-8",
};

// Eyebrow label. Small is the office-card label; base names a band.
export const EYEBROW_SIZES = {
  small: "font-heading mb-3 font-semibold uppercase text-[12px] tracking-[0.16em]",
  base: "font-heading mb-3 font-semibold uppercase text-[13px] tracking-[0.18em]",
  // ECT sentence-case labels: the page label over a title (.crumb), a label
  // over a heading (.uses .where) and a step number (.steps .n).
  crumb: "mb-[18px] text-[15px] font-medium leading-[1.6]",
  label: "mb-2 text-[14px] font-medium leading-[1.6]",
  number: "font-heading mb-2.5 text-[15px] font-semibold leading-[1.6]",
};

// Explicit eyebrow colours. 'auto' isn't here: the block picks yellow on
// dark surfaces and blue on light ones.
export const EYEBROW_COLORS = {
  accent: "text-brand-accent",
  accentAlt: "text-brand-accent-alt",
  primary: "text-brand-primary",
  primaryDark: "text-brand-primary-dark",
  white: "text-white",
  grey: "text-brand-grey",
};
