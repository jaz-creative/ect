import InnerPage from "@/components/templates/InnerPage";
import { getQueryFromSlug } from "@/lib/getQueryFromSlug";
import { sanityFetch } from "@/lib/sanity";
import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";

// Page slugs are plain words. Anything else (wp-login.php, .env, xmlrpc.php
// and the rest of what bots probe for) is a 404 without a Sanity query, so a
// scan can't run up API usage or fill the Data Cache.
const VALID = /^[a-z0-9][a-z0-9-]*$/;

const getPage = async (params) => {
  const { slug = [] } = await params;
  if (!slug.length || slug.length > 4 || !slug.every((s) => VALID.test(s))) {
    return { path: null, data: null };
  }
  const path = `/${slug.join("/")}`;
  const { query, queryParams } = getQueryFromSlug(slug);
  const data = await sanityFetch({
    query,
    qParams: queryParams,
    tags: [`page-${path}`],
  });
  return { path, data };
};

const Page = async ({ params }) => {
  const { data } = await getPage(params);
  if (!data) notFound();
  return <InnerPage data={data} />;
};

export default Page;

export async function generateMetadata({ params }) {
  const { path, data } = await getPage(params);
  if (!data) return {};
  return pageMetadata(data, data.slug?.current || path);
}
