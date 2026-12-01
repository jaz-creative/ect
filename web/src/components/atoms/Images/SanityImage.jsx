"use client";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useNextSanityImageWithMetadata } from "@/lib/sanity-image-helper";
import { getImageAlt, getImageLqip } from "@/lib/getQueryFromSlug";

const SanityImage = ({ image, className, alt: altOverride, ...rest }) => {
  const imageProps = useNextSanityImageWithMetadata(image);
  // Nothing to render without a dereferenced asset. Previously the hook always
  // returned an object and next/image threw on an undefined src instead.
  if (!imageProps) return null;
  // Get alt text with fallbacks
  const alt = altOverride || getImageAlt(image);

  // Get LQIP for blur placeholder
  const lqip = getImageLqip(image);

  // Use the alt from props if provided, otherwise use the one from metadata
  const finalAlt = rest.alt || alt;

  return (
    <Image
      alt={finalAlt}
      {...imageProps}
      placeholder={lqip ? "blur" : undefined}
      blurDataURL={lqip || undefined}
      className={cn("transition-all duration-500 ease-in-out", className)}
      {...rest}
    />
  );
};

export default SanityImage;
