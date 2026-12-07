// The production address. Metadata, canonical links, the sitemap and robots
// all build absolute URLs from it, so it must be set on the host.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://ectltd.com.au"
).replace(/\/$/, "");

export const SITE_NAME = "Environmental Clean Technologies";
export const SITE_DESCRIPTION =
  "Environmental Clean Technologies: US-made MXenes and PFAS destruction";

// Only the real production site may be indexed. On Vercel that means a
// production deploy whose domain is SITE_URL's: before launch the production
// deploy lives on *.vercel.app (staging), so it stays out of search results
// with no switch to remember at go-live. VERCEL_PROJECT_PRODUCTION_URL is the
// project's shortest production domain. Elsewhere, set SITE_INDEXABLE=true on
// the production host.
export const INDEXABLE = process.env.VERCEL_ENV
  ? process.env.VERCEL_ENV === "production" &&
    process.env.VERCEL_PROJECT_PRODUCTION_URL === new URL(SITE_URL).host
  : process.env.SITE_INDEXABLE === "true";
