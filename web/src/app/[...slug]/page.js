import InnerPage from "@/components/templates/InnerPage";
import { getQueryFromSlug } from "@/lib/getQueryFromSlug";
import { sanityFetch, urlFor } from "@/lib/sanity";
import { notFound } from "next/navigation";

export const dynamic = "auto";

const Page = async ({ params }) => {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug?.length ? resolvedParams.slug : [];
  const slugPath = slug.join("/");

  const { query, queryParams } = getQueryFromSlug(slug);

  const pageData = await sanityFetch({
    query,
    qParams: queryParams,
    tags: [`page-/${slug.join("/")}`],
  });

  if (!pageData) return notFound();

  return <>{<InnerPage data={pageData} slug={slug} slugPath={slugPath} />}</>;
};

export default Page;

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug?.length ? resolvedParams.slug : [];

  const settings = await sanityFetch({
    query: `*[_type == "settings"]{title, description}[0]`,
    tags: ["settings"],
  });
  const { query, queryParams, docType } = getQueryFromSlug(slug);
  const data = await sanityFetch({
    query,
    qParams: queryParams,
    tags: [`page-/${slug.join("/")}`],
  });

  if (docType === "home") return {};

  // Same base as the home page. The PEN version built this from an unset
  // NEXT_PUBLIC_METADATABASE, which threw "Invalid URL" on every inner page
  // and left them without a title or description.
  const site = settings?.title || "Environmental Clean Technologies";
  const title = data?.seo?.title || data?.title;
  const description = data?.seo?.description || settings?.description;
  const images = (data?.openGraph?.images || [])
    .filter((image) => image?.asset)
    .map((image) => ({ url: urlFor(image).width(1200).url() }));

  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    ),
    alternates: { canonical: data?.slug?.current || `/${slug.join("/")}` },
    title: title ? `${title} | ${site}` : site,
    description,
    openGraph: {
      title: data?.openGraph?.title || title || site,
      description: data?.openGraph?.description || description,
      ...(images.length ? { images } : {}),
      siteName: site,
    },
  };
}
