// Freestyle design tokens — single source of truth for the Studio side.
// Every layout/style choice is a validated token (never raw CSS), and the
// frontend mirror lives at web/src/components/organisims/Sections/Freestyle/
// tokens.js — keep the KEYS identical and the VALUES in sync when editing.
//
// Token names are deliberately ROLE-based (primary / accent / sand) rather
// than brand-based (pelBlue / yellowCake). This folder is the default page
// builder for every site, so a new client only swaps the hex values in
// TOKEN_SWATCHES here and in the frontend @theme block — the option lists,
// block schemas, renderer and editor labels never change.

// Column presets. `tracks` are 12-col span units — they drive the preset
// thumbnails in LayoutPresetInput AND the frontend grid template, so the
// picker is always an accurate picture of what renders.
export const COLUMN_PRESETS = [
  {value: '1', title: 'Single column', tracks: [12]},
  {value: '2', title: 'Two columns', tracks: [6, 6]},
  {value: '2-1', title: 'Wide left', tracks: [8, 4]},
  {value: '1-2', title: 'Wide right', tracks: [4, 8]},
  {value: '3', title: 'Three columns', tracks: [4, 4, 4]},
  {value: '4', title: 'Four columns', tracks: [3, 3, 3, 3]},
  // ECT: the five-step "Working with ECT" row.
  {value: '5', title: 'Five columns', tracks: [2.4, 2.4, 2.4, 2.4, 2.4]},
  {value: 'custom', title: 'Custom', tracks: null},
]

export const presetByValue = (value) =>
  COLUMN_PRESETS.find((p) => p.value === value) || COLUMN_PRESETS[1]

export const GAP_OPTIONS = [
  {title: 'Normal', value: 'normal'},
  {title: 'Tight', value: 'tight'},
  {title: 'Roomy', value: 'roomy'},
  {title: 'Loose (64px)', value: 'loose'},
  {title: 'Wide (text beside a table, timeline or photo)', value: 'wide'},
  {title: 'Apart (heading beside intro; tight when stacked)', value: 'apart'},
  {title: 'None', value: 'none'},
  // ECT: columns separated by a hairline rule instead of a gap (the platform
  // explainer, the uses row).
  {title: 'Divided (rule between columns)', value: 'divided'},
  // ECT: a boxed grid of cells with rules between them (the partner row).
  // Put it on a Row with a border, soft corners and no padding.
  {title: 'Cells (padded, rule between)', value: 'cells'},
  // ECT: a numbered row of steps (Working with ECT).
  {title: 'Steps (rule above and between)', value: 'steps'},
  // ECT: a list of people or items, a rule above the row and under each item
  // (the board and advisory lists).
  {title: 'Ruled list (rule under each item)', value: 'ruled'},
]

export const ALIGN_OPTIONS = [
  {title: 'Stretch (equal heights)', value: 'stretch'},
  {title: 'Top', value: 'top'},
  {title: 'Centre', value: 'center'},
  {title: 'Bottom', value: 'bottom'},
]

export const WIDTH_OPTIONS = [
  {title: 'Contained (default)', value: 'contained'},
  {title: 'Narrow (reading measure)', value: 'narrow'},
  {title: 'Wide', value: 'wide'},
  {title: 'Full width', value: 'full'},
]

export const SPACING_OPTIONS = [
  {title: 'Normal (site rhythm)', value: 'normal'},
  {title: 'Compact', value: 'compact'},
  {title: 'Spacious', value: 'spacious'},
  {title: 'Under panel (the investor centre rises into this band)', value: 'underPanel'},
  {title: 'Flush (no vertical padding)', value: 'flush'},
  {title: 'Hero (opening band, no space below)', value: 'hero'},
  {title: 'Thin strip (a single line between rules)', value: 'strip'},
  {title: 'No space above (follows a section that already has room below)', value: 'noTop'},
  // ECT inner pages: the title band at the top of every page.
  {title: 'Page title (top of an inner page)', value: 'pageHead'},
  // A video or image that sits just under the page title, with the next
  // section supplying the space below.
  {title: 'Space above only', value: 'topOnly'},
]

