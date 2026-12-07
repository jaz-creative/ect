// Redirects from the WordPress site this replaced (ectltd.com.au, until
// December 2026). All permanent, so search engines move their ranking and
// inbound links over to the new pages.
//
// wp-posts.json lists the 782 news posts WordPress served at /{post-slug}/.
// They were not carried over (ASX announcements now come from WebLink), so
// each goes to the announcements list. Generated with:
//   wp post list --post_type=post --post_status=publish --field=post_name
import { readFileSync } from "node:fs";

const posts = JSON.parse(
  readFileSync(new URL("./wp-posts.json", import.meta.url), "utf8"),
);

// Old PDF addresses → the same document's new home (its WebLink copy or the
// file now in Sanity). Written by studio/scripts/seedDocuments.mjs.
const uploads = JSON.parse(
  readFileSync(new URL("./wp-uploads.json", import.meta.url), "utf8"),
);

const ANNOUNCEMENTS = "/investors#announcements";

// [old path, new path]. Next matches with and without the trailing slash.
const pages = [
  // About
  ["/about/company-overview", "/about"],
  ["/about/board-executives", "/about"],
  ["/about/advisory-board", "/about"],
  ["/about/strategic-relationships", "/about"],
  ["/about/corporate-governance", "/investors#governance"],

  // Technology, projects and use cases
  ["/technology", "/platform"],
  ["/technology/pfas", "/pfas"],
  ["/technology/rem", "/platform"],
  ["/technology/:tech(coldry|hydromor|cohgen|cdp-wte)/:path*", "/legacy"],
  ["/projects/:path*", "/legacy"],
  ["/use-cases/:path*", "/legacy"],

  // Investors
  ["/investors/asx-announcements", ANNOUNCEMENTS],
  ["/investors/newswire", ANNOUNCEMENTS],
  ["/investors/presentations", "/investors/reports#presentation"],
  ["/investors/research", "/investors"],
  ["/investors/registry", "/investors"],
  ["/investors/shareholders", "/investors"],
  ["/esg/right-to-receive-documents", "/investors"],
  ["/egm-april-2025", "/investors"],
  ["/egm-2025", "/investors"],

  // News and WordPress archives
  ["/news/:path*", ANNOUNCEMENTS],
  ["/asx/:path*", ANNOUNCEMENTS],
  ["/research/:path*", "/investors"],
  ["/category/:path*", ANNOUNCEMENTS],
  ["/tag/:path*", ANNOUNCEMENTS],
  ["/author/:path*", "/"],
  ["/:year(\\d{4})/:path*", ANNOUNCEMENTS],
  ["/feed/:path*", ANNOUNCEMENTS],
  ["/comments/feed", "/"],

  // Governance documents linked from the old Corporate Governance page. They
  // go to the governance list rather than straight to a file, so the link
  // stays right when an editor replaces a document with a newer version.
  ...[
    "2022/05/180316-ECT-Risk-Appetite-Statement.pdf",
    "2022/05/220919-policy-audit-risk-committee-charter.pdf",
    "2022/05/220919-policy-board-charter.pdf",
    "2022/05/220919-policy-code-of-conduct.pdf",
    "2022/05/220919-policy-continuous-diclosure.pdf",
    "2022/05/220919-policy-disciplinary-action-procedure.pdf",
    "2022/05/220919-policy-gifts-benefits-bribery-hospitality.pdf",
    "2022/05/220919-policy-securities-trading.pdf",
    "2022/05/220919-policy-whistleblower.pdf",
    "2022/05/ECT-Company-Constitution.pdf",
    "2025/09/2025.08.29-ECT-Corporate-Governance-Statement-FINAL.pdf",
  ].map((file) => [`/wp-content/uploads/${file}`, "/investors#governance"]),

  // Other pages
  ["/privacy-policy", "/privacy"],
  ["/404-page-content", "/"],

  // Old sitemaps (SEOPress)
  ["/sitemap_index.xml", "/sitemap.xml"],
  ["/sitemaps.xml", "/sitemap.xml"],
  ["/:type([a-z_]+)-sitemap:n(\\d*).xml", "/sitemap.xml"],
];

export const wordpressRedirects = [
  ...pages,
  ...Object.entries(uploads),
  ...posts.map((slug) => [`/${slug}`, ANNOUNCEMENTS]),
].map(([source, destination]) => ({ source, destination, permanent: true }));
