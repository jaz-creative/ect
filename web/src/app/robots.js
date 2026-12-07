import { INDEXABLE, SITE_URL } from "@/lib/site";

// Preview and staging deploys tell crawlers to stay out, so they never compete
// with ectltd.com.au in search results.
export default function robots() {
  if (!INDEXABLE) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