// Hairlines across the full width of a section, e.g. the news strip under the
// home hero.
export const SECTION_RULE_OPTIONS = [
  {title: 'None', value: 'none'},
  {title: 'Above', value: 'top'},
  {title: 'Below', value: 'bottom'},
  {title: 'Above and below', value: 'both'},
]

export const PADDING_OPTIONS = [
  {title: 'None', value: 'none'},
  {title: 'Normal', value: 'md'},
  {title: 'Compact', value: 'sm'},
  {title: 'Spacious', value: 'lg'},
  {title: 'Panel (24–40px)', value: 'panel'},
]

export const MEDIA_HEIGHT_OPTIONS = [
  {title: 'Natural (image’s own shape)', value: 'auto'},
  {title: 'Short banner', value: 'sm'},
  {title: 'Medium', value: 'md'},
  {title: 'Tall', value: 'lg'},
  {title: 'Custom…', value: 'custom'},
]

// Fixed shape for an image, independent of the source file's own proportions.
// Unlike Height, this scales with the column, so a grid of images stays even
// at every breakpoint — the usual choice for image pairs and card grids.
export const MEDIA_ASPECT_OPTIONS = [
  {title: 'Natural (image’s own shape)', value: 'auto'},
  {title: 'Wide 16:9', value: '16/9'},
  {title: 'Photo 3:2', value: '3/2'},
  {title: 'Classic 4:3', value: '4/3'},
  {title: 'Square', value: '1/1'},
  {title: 'Portrait 3:4', value: '3/4'},
]

export const BLEED_OPTIONS = [
  {title: 'No', value: 'none'},
  {title: 'Both edges (full-bleed)', value: 'full'},
  {title: 'Left edge only', value: 'left'},
  {title: 'Right edge only', value: 'right'},
]

// ECT panels, photos and boxed grids use a 6px corner.
export const RADIUS_OPTIONS = [
  {title: 'Square', value: 'none'},
  {title: 'Soft (6px, the ECT panel corner)', value: 'soft'},
  {title: 'Soft bottom corners only', value: 'softBottom'},
  {title: 'Extra round', value: 'round'},
]

// Heading scale, from the approved ECT design (design/approved-build). The
// large sizes are fluid, so they're described by role rather than pixels.
export const HEADING_SIZE_OPTIONS = [
  {title: 'Small (19px, list and timeline items)', value: 'small'},
  {title: 'Normal (22px, card heading)', value: 'base'},
  {title: 'Medium (21px, partner or step title)', value: 'medium'},
  {title: 'Person (21px, board member name)', value: 'person'},
  {title: 'Key (20px, platform line step)', value: 'key'},
  {title: 'Panel (26–34px, feature panel)', value: 'panel'},
  {title: 'Section (30–48px)', value: 'large'},
  {title: 'Page title (38–72px)', value: 'display'},
  {title: 'Home hero (40–84px)', value: 'hero'},
]

// Blocks render an H3 by default. A block that opens a section should be an
// H2 so the page's heading outline stays h1 → h2 → h3 for screen readers.
export const HEADING_LEVEL_OPTIONS = [
  {title: 'Sub-heading (H3)', value: 'h3'},
  {title: 'Section heading (H2)', value: 'h2'},
  {title: 'Page title (H1)', value: 'h1'},
]

// Body copy scale. 'lead' is the large intro copy that pairs with a
// 'display' heading; 'large' suits a short centred statement band.
export const TEXT_SIZE_OPTIONS = [
  {title: 'Small (15px)', value: 'small'},
  {title: 'Small+ (16px)', value: 'smallPlus'},
  {title: 'Intro (17px)', value: 'intro'},
  {title: 'Normal (18px)', value: 'base'},
  {title: 'Large', value: 'large'},
  {title: 'Lede (19–22px intro under a heading)', value: 'lead'},
  {title: 'Note (14px, sources and small print)', value: 'note'},
]

