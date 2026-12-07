import { sanityFetch } from "@/lib/sanity";
import { SITE_URL } from "@/lib/site";

export default async function sitemap() {
  const { home, pages } = await sanityFetch({
    query: `{
      "home": *[_id == "home"][0]{_updatedAt},
      "pages": *[_type == "page" && defined(slug.current)]{"slug": slug.current, _updatedAt}
    }`,
    tags: ["home", "page"],
  });

  return [
    {
      url: SITE_URL,
      lastModified: new Date(home?._updatedAt || Date.now()),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...(pages || []).map((page) => ({
      url: `${SITE_URL}${page.slug}`,
      lastModified: new Date(page._updatedAt || Date.now()),
      changeFrequency: "weekly",
      priority: 0.8,
    })),
  ];
}
