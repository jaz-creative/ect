import { urlFor } from "@/lib/sanity";

// Page metadata from a document's SEO fields (studio/schemas/objects/seo.js).
// The root layout supplies the site name, title template and default share
// image; this only adds what the page itself sets.
export function pageMetadata(doc, path) {
  const seo = doc?.seo || {};
  const title = seo.title || doc?.title;
  const images = (seo.openGraph?.images || [])
    .filter((image) => image?.asset)
    .map((image) => ({ url: urlFor(image).width(1200).height(630).fit("crop").url(), width: 1200, height: 630 }));

  return {
    ...(title && path !== "/" ? { title } : {}),
    ...(seo.description ? { description: seo.description } : {}),
    alternates: { canonical: seo.canonical || path },
    openGraph: {
      type: "website",
      locale: "en_AU",
      url: path,
      ...(seo.openGraph?.title || title ? { title: seo.openGraph?.title || title } : {}),
      ...(seo.openGraph?.description || seo.description
        ? { description: seo.openGraph?.description || seo.description }
        : {}),
      // A page's own openGraph replaces the layout's whole openGraph object,
      // which drops the default card from app/opengraph-image.jsx, so it is
      // named here when the page sets no image of its own.
      images: images.length
        ? images
        : [{ url: "/opengraph-image", width: 1200, height: 630 }],
    },
  };
}