// Bullet lists in body copy. 'ruled' is the ECT panel list: no bullets, a
// hairline above each item.
export const LIST_STYLE_OPTIONS = [
  {title: 'Bullets', value: 'bullets'},
  {title: 'Ruled (hairline between items)', value: 'ruled'},
  // Numbered lists drawn as steps joined by a line (PFAS "moved or destroyed").
  {title: 'Flow (numbered list as joined steps)', value: 'flow'},
]

// Short line straight under a heading, e.g. "Near-term focus: defence and
// advanced materials".
export const TAGLINE_COLOR_OPTIONS = [
  {title: 'Auto (light blue on dark, Navy on light)', value: 'auto'},
  {title: 'Teal (PFAS)', value: 'accentAlt'},
  {title: 'Navy', value: 'primary'},
  {title: 'Grey', value: 'grey'},
]

// Line length for body copy. Long lines are hard to read, so an intro or a
// paragraph sitting in a wide block can be pulled back to a comfortable
// measure without narrowing the whole section.
// Heading line length, so a big heading breaks where the design breaks it.
export const HEADING_MEASURE_OPTIONS = [
  {title: 'Full width of the block', value: 'full'},
  {title: 'Home hero (16 characters)', value: 'hero'},
  {title: 'Page title (18 characters)', value: 'page'},
  {title: 'Section heading (20 characters)', value: 'section'},
  {title: 'Call to action (22 characters)', value: 'cta'},
]

export const MEASURE_OPTIONS = [
  {title: 'Section intro (52 characters)', value: 'head'},
  {title: 'Full width of the block', value: 'full'},
  {title: 'Intro width (62 characters)', value: 'narrow'},
  {title: 'Short (about 40 characters)', value: 'short'},
  // Long reading pages such as the privacy policy.
  {title: 'Long reading (68 characters)', value: 'prose'},
]

// Flows body copy into two columns on desktop (paragraphs fill the left
// column first, then the right). Independent of the section's own columns —
// this splits one block's prose, it doesn't add grid tracks. The Figma home
// intro uses exactly this: one statement heading, copy in two columns.
export const BODY_COLUMN_OPTIONS = [
  {title: 'One column', value: '1'},
  {title: 'Two columns', value: '2'},
]

// Caps a natural-fit image so a logo or illustration doesn't blow out to the
// full column width. Ignored when a fixed Height is set (that's banner mode).
export const MEDIA_MAX_WIDTH_OPTIONS = [
  {title: 'Full block width', value: 'none'},
  {title: 'Small', value: 'sm'},
  {title: 'Medium', value: 'md'},
  {title: 'Large', value: 'lg'},
  {title: 'Extra large', value: 'xl'},
]

// Card shape. 'inline' is the capability-list card: a small badge at the left
// with the heading (and any copy) beside it. 'ruled' is the Figma icon-feature
// treatment — icon, an accent rule beneath it, then the copy.
export const CARD_LAYOUT_OPTIONS = [
  {title: 'Stacked (image on top)', value: 'stacked'},
  {title: 'Inline badge (badge at left)', value: 'inline'},
  {title: 'Ruled (icon over an accent rule)', value: 'ruled'},
  {title: 'Pill (tinted, single line)', value: 'pill'},
]

export const CARD_BADGE_OPTIONS = [
  {title: 'None', value: 'none'},
  {title: 'Tick', value: 'tick'},
  {title: 'Icon image', value: 'icon'},
]

// 'auto' cycles the brand hues by the card's position in the grid, which
// gives a run of feature cards a lively rather than uniform look.
export const BADGE_ACCENT_OPTIONS = [
  {title: 'Auto (cycles brand hues)', value: 'auto'},
  {title: 'Primary blue', value: 'primary'},
  {title: 'Dark blue', value: 'primaryDark'},
  {title: 'Accent blue (Flash)', value: 'accent'},
  {title: 'Teal', value: 'accentAlt'},
  {title: 'Grey', value: 'grey'},
]

