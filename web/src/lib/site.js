// The production address. Metadata, canonical links, the sitemap and robots
// all build absolute URLs from it, so it must be set on the host.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.ectltd.com.au"
).replace(/\/$/, "");

export const SITE_NAME = "Environmental Clean Technologies";
export const SITE_DESCRIPTION =
  "Environmental Clean Technologies: US-made MXenes and PFAS destruction";

// Only the real production site may be indexed. On Vercel that means a
// production deploy whose domain is SITE_URL's: before launch the production
// deploy lives on *.vercel.app (staging), so it stays out of search results
// with no switch to remember at go-live. VERCEL_PROJECT_PRODUCTION_URL is the
// project's shortest production domain, which can be the bare domain even when
// it redirects to www, so both forms count. Elsewhere, set SITE_INDEXABLE=true
// on the production host.
const SITE_HOST = new URL(SITE_URL).host;
const BARE_HOST = SITE_HOST.replace(/^www\./, "");
export const INDEXABLE = process.env.VERCEL_ENV
  ? process.env.VERCEL_ENV === "production" &&
    [BARE_HOST, `www.${BARE_HOST}`].includes(process.env.VERCEL_PROJECT_PRODUCTION_URL)
  : process.env.SITE_INDEXABLE === "true";
