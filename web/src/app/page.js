import RenderSection from "@/components/organisims/Sections/RenderSection";
import { createDeepImageQuery } from "@/lib/getQueryFromSlug";
import { sanityFetch } from "@/lib/sanity";

// The home page is its Freestyle sections in order; the hero is the first.
export default async function Home() {
  const data = await sanityFetch({
    query: `*[_id == "home"][0]{ ${createDeepImageQuery()} }`,
    tags: ["home"],
  });

  return <RenderSection sections={data?.sections || []} />;
}

export async function generateMetadata() {
  const settings = await sanityFetch({
    query: `*[_type == "settings"]{title, description}[0]`,
    tags: ["settings"],
  });

  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    ),
    title: settings?.title || "Environmental Clean Technologies",
    description:
      settings?.description ||
      "Environmental Clean Technologies: US-made MXenes and PFAS destruction",
    openGraph: {
      title: settings?.title || "Environmental Clean Technologies",
      description:
        settings?.description ||
        "Environmental Clean Technologies: US-made MXenes and PFAS destruction",
      siteName: settings?.title || "Environmental Clean Technologies",
    },
  };
}
