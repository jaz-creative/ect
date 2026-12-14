import { Archivo, IBM_Plex_Sans } from "next/font/google";

// ECT pairs Archivo (display, variable weight and width) with IBM Plex Sans
// (body). next/font/google downloads both from Google Fonts at build time and
// serves them from this site, trimmed to Latin, so visitors make no request to
// Google. Each is preloaded and gets a size-matched fallback.
//
// display "swap": the page draws straight away in the fallback and switches
// to the brand font the moment it arrives, so every visit ends up in the
// right font. Don't use "optional": it only uses the font if it lands within
// about 100ms, so first visits (nothing cached yet) stayed in the fallback.

// Archivo's width axis matters: headings are set at font-stretch 105–125%,
// which only works with the variable font and its wdth axis.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-archivo",
});

const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-plex",
});

export { archivo, plex };
