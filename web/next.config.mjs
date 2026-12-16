import { wordpressRedirects } from "./redirects/wordpress.mjs";

// Same rule as src/lib/site.js: only production on the real domain may be
// indexed, so the pre-launch *.vercel.app deploy (staging) is noindex.
// The www and bare forms of the site's domain both count, because Vercel's
// VERCEL_PROJECT_PRODUCTION_URL may report either one.
const SITE_HOST = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.ectltd.com.au").host;
const BARE_HOST = SITE_HOST.replace(/^www\./, "");
const INDEXABLE = process.env.VERCEL_ENV
  ? process.env.VERCEL_ENV === "production" &&
    [BARE_HOST, `www.${BARE_HOST}`].includes(process.env.VERCEL_PROJECT_PRODUCTION_URL)
  : process.env.SITE_INDEXABLE === "true";

const securityHeaders = [
  // No framing by other sites (clickjacking). The Sanity Studio is hosted
  // separately and doesn't embed the site.
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
  ...(INDEXABLE ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    // next/image refuses any quality not listed here and silently serves 75
    // instead, which is why the hero photographs were logging
    // "using quality 90 which is not configured" on every render.
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },

  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },

  // Old ectltd.com.au WordPress URLs: see redirects/wordpress.mjs.
  async redirects() {
    return wordpressRedirects;
  },
};

export default nextConfig;
