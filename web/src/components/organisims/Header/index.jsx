import { mainNavQuery, sanityFetch } from "@/lib/sanity";
import SiteHeader from "./SiteHeader";

// The logo is no longer editor-managed: the Figma reuses one reversed
// wordmark in the header and the footer, and it is inlined as a component so
// its fills can be recoloured (see atoms/Brand/SiteLogo). `settings.logo`
// is still read for the navigation reference only.
const Header = async () => {
  const { mainNavigation } =
    (await sanityFetch({
      query: '*[_type == "settings"][0]{mainNavigation}',
      tags: ["settings"],
    })) || {};

  const nav = mainNavigation
    ? await sanityFetch({
        query: mainNavQuery,
        qParams: { navId: mainNavigation._ref },
        tags: ["navigation", "page", "home"],
      })
    : null;

  return <SiteHeader nav={nav} />;
};

export default Header;
