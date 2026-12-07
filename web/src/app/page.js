import RenderSection from "@/components/organisims/Sections/RenderSection";
import { createDeepImageQuery } from "@/lib/getQueryFromSlug";
import { sanityFetch } from "@/lib/sanity";
import { pageMetadata } from "@/lib/seo";

const getHome = () =>
  sanityFetch({
    query: `*[_id == "home"][0]{ seo, ${createDeepImageQuery()} }`,
    tags: ["home"],
  });

// The home page is its Freestyle sections in order; the hero is the first.
export default async function Home() {
  const data = await getHome();
  return <RenderSection sections={data?.sections || []} />;
}

export async function generateMetadata() {
  return pageMetadata(await getHome(), "/");
}
