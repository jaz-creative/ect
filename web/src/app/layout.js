import Header from "@/components/organisims/Header";
import { Toaster } from "@/components/ui/sonner";
import { GoogleAnalytics } from "@next/third-parties/google";

import "./globals.css";
import FooterWrapper from "@/components/organisims/Footer/FooterWrapper";
import { archivo, plex } from "@/lib/fonts";
import { sanityFetch } from "@/lib/sanity";
import { INDEXABLE, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const getSettings = () =>
  sanityFetch({
    query: `*[_type == "settings"][0]{title, description, "social": socialMedia[].url}`,
    tags: ["settings"],
  });

// Site-wide defaults. Each page sets its own title (the template adds the site
// name), description and canonical; the share image falls back to
// app/opengraph-image.jsx.
export async function generateMetadata() {
  const settings = await getSettings();
  const site = settings?.title || SITE_NAME;
  const description = settings?.description || SITE_DESCRIPTION;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: site, template: `%s | ${site}` },
    description,
    openGraph: {
      siteName: site,
      type: "website",
      locale: "en_AU",
      description,
    },
    twitter: { card: "summary_large_image" },
    ...(INDEXABLE ? {} : { robots: { index: false, follow: false } }),
  };
}

export default async function RootLayout({ children }) {
  const settings = await getSettings();
  // Analytics only on the live site, so staging and preview visits stay out
  // of ECT's reports.
  const GA_ID = INDEXABLE ? process.env.NEXT_PUBLIC_GA_ID : null;

  // Tells search engines who publishes the site (name, logo, ASX listing,
  // social profiles), which feeds the knowledge panel beside results.
  const organisation = {
    "@context": "https://schema.org",
    "@type": "Corporation",
    name: "Environmental Clean Technologies Limited",
    alternateName: "ECT",
    url: SITE_URL,
    logo: `${SITE_URL}/brand/ect-logo.svg`,
    tickerSymbol: "ASX: ECT",
    email: "info@ectltd.com.au",
    address: {
      "@type": "PostalAddress",
      streetAddress: "C/- JM Corporate Services, Level 21, 459 Collins Street",
      addressLocality: "Melbourne",
      addressRegion: "VIC",
      postalCode: "3000",
      addressCountry: "AU",
    },
    ...(settings?.social?.length ? { sameAs: settings.social.filter(Boolean) } : {}),
  };

  return (
    <html lang="en-AU" className={`${archivo.variable} ${plex.variable}`}>
      <head>
        <link
          rel="icon"
          type="image/png"
          href="/favicon-96x96.png"
          sizes="96x96"
        />
        {/* No manual /favicon.ico link: the App Router serves src/app/favicon.ico
            at that path and injects its own tag with a content hash. Declaring
            it here as well pointed a second, unhashed tag at the same file,
            and because app/ wins over public/, a favicon.ico dropped into
            public/ is silently ignored. src/app/favicon.ico is the one to edit. */}
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <meta name="apple-mobile-web-app-title" content="ECT" />
        <link rel="manifest" href="/site.webmanifest" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organisation).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className="overflow-x-hidden">
        <Header />
        <main id="main">{children}</main>
        <Toaster />
        <FooterWrapper />
        {GA_ID && <GoogleAnalytics gaId={GA_ID} />}
      </body>
    </html>
  );
}
