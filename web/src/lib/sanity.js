import { createClient } from "next-sanity";
import imageUrlBuilder from "@sanity/image-url";

export const runtime = "edge";

const config = {
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "",
  useCdn: false,
  apiVersion: "2025-10-01",
};

const builder = imageUrlBuilder(config);
export const urlFor = (source) => builder.image(source);
export const client = createClient(config);
export const clientWithToken = createClient({
  ...config,
  token: process.env.SANITY_API_TOKEN,
});
export const previewClient = createClient({
  ...config,
  token: process.env.SANITY_API_TOKEN,
});

// Content is cached in Next's Data Cache indefinitely and only refetched when
// the Sanity webhook hits /api/revalidate, which expires the affected tags.
// No time-based revalidation: a 60s window re-ran every page's queries once a
// minute and exhausted the project's monthly API quota (November 2026).
//
// Tags must name every document type a query reads, including ones reached
// through a reference, or that type's edits never reach the site.
export async function sanityFetch({ query, qParams = {}, tags }) {
  return previewClient.fetch(query, qParams, {
    next: { tags, revalidate: false },
  });
}

export const getFileUrl = (fileRef) => {
  if (!fileRef || !fileRef.asset || !fileRef.asset._ref) return "";

  // For files, we need to construct the URL based on the reference
  // The format is typically: https://cdn.sanity.io/files/PROJECT_ID/DATASET/FILE_ID.EXTENSION

  const ref = fileRef.asset._ref;
  // Extract file ID and extension from the reference
  // Format: file-FILE_ID-EXTENSION
  const [, fileId, extension] = ref.split("-");

  return `https://cdn.sanity.io/files/${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}/${process.env.NEXT_PUBLIC_SANITY_DATASET}/${fileId}.${extension}`;
};

export function buildSanityFileUrl(fileObj) {
  // Guard against invalid inputs
  if (!fileObj || !fileObj.asset || !fileObj.asset._ref) {
    return null;
  }

  const { projectId, dataset } = config;

  // Extract components from the reference
  // Format: file-[fileId]-[extension]
  const reference = fileObj.asset._ref;
  const matches = reference.match(/^file-([a-z0-9]+)-([a-z0-9]+)$/);

  if (!matches || matches.length !== 3) {
    return null;
  }

  const fileId = matches[1];
  const extension = matches[2];

  // Build the complete URL
  return `https://cdn.sanity.io/files/${projectId}/${dataset}/${fileId}.${extension}`;
}

export const getClient = (usePreview) => (usePreview ? previewClient : client);
export default client;

// Common query fragments
export const imageMetaQuery = `"alt": coalesce(alt, asset->altText), asset->{...,metadata}`;

export const settingsQuery = `*[_type == 'settings'][0]{
  ...,
  logo{${imageMetaQuery}},
  favicon{${imageMetaQuery}},
  socialMedia[]{
    ...,
    icon{${imageMetaQuery}}
  }
}`;

export const getProspectusPdf = async () => {
  try {
    const settings = await sanityFetch({
      query: `*[_type == 'settings'][0]{
        prospectusPdf
      }`,
      tags: ["settings"],
    });

    if (!settings?.prospectusPdf) {
      return null;
    }

    return {
      url: buildSanityFileUrl(settings.prospectusPdf),
      asset: settings.prospectusPdf,
    };
  } catch (error) {
    console.error("Error fetching prospectus PDF:", error);
    return null;
  }
};

export const pathQuery = (type) =>
  `*[_type == '${type}' && defined(slug.current)][].slug.current`;

/**
 * Enhanced image URL builder with options
 */
export function getImageUrl(image, options = {}) {
  if (!image || !image.asset) {
    return null;
  }

  let imageBuilder = builder.image(image);

  if (options.width) {
    imageBuilder = imageBuilder.width(options.width);
  }

  if (options.height) {
    imageBuilder = imageBuilder.height(options.height);
  }

  if (options.format) {
    imageBuilder = imageBuilder.format(options.format);
  }

  if (options.quality) {
    imageBuilder = imageBuilder.quality(options.quality);
  }

  if (options.fit) {
    imageBuilder = imageBuilder.fit(options.fit);
  }

  if (options.crop) {
    imageBuilder = imageBuilder.crop(options.crop);
  }

  return imageBuilder.url();
}

/**
 * Get responsive image URLs for different screen sizes
 */
export function getResponsiveImageUrls(
  image,
  sizes = [640, 768, 1024, 1280, 1536],
) {
  if (!image || !image.asset) {
    return [];
  }

  return sizes.map((width) => ({
    width,
    url: getImageUrl(image, { width, quality: 80 }),
  }));
}

/**
 * Get complete image data including URLs, dimensions, and metadata
 */
export function getCompleteImageData(image) {
  if (!image || !image.asset) {
    return null;
  }

  const dimensions = image.asset.metadata?.dimensions || {
    width: 0,
    height: 0,
    aspectRatio: 1,
  };
  const lqip = image.asset.metadata?.lqip;
  const palette = image.asset.metadata?.palette;

  return {
    url: getImageUrl(image),
    alt: image.alt || image.caption || image.asset.altText || "",
    dimensions,
    lqip,
    palette,
    responsive: getResponsiveImageUrls(image),
    original: image.asset.url,
  };
}
export const mainNavQuery = `*[_id == $navId][0] {
  "id": _id,
  "slug": slug,
  "title": title,
  "parent": sections[]{
    "id": coalesce(target->_id, _key),
    "slug": target->slug,
    "title": coalesce(title, target->title),
    "children": links[]{
      "id": coalesce(target->_id, _key),
      "slug": target->slug,
      "href": href,
      "title": coalesce(title, target->title),
      "children": children[]{
        "id": coalesce(target->_id, _key),
        "slug": target->slug,
        "title": coalesce(title, target->title)
        // Add more properties or nested levels as needed
      }
    }
  }
}`;
export const footerNavQuery = `*[_id == $navId][0] {
  "id": _id,
  "slug": slug,
  "title": title,
  "parent": sections[]{
    "id": coalesce(target->_id, _key),
    "slug": target->slug,
    "title": coalesce(title, target->title),
    "children": links[]{
      "id": coalesce(target->_id, _key),
      "slug": target->slug,
      "href": href,
      "title": coalesce(title, target->title),
      "children": children[]{
        "id": coalesce(target->_id, _key),
        "slug": target->slug,
        "title": coalesce(title, target->title)
        // Add more properties or nested levels as needed
      }
    }
  }
}`;
export const projectsNavQuery = `*[_id == $navId][0] {
  "projects": sections[target->title == "Projects"]{
    "id": coalesce(target->_id, _key),
    "slug": target->slug,
    "title": coalesce(title, target->title),
    "children": links[]{
      "id": coalesce(target->_id, _key),
      "slug": target->slug,
      "href": href,
      "title": coalesce(title, target->title),
      "children": children[]{
        "id": coalesce(target->_id, _key),
        "slug": target->slug,
        "title": coalesce(title, target->title)
      }
    }
  }[0]
}`;
