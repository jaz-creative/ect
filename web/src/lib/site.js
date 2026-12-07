// The production address. Metadata, canonical links, the sitemap and robots
// all build absolute URLs from it, so it must be set on the host.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://ectltd.com.au"
).replace(/\/$/, "");

export const SITE_NAME = "Environmental Clean Technologies";
export const SITE_DESCRIPTION =
  "Environmental Clean Technologies: US-made MXenes and PFAS destruction";

// Only the real production deploy may be indexed. Vercel sets VERCEL_ENV;
// elsewhere, set SITE_INDEXABLE=true on the production host.
export const INDEXABLE =
  process.env.VERCEL_ENV
    ? process.env.VERCEL_ENV === "production"
    : process.env.SITE_INDEXABLE === "true";
