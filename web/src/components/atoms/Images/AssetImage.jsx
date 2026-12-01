import SanityImage from "./SanityImage";
import { getImageAlt } from "@/lib/getQueryFromSlug";

// Renders a Sanity image asset, stepping around next/image for SVGs.
//
// Sanity stores SVGs as image assets but its CDN cannot rasterise or resize
// them, and next/image refuses to optimise remote SVG by default — so a
// vector icon routed through <SanityImage> either 400s or comes back
// unchanged with the wrong intrinsic size. The brand's feature icons ARE
// vectors (and should stay vectors), so they go out as a plain <img> while
// every raster asset keeps the full next/image pipeline: responsive sizes,
// LQIP blur-up, lazy loading.
const isSvg = (image) =>
  /\.svg($|\?)/i.test(image?.asset?.url || "") ||
  /-svg$/.test(image?.asset?._id || "");

const AssetImage = ({ image, className, alt, sizes, ...rest }) => {
  if (!image?.asset) return null;

  if (isSvg(image)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image.asset.url}
        alt={alt ?? getImageAlt(image)}
        className={className}
        loading="lazy"
        {...rest}
      />
    );
  }

  return (
    <SanityImage
      image={image}
      className={className}
      alt={alt}
      sizes={sizes}
      {...rest}
    />
  );
};

export default AssetImage;