// Eyebrow: the small uppercase label above a heading. 'small' is the tighter
// label used on office cards; 'base' names a whole band.
export const EYEBROW_SIZE_OPTIONS = [
  {title: 'Small (12px)', value: 'small'},
  {title: 'Normal (13px)', value: 'base'},
  // ECT: sentence-case labels rather than uppercase eyebrows.
  {title: 'Page label (15px, above a page title)', value: 'crumb'},
  {title: 'Label (14px, e.g. "Motors and battery")', value: 'label'},
  {title: 'Step number (15px, heading face)', value: 'number'},
]

export const EYEBROW_COLOR_OPTIONS = [
  {title: 'Auto (Flash on dark, Navy on light)', value: 'auto'},
  {title: 'Accent blue (Flash)', value: 'accent'},
  {title: 'Teal', value: 'accentAlt'},
  {title: 'Primary blue', value: 'primary'},
  {title: 'Dark blue', value: 'primaryDark'},
  {title: 'White', value: 'white'},
  {title: 'Grey', value: 'grey'},
]

// Space between a heading and the copy under it. 'auto' scales with the
// heading size; tight suits a subtitle line, loose a heading that opens a band.
export const HEADING_SPACING_OPTIONS = [
  {title: 'Auto (follows heading size)', value: 'auto'},
  {title: 'Tight', value: 'tight'},
  {title: 'Loose', value: 'loose'},
  {title: 'None (heading stands alone)', value: 'none'},
]

export const HEADING_COLOR_OPTIONS = [
  {title: 'Auto (contrast with background)', value: 'auto'},
  {title: 'White', value: 'white'},
  {title: 'Primary blue', value: 'primary'},
  {title: 'Dark blue', value: 'primaryDark'},
  {title: 'Dark', value: 'text'},
]

// Picks out words in a heading in an accent colour. Wrap the words in
// *asterisks* in the heading.
export const HEADING_ACCENT_OPTIONS = [
  {title: 'Auto (Flash on dark, Navy on light)', value: 'auto'},
  {title: 'Accent blue (Flash)', value: 'accent'},
  {title: 'Teal', value: 'accentAlt'},
  {title: 'Primary blue', value: 'primary'},
  {title: 'Light blue', value: 'primaryLight'},
  {title: 'White', value: 'white'},
]

// Button appearance. 'auto' follows the surface (white on dark, Navy on
// light) — override it on a band whose top and bottom differ, where one
// contrast guess can't be right for the whole section.
export const BUTTON_STYLE_OPTIONS = [
  {title: 'Auto (contrast with background)', value: 'auto'},
  {title: 'Solid Navy', value: 'primary'},
  {title: 'Outlined Navy', value: 'outlinePrimary'},
  {title: 'Solid white (on dark)', value: 'solidWhite'},
  {title: 'Outlined white (on dark)', value: 'white'},
  {title: 'Solid teal (PFAS)', value: 'accentAlt'},
  {title: 'Text link', value: 'link'},
]

export const TEXT_COLOR_OPTIONS = [
  {title: 'Auto (contrast with background)', value: 'auto'},
  {title: 'White', value: 'white'},
  {title: 'Primary blue', value: 'primary'},
  {title: 'Dark', value: 'text'},
  {title: 'Muted', value: 'muted'},
  {title: 'Soft white (on dark)', value: 'whiteSoft'},
  {title: 'Soft dark blue (75%)', value: 'soft'},
]

export const BORDER_COLOR_OPTIONS = [
  {title: 'None', value: 'none'},
  {title: 'Subtle grey', value: 'grey'},
  {title: 'Primary blue', value: 'primary'},
  {title: 'Accent blue (Flash)', value: 'accent'},
  {title: 'White', value: 'white'},
]

export const BORDER_WIDTH_OPTIONS = [
  {title: 'Hairline', value: '1'},
  {title: 'Medium', value: '2'},
  {title: 'Bold', value: '3'},
]

// Contact details block. Size is the value type: 'large' is the direct line
// on a dark band, 'medium' a row of registry numbers, 'small' an office card.
export const DETAIL_SIZE_OPTIONS = [
  {title: 'Small (15px)', value: 'small'},
  {title: 'Medium (18px)', value: 'medium'},
  {title: 'Large (22px)', value: 'large'},
]

