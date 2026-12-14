import { footerNavQuery, sanityFetch } from "@/lib/sanity";
import Footer from ".";

const FooterWrapper = async () => {
  const data =
    (await sanityFetch({
      query:
        '*[_type == "settings"][0]{footerText, listings, footerNotice, copyrightText, legalLinks, socialMedia, footerNavigation, footerSignup}',
      tags: ["settings"],
    })) || {};

  const menu = data.footerNavigation?._ref
    ? await sanityFetch({
        query: footerNavQuery,
        qParams: { navId: data.footerNavigation._ref },
        tags: ["navigation", "page", "home"],
      })
    : null;

  return <Footer data={data} menu={menu} />;
};

export default FooterWrapper;
