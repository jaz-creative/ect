/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  images: {
    // next/image refuses any quality not listed here and silently serves 75
    // instead — which is why the hero photographs were logging
    // "using quality 90 which is not configured" on every render.
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },

  // Redirects from the current WordPress site (ectltd.com.au) go here before
  // go-live. Per the approved build's README, older technology, project and
  // use-case pages, the presentations archive and older news can redirect
  // rather than carry over. Format: ["/old-path", "/new-path"].
  async redirects() {
    return [
    ].map(([source, destination]) => ({ source, destination, permanent: true }));
  },
};

export default nextConfig;
