import imageUrlBuilder from "@sanity/image-url";

// Builds next/image props from a Sanity image.
//
// This used to wrap `useNextSanityImage` from next-sanity-image. That package
// is capped at Next 15 (6.2.0 is the latest and its peer range stops there),
// so on Next 16 it fails `npm install` outright with ERESOLVE — which is what
// broke the first Vercel build. There is no newer version to move to.
//
// Rather than force the install with --legacy-peer-deps and carry a knowingly
// invalid peer resolution forever, this reimplements the handful of things the
// hook actually gave us on top of @sanity/image-url, which is Sanity's own
// builder, framework-agnostic, and already a direct dependency here.

// Built from the project and dataset alone, not the Sanity client: this file
// runs in the browser (SanityImage is a client component), and importing the
// client would ship all of @sanity/client with it.
const builder = imageUrlBuilder({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
});

const DEFAULT_QUALITY = 75;

// The rendered dimensions of a cropped image.
//
// The asset's metadata describes the ORIGINAL file, but a `crop` means only a
// window of it is shown, e.g. a 4096x2731 photograph cropped to a 5.7:1
// band. Passing the uncropped dimensions to next/image would reserve
// the wrong aspect ratio and shift the page as the image loads.
const croppedDimensions = (image) => {
  const d = image?.asset?.metadata?.dimensions || image?.dimensions;
  if (!d?.width || !d?.height) return null;

  const crop = image?.crop;
  if (!crop) return { width: d.width, height: d.height };

  const width = d.width * (1 - (crop.left || 0) - (crop.right || 0));
  const height = d.height * (1 - (crop.top || 0) - (crop.bottom || 0));
  return {
    width: Math.max(1, Math.round(width)),
    height: Math.max(1, Math.round(height)),
  };
};

// Sanity's CDN takes its transforms as query parameters, so asking for a
// different width is a matter of setting `w` on the URL we already built. That
// URL carries the crop as `rect=` and the hotspot as focal-point parameters,
// so both survive every resize next/image asks for.
const loader = ({ src, width, quality }) => {
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? DEFAULT_QUALITY));
  url.searchParams.set("auto", "format");
  // Never wider than the original: without fit=max the CDN upscales a 500px
  // photo to whatever width next/image asks for (up to 3840), sending a much
  // larger file that looks no sharper.
  url.searchParams.set("fit", "max");
  return url.toString();
};

export function useNextSanityImageWithMetadata(image) {
  if (!image?.asset) return null;

  const src = builder.image(image).auto("format").url();
  if (!src) return null;

  const dimensions = croppedDimensions(image);

  return {
    src,
    loader,
    // Without dimensions next/image needs `fill`, and the caller decides that
    // — so omit them rather than invent a size.
    ...(dimensions || {}),
  };
}
