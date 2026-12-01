// Resolves a section's `background` token (set in Sanity) to render styles.
// `dark: true` means the surface is dark/saturated, so content on it should
// switch to light (white) text. Keep the token KEYS in sync with the Studio
// list at studio/schemas/objects/backgrounds.js.
//
// Peninsula's design language is flat brand bands — no gradients — so every
// entry here is a plain Tailwind background utility resolving to the @theme
// palette in app/globals.css. That is the only place the hexes live.
//
// `photoTint` is the exception, and only applies when a section also carries a
// background PHOTOGRAPH. The Figma's Lance band (nodes 32:20 + 32:21) is a
// photo at 70% opacity with a horizontal brand gradient multiplied over it —
// the photo reads as texture, the gradient carries the brand and keeps white
// type legible right across the band. Every token defines its own version of
// that treatment so the choice stays a token rather than a one-off.
const BACKGROUNDS = {
  white: {
    dark: false,
    photoTint: "linear-gradient(90deg,#ffffff,#f6f8f9)",
  },
  sand: {
    dark: false,
    className: "bg-brand-sand",
    photoTint: "linear-gradient(90deg,#f6f8f9,#d8eff8)",
  },
  stone: {
    dark: false,
    className: "bg-brand-stone",
    photoTint: "linear-gradient(90deg,#d3dde3,#f6f8f9)",
  },
  accentAltLight: {
    dark: false,
    className: "bg-brand-accent-alt-light",
    photoTint: "linear-gradient(90deg,#ddf1ec,#ffffff)",
  },
  primaryLight: {
    dark: false,
    className: "bg-brand-primary-light",
    photoTint: "linear-gradient(90deg,#d8eff8,#ffffff)",
  },
  primary: {
    dark: true,
    className: "bg-brand-primary",
    // PEL Blue → Dark Blue, left to right: the Figma Lance band exactly.
    photoTint: "linear-gradient(90deg,#295569,#0e2232)",
  },
  primaryDark: {
    dark: true,
    className: "bg-brand-primary-dark",
    photoTint: "linear-gradient(90deg,#0e2232,#0a1a27)",
  },
};

export const getBackground = (value) => BACKGROUNDS[value] || BACKGROUNDS.white;

// How much of the photograph shows through beneath the tint. 0.7 is the
// Figma's own value — enough texture to read as a place, not so much that the
// band stops being a brand colour.
export const PHOTO_OPACITY = 0.7;

// Shared vertical rhythm for every Freestyle section.
//
// `snug` drops the top padding on desktop so a band can tuck under the hero.
// It is opt-in: a section asks for it by token, because whether a first band
// should butt the hero or breathe under it depends on which hero is above it.
export const sectionPad = (snug = false) =>
  snug
    ? "px-[var(--pad)] pt-8 pb-14 lg:pt-0 lg:pb-16"
    : "px-[var(--pad)] py-[var(--gap-xl)]"; // ECT .section rhythm
