import InnerPageHero from "@/components/molecules/Hero/InnerPageHero";
import { previewClient, sanityFetch } from "@/lib/sanity";
import { createDeepImageQuery } from "@/lib/getQueryFromSlug";
import React from "react";

const Layout = async ({ params, children }) => {
  const { slug } = await params;
  const data = await sanityFetch({
    query: `*[_type == "page" && defined(slug.current) && slug.current == $slug][0]{${createDeepImageQuery()}}`,
    qParams: { slug: `/${slug.join("/")}` },
    tags: [`page-/${slug.join("/")}`],
  });

  return (
    <>
      <InnerPageHero data={data} slug={slug} />
      {children}
    </>
  );
};

export default Layout;
