import { groq } from "next-sanity";

/**
 * Creates a comprehensive image metadata query fragment
 * This can be used in any GROQ query to get complete image data
 */
export const imageMetadataFragment = groq`
  ...,
  "alt": coalesce(alt, caption, asset->altText),
  "dimensions": {
    "width": asset->metadata.dimensions.width,
    "height": asset->metadata.dimensions.height,
    "aspectRatio": asset->metadata.dimensions.aspectRatio
  },
  "lqip": asset->metadata.lqip,
  "palette": asset->metadata.palette,
  asset->{
    _id,
    url,
    metadata
  }
`;

/**
 * Portable-text (`content`) projection: the inline images need their assets
 * dereferenced. `asset->` resolves to null on text blocks, which is harmless.
 */
export const contentFields = groq`
  ...,
  asset->{_id, url, metadata},
  _type == "inlineImage" => {
    content[]{
      ...,
      asset->{_id, url, metadata}
    },
    blockImage{
      ...,
      inlineImage{${imageMetadataFragment}}
    }
  }
`;

// Every Freestyle block that can hold media needs its asset dereferenced, or
// the renderer receives a bare `_ref` and loses alt text and the LQIP blur.
const freestyleBlockFields = groq`
  ...,
  image{${imageMetadataFragment}},
  icon{${imageMetadataFragment}},
  overlayImage{${imageMetadataFragment}},
  poster{${imageMetadataFragment}},
  watermark{${imageMetadataFragment}},
  body[]{
    ${contentFields}
  },
  // Uploaded files: a looping video, and the PDFs in a document list.
  file{..., "url": asset->url, "mimeType": asset->mimeType},
  items[]{..., file{..., "url": asset->url, "size": asset->size, "extension": asset->extension}}
`;

// A Freestyle section: its own fields, its background photograph, its blocks,
// and one level of nested blocks for the "Row (nested grid)" block. The
// nesting stops there by design: fsSubgrid cannot contain another fsSubgrid.
export const freestyleSectionFields = groq`
  ...,
  backgroundImage{${imageMetadataFragment}},
  blocks[]{
    ${freestyleBlockFields},
    blocks[]{
      ${freestyleBlockFields}
    }
  }
`;

// A home or inner page: its Freestyle sections, with shared patterns
// followed so they arrive as whole sections rather than bare references.
export function createDeepImageQuery() {
  return groq`
    ...,
    sections[]{
      ...,
      _type == "freestyleSection" => {
        ${freestyleSectionFields}
      },
      _type == "freestylePatternRef" => {
        pattern->{
          _id,
          title,
          section{
            ${freestyleSectionFields}
          }
        }
      }
    }
  `;
}

// Slug segments → the page query. Every route other than / is a `page`.
export function getQueryFromSlug(slugArray = []) {
  const query = createDeepImageQuery();
  if (slugArray.length === 0) {
    return {
      docType: "home",
      queryParams: {},
      query: groq`*[_id == "home"][0]{ ${query} }`,
    };
  }
  return {
    docType: "page",
    queryParams: { slug: `/${slugArray.join("/")}` },
    query: groq`*[_type == "page" && slug.current == $slug][0]{ ${query} }`,
  };
}

/**
 * Helper function to extract image dimensions from Sanity image data
 */
export function getImageDimensions(image) {
  if (!image || !image.asset || !image.asset.metadata) {
    return { width: 0, height: 0, aspectRatio: 1 };
  }

  const { width, height, aspectRatio } = image.asset.metadata.dimensions || {};
  return { width, height, aspectRatio };
}

/**
 * Helper function to get image alt text with fallbacks
 */
export function getImageAlt(image) {
  if (!image) return "";
  return (
    image.alt || image.caption || (image.asset && image.asset.altText) || ""
  );
}

/**
 * Helper function to extract LQIP (Low Quality Image Placeholder) for blur-up effect
 */
export function getImageLqip(image) {
  if (!image || !image.asset || !image.asset.metadata) {
    return null;
  }

  return image.asset.metadata.lqip;
}

/**
 * Helper function to extract dominant colors from image palette
 */
export function getImagePalette(image) {
  if (
    !image ||
    !image.asset ||
    !image.asset.metadata ||
    !image.asset.metadata.palette
  ) {
    return null;
  }

  return image.asset.metadata.palette;
}
