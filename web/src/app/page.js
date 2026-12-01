import HomeHero from "@/components/molecules/Hero/HomeHero";
import RenderSection from "@/components/organisims/Sections/RenderSection";
import { createDeepImageQuery } from "@/lib/getQueryFromSlug";
import { sanityFetch } from "@/lib/sanity";

// createDeepImageQuery() projects the WHOLE document — hero media and every
// section, including the Freestyle blocks. It used to be nested inside a
// `hero{…}` projection here, which left the top-level `sections[]` on a bare
// `...` spread: every Freestyle image and icon arrived as an undereferenced
// `_ref` and silently rendered nothing.
export default async function Home() {
  const data = await sanityFetch({
    query: `*[_id == "home"][0]{ ${createDeepImageQuery()} }`,
    tags: ["home"],
  });

  return (
    <div className="overflow-hidden">
      <div className="relative">
        <HomeHero hero={data?.hero || {}} />
        {data?.sections && (
          <RenderSection sections={data.sections} slug={"/"} />
        )}
      </div>
    </div>
  );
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
