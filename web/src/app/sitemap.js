import { sanityFetch } from "@/lib/sanity";

export default async function sitemap() {
  // Get base URL from environment variable
  const baseUrl =
    process.env.NEXT_PUBLIC_METADATABASE || "https://ectltd.com.au";

  // Fetch all pages from Sanity
  const pages = await sanityFetch({
    query: `*[_type == "page" && defined(slug.current)] {
      slug,
      _updatedAt
    }`,
    tags: ["page"],
  });

  // Fetch home page
  const homePage = await sanityFetch({
    query: `*[_type == "home"][0] {
      _updatedAt
    }`,
    tags: ["home"],
  });

  // Create sitemap entries
  const entries = [
    // Home page entry
    {
      url: baseUrl,
      lastModified: new Date(homePage?._updatedAt || Date.now()),
      changeFrequency: "weekly",
      priority: 1.0,
    },

    // All other pages
    ...pages.map((page) => ({
      url: `${baseUrl}${page.slug.current}`,
      lastModified: new Date(page._updatedAt || Date.now()),
      changeFrequency: "weekly",
      priority: 0.8,
    })),
  ];

  return entries;
}
