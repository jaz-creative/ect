import Header from "@/components/organisims/Header";
import { Toaster } from "@/components/ui/sonner";
import { GoogleAnalytics } from "@next/third-parties/google";

import "./styles/simplebar.css";
import "./globals.css";
import FooterWrapper from "@/components/organisims/Footer/FooterWrapper";
import { archivo, plex } from "@/lib/fonts";

export default async function RootLayout({ children }) {
  return (
    <html lang="en" className={`${archivo.variable} ${plex.variable}`}>
      <head>
        <link
          rel="icon"
          type="image/png"
          href="/favicon-96x96.png"
          sizes="96x96"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        {/* No manual /favicon.ico link: the App Router serves src/app/favicon.ico
            at that path and injects its own tag with a content hash. Declaring
            it here as well pointed a second, unhashed tag at the same file —
            and because app/ wins over public/, a favicon.ico dropped into
            public/ is silently ignored. src/app/favicon.ico is the one to edit. */}
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <meta name="apple-mobile-web-app-title" content="ECT" />
        <link rel="manifest" href="/site.webmanifest" />
      </head>
      <body className="overflow-x-hidden">
        <Header />
        <main id="main">{children}</main>
        <Toaster />
        <FooterWrapper />
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID || ""} />
      </body>
    </html>
  );
}