export const DETAIL_ARRANGEMENT_OPTIONS = [
  {title: 'Stacked', value: 'stack'},
  {title: 'In a row', value: 'row'},
]

// What a detail IS decides what tapping it does: a phone number dials, an
// email opens a message. A fax or an ABN has nowhere to go, so it's text.
export const DETAIL_TYPE_OPTIONS = [
  {title: 'Phone', value: 'phone'},
  {title: 'Email', value: 'email'},
  {title: 'Address', value: 'address'},
  {title: 'Text (fax, ABN…)', value: 'text'},
]

export const SELF_ALIGN_OPTIONS = [
  {title: 'Follow section', value: 'auto'},
  {title: 'Top', value: 'top'},
  {title: 'Centre', value: 'center'},
  {title: 'Bottom', value: 'bottom'},
]

export const TEXT_ALIGN_OPTIONS = [
  {title: 'Left', value: 'left'},
  {title: 'Centre', value: 'center'},
  {title: 'Right', value: 'right'},
]

export const ANIMATION_OPTIONS = [
  {title: 'Site default (rise in)', value: 'inherit'},
  {title: 'Fade only', value: 'fade'},
  {title: 'None', value: 'none'},
]

export const MOBILE_ORDER_OPTIONS = [
  {title: 'Keep order', value: 'none'},
  {title: 'Move first on mobile', value: 'first'},
  {title: 'Move last on mobile', value: 'last'},
]

// DISPLAY-ONLY swatches for the ColorTokenInput chips — visual mirrors of
// what the frontend renders (the @theme brand palette in web/src/app/
// globals.css). Rendering never reads these; if the brand palette changes,
// update them here so the picker still matches the site.
//
// ECT brand palette (design/approved-build/styles.css):
//   Navy #295569 · Navy Deep #0e2232 · Sky #d8eff8
//   Flash #2fa4da · Teal #17766a · Muted #556a78
//   Paper #f6f8f9 · Rule #d3dde3 · Ink #10283a
export const TOKEN_SWATCHES = {
  white: '#ffffff',
  sand: '#f6f8f9',
  stone: '#d3dde3',
  grey: '#556a78',
  primary: '#295569',
  primaryDark: '#0e2232',
  primaryLight: '#d8eff8',
  accent: '#2fa4da',
  accentAlt: '#17766a',
  text: '#10283a',
  accentAltLight: '#ddf1ec',
  muted: '#556a78',
  whiteSoft: 'rgba(255,255,255,0.6)',
  soft: '#34495a',
  outlinePrimary: '#295569',
  frosted: 'rgba(255,255,255,0.18)',
  frostedLight: 'rgba(255,255,255,0.75)',
}

// Block backgrounds: 'none' = transparent (inherits the section band).
// Any other value "boxes" the block into a card, which unlocks the
// padding / corner / shadow controls in the Style tab.
// A rule drawn on the image itself, tight to its edge (the Figma maps).
// Not the same as the block Border, which boxes and pads the whole block.
export const MEDIA_FRAME_OPTIONS = [
  {title: 'None', value: 'none'},
  {title: 'Primary blue', value: 'primary'},
  {title: 'Dark blue', value: 'primaryDark'},
  {title: 'Accent blue (Flash)', value: 'accent'},
  {title: 'White', value: 'white'},
]

export const BLOCK_BACKGROUND_OPTIONS = [
  {title: 'None (transparent)', value: 'none'},
  {title: 'White card', value: 'white'},
  {title: 'Light sand card', value: 'sand'},
  {title: 'Light blue card', value: 'primaryLight'},
  {title: 'Light teal card (PFAS)', value: 'accentAltLight'},
  {title: 'Solid teal (PFAS)', value: 'accentAlt'},
  {title: 'Solid primary blue', value: 'primary'},
  {title: 'Solid dark blue', value: 'primaryDark'},
  {title: 'Frosted (on dark sections)', value: 'frosted'},
  {title: 'Frosted white (on light sections)', value: 'frostedLight'},
]
