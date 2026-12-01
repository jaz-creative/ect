import InnerPage from "@/components/templates/InnerPage";
import { getQueryFromSlug } from "@/lib/getQueryFromSlug";
import { sanityFetch } from "@/lib/sanity";
import { notFound } from "next/navigation";

export const dynamic = "auto";

const Page = async ({ params }) => {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug?.length ? resolvedParams.slug : [];
  const slugPath = slug.join("/");

  const { query, queryParams, docType } = getQueryFromSlug(slug);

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
    query: `*[_type == "settings"]{title}[0]`,
    tags: ["settings"],
  });
  const { query, queryParams, docType } = getQueryFromSlug(slug);
  const data = await sanityFetch({
    query,
    qParams: queryParams,
    tags: [`page-/${slug.join("/")}`],
  });

  if (docType !== "home") {
    const openGraphImages = () => {
      let images = [];
      if (data?.openGraph?.images) {
        data?.openGraph?.images?.forEach((image) => {
          images.push({
            url: urlFor(image).url(),
          });
        });
      } else {
        images.push({
          url: "",
        });
      }
      return images;
    };

    return {
      metadataBase: new URL(
        `${process.env.NEXT_PUBLIC_METADATABASE}${
          data?.slug?.current || `/${slug.join("/")}`
        }`,
      ),
      title: `${settings?.title} ${
        data?.seo?.title
          ? ` | ${data?.seo?.title}`
          : ` | ${data?.title ? data?.title : ""}`
      }`,
      description: data?.seo?.description,
      openGraph: {
        title: data?.openGraph?.title ? data?.openGraph?.title : data?.title,
        description: data?.openGraph?.description
          ? data?.openGraph?.description
          : data?.seo?.description,
        images: openGraphImages(),
        site_name: data?.openGraph?.siteName
          ? data?.openGraph?.siteName
          : settings?.title,
      },
    };
  }
}
