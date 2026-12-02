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
 * Freestyle page builder projections.
 *
 * Every Freestyle block that can hold media needs its asset dereferenced, or
 * the renderer receives a bare `_ref` and loses alt text and the LQIP blur.
 * `body` is portable text, whose own inline images need the same treatment —
 * dereferencing `asset` on every child is harmless for the text blocks (it
 * just resolves to null).
 */
/**
 * Portable-text (`content`) projection.
 *
 * Covers the data & disclosure blocks available in the rich text editor. Each
 * conditional only applies to its own block type, and the leading `asset->`
 * handles the bare inline `image` block (resolving to null on text blocks,
 * which is harmless).
 *
 * `documentDownload` deliberately reads size/extension off the asset rather
 * than from editor-entered fields, so the "2.4 MB · PDF" line on the page can
 * never disagree with the file actually served.
 */
export const contentFields = groq`
  ...,
  asset->{_id, url, metadata},
  _type == "dataFigure" => {
    image{${imageMetadataFragment}}
  },
  _type == "documentDownload" => {
    file{
      asset->{_id, url, size, extension, originalFilename, mimeType}
    }
  },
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
// nesting stops there by design — fsSubgrid cannot contain another fsSubgrid.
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

/**
 * Creates a recursive GROQ query that handles all nested image fields
 * in the Sanity schema structure
 */
export function createDeepImageQuery() {
  return groq`
    ...,
    // Base section fields
    backgroundImage{${imageMetadataFragment}},
    image{${imageMetadataFragment}},
    
    // Hero fields
    hero{
      ...,
      image{${imageMetadataFragment}},
      mapImage{${imageMetadataFragment}},
      backgroundImage{${imageMetadataFragment}},
      videoPoster{${imageMetadataFragment}},
      videoFile{asset},
      // Home hero slider — each slide carries its own photograph
      slides[]{
        ...,
        image{${imageMetadataFragment}}
      },
      // Project pages put rich text (and so resource tables / figures) in the hero
      projectContent[]{
        ${contentFields}
      }
    },
    
    // Section-specific image fields
    productHeroImage{${imageMetadataFragment}},
    productHeroBackgroundImage{${imageMetadataFragment}},
    productTechImage{${imageMetadataFragment}},
    videoThumbnail{${imageMetadataFragment}},
    showcaseImage{${imageMetadataFragment}},
    thumbnailImage{${imageMetadataFragment}},
    
    // Array fields with images
    features[]{
      ...,
      icon{${imageMetadataFragment}}
    },
    productTechFeatures[]{
      ...,
      icon{${imageMetadataFragment}}
    },
    pdfDocuments[]{
      ...,
      icon{${imageMetadataFragment}}
    },
    slides[]{
      ...,
      ${imageMetadataFragment}
    },
    galleryImages[]{
      ...,
      ${imageMetadataFragment}
    },
    mediaItems[]{
      ...,
      thumbnailImage{${imageMetadataFragment}}
    },
    staffMembers[]{
      ..., 
      image{${imageMetadataFragment}}
    },
    
    // Project showcase section
    projectShowcaseContent{
      ...,
      showcaseImage{${imageMetadataFragment}},
      videoThumbnail{${imageMetadataFragment}},
      featureCards[]{
        ...,
        icon{${imageMetadataFragment}}
      }
    },
    
    // Handle nested sections array
    sections[]{
      ...,
      backgroundImage{${imageMetadataFragment}},
      image{${imageMetadataFragment}},
      productHeroImage{${imageMetadataFragment}},
      productHeroBackgroundImage{${imageMetadataFragment}},
      productTechImage{${imageMetadataFragment}},

      // Freestyle — the default page builder. Blocks (and one nested level of
      // them) get their media dereferenced here.
      _type == "freestyleSection" => {
        ${freestyleSectionFields}
      },

      // A shared pattern is a Freestyle section reached by reference, so the
      // reference has to be followed or the section arrives as a bare _ref.
      _type == "freestylePatternRef" => {
        pattern->{
          _id,
          title,
          section{
            ${freestyleSectionFields}
          }
        }
      },

      // Feature grid section
      features[]{
        ...,
        icon{${imageMetadataFragment}}
      },
      
      // Product tech section
      productTechFeatures[]{
        ...,
        icon{${imageMetadataFragment}}
      },
      
      // Media gallery section
      mediaItems[]{
        ...,
        thumbnailImage{${imageMetadataFragment}}
      },
      
      // Project showcase section
      projectShowcaseContent{
        ...,
        showcaseImage{${imageMetadataFragment}},
        videoThumbnail{${imageMetadataFragment}},
        featureCards[]{
          ...,
          icon{${imageMetadataFragment}}
        }
      }
    }
  `;
}

/**
 * Enhanced getQueryFromSlug function that includes deep image metadata
 */
export function getQueryFromSlug(slugArray = []) {
  const deepImageQuery = createDeepImageQuery();

  const docQuery = {
    home: groq`*[_id == "home"][0]{
      ${deepImageQuery}
    }`,

    page: groq`*[_type == "page" && slug.current == $slug][0]{
      ${deepImageQuery}
    }`,

    blogPost: groq`*[_type == "blogPost" && slug.current == $slug][0]{
      ${deepImageQuery}
    }`,

    team: groq`*[_type == "team"] | order(orderRank asc) {
      _id,
      name,
      position,
      qualifications,
      level,
      orderRank,
      image{${imageMetadataFragment}},
      bio,
      linkedin
    }`,
  };

  // Determine document type and build query
  let docType;
  if (slugArray.length === 0) {
    return {
      docType: "home",
      queryParams: {},
      query: docQuery.home,
    };
  }

  const [slugStart] = slugArray;
  const queryParams = { slug: `/${slugArray.join("/")}` };

  if (docQuery.hasOwnProperty(slugStart)) {
    docType = slugStart;
  } else {
    docType = "page";
  }

  return {
    docType,
    queryParams,
    query: docQuery[docType],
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
