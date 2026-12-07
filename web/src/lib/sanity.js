import { createClient } from "next-sanity";
import imageUrlBuilder from "@sanity/image-url";

const config = {
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "",
  useCdn: false,
  apiVersion: "2025-10-01",
};

const builder = imageUrlBuilder(config);
export const urlFor = (source) => builder.image(source);

// The dataset is public, so no token is needed to read published content.
// SANITY_API_TOKEN is optional and only matters if the dataset is made private.
export const client = createClient({
  ...config,
  token: process.env.SANITY_API_TOKEN || undefined,
});
export default client;

// Content is cached in Next's Data Cache indefinitely and only refetched when
// the Sanity webhook hits /api/revalidate, which expires the affected tags.
// No time-based revalidation: a 60s window re-ran every page's queries once a
// minute and exhausted the project's monthly API quota (November 2026).
//
// Tags must name every document type a query reads, including ones reached
// through a reference, or that type's edits never reach the site.
export async function sanityFetch({ query, qParams = {}, tags }) {
  return client.fetch(query, qParams, {
    next: { tags, revalidate: false },
  });
}

// A navigation document: sections (top-level items or footer columns), each
// with links and an optional third level.
const navQuery = `*[_id == $navId][0] {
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
      }
    }
  }
}`;
export const mainNavQuery = navQuery;
export const footerNavQuery = navQuery;
