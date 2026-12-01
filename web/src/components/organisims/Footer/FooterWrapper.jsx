import { footerNavQuery, mainNavQuery, sanityFetch } from "@/lib/sanity";
import Footer from ".";

// The Figma footer runs the SIX top-level pages across two columns, which is
// the main navigation — not the Footer Navigation document. Footer Navigation
// holds the legal pages instead, and they render inline in the copyright line
// where the design shows "| PRIVACY POLICY".
const FooterWrapper = async () => {
  const data =
    (await sanityFetch({
      query:
        '*[_type == "settings"][0]{socialMedia, copyrightText, mainNavigation, footerNavigation}',
      tags: ["settings"],
    })) || {};

  const [menu, legalMenu] = await Promise.all([
    data.mainNavigation?._ref
      ? sanityFetch({
          query: mainNavQuery,
          qParams: { navId: data.mainNavigation._ref },
          tags: ["navigation", "page", "home"],
        })
      : null,
    data.footerNavigation?._ref
      ? sanityFetch({
          query: footerNavQuery,
          qParams: { navId: data.footerNavigation._ref },
          tags: ["navigation", "page", "home"],
        })
      : null,
  ]);

  return <Footer data={data} menu={menu} legalMenu={legalMenu} />;
};

export default FooterWrapper;
