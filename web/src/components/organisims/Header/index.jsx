import { mainNavQuery, sanityFetch } from "@/lib/sanity";
import SiteLogo from "@/components/atoms/Brand/SiteLogo";
import EctLink, { Href } from "@/components/ect/EctLink";
import NavLinks from "@/components/ect/NavLinks";
import { toItem } from "@/components/ect/navItems";

// ECT header, from design/approved-build: sticky white bar, logo, flat main
// menu, then the header button. Under 1060px the menu folds into a native
// <details> disclosure, as in the design, so it works without JavaScript.
const Header = async () => {
  const settings =
    (await sanityFetch({
      query: '*[_type == "settings"][0]{mainNavigation, headerCta}',
      tags: ["settings"],
    })) || {};

  const nav = settings.mainNavigation?._ref
    ? await sanityFetch({
        query: mainNavQuery,
        qParams: { navId: settings.mainNavigation._ref },
        tags: ["navigation", "page", "home"],
      })
    : null;

  const items = (nav?.parent || []).map(toItem).filter(Boolean);
  // A Sanity `button`: the label is `text`, the href lives in slug.current.
  const cta = settings.headerCta?.text
    ? { label: settings.headerCta.text, href: settings.headerCta.slug?.current }
    : null;

  return (
    <header className="site-head">
      <div className="wrap">
        <Href
          className="brand"
          href="/"
          aria-label="Environmental Clean Technologies home"
        >
          <SiteLogo className="brand-logo text-[#295569]" />
        </Href>
        <nav className="nav" aria-label="Main">
          <NavLinks items={items} />
          {cta && (
            <EctLink link={{ ...cta, style: "solid" }} className="small-btn" />
          )}
        </nav>
        <details className="menu">
          <summary>Menu</summary>
          <div className="menu-panel">
            <NavLinks items={items} />
            {cta && <EctLink link={{ ...cta, style: "solid" }} />}
          </div>
        </details>
      </div>
    </header>
  );
};

export default Header;
