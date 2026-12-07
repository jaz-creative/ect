import localFont from "next/font/local";

// ECT pairs Archivo (display, variable weight and width) with IBM Plex Sans
// (body). Both are self-hosted from the approved design export, so there is no
// Google Fonts request. Archivo's width axis matters: the design sets headings
// at font-stretch 105–125%, which only works with the variable file.
const archivo = localFont({
  src: "../app/fonts/archivo-var.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-archivo",
  // "optional", not "swap": headings are set wide (font-stretch up to 125%),
  // which no fallback font can match, so swapping Archivo in late re-wrapped
  // every heading and pushed the page down (layout shift). It is preloaded, so
  // it is normally in time; on a slow first visit that page keeps the
  // fallback instead of jumping, and the next page has it from cache.
  display: "optional",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

const plex = localFont({
  src: [
    { path: "../app/fonts/plex-400.woff2", weight: "400", style: "normal" },
    { path: "../app/fonts/plex-500.woff2", weight: "500", style: "normal" },
    { path: "../app/fonts/plex-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-plex",
  // "optional" for the same reason as Archivo: a late swap re-wrapped the
  // large intro paragraphs and nudged the page down.
  display: "optional",
});

export { archivo, plex };
