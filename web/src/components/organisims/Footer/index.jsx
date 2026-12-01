import { Fragment } from "react";
import SiteLogo from "@/components/atoms/Brand/SiteLogo";
import { Href } from "@/components/ect/EctLink";
import { toItem } from "@/components/ect/navItems";

// ECT footer, from design/approved-build: brand blurb and listings, then one
// column per Footer Navigation section, then the copyright line with the
// legal and social links.
const SOCIAL_LABEL = {
  linkedin: "LinkedIn",
  x: "X",
  twitter: "X",
  facebook: "Facebook",
  instagram: "Instagram",
  youtube: "YouTube",
};

const Footer = ({ data = {}, menu }) => {
  const columns = menu?.parent || [];
  const baseLinks = [
    ...(data.legalLinks || [])
      .filter((l) => l.text)
      .map((l) => ({ label: l.text, href: l.slug?.current || "#" })),
    ...(data.socialMedia || [])
      .filter((s) => s.url)
      .map((s) => ({
        label: SOCIAL_LABEL[s.platform] || s.platform,
        href: s.url,
      })),
  ];

  return (
    <footer className="site-foot">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <SiteLogo className="foot-logo text-white" />
            {data.footerText && <p>{data.footerText}</p>}
            {data.listings?.length > 0 && (
              <p>
                {data.listings.map((l, i) => (
                  <Fragment key={l}>
                    {i > 0 && <br />}
                    {l}
                  </Fragment>
                ))}
              </p>
            )}
          </div>
          {columns.map((col) => (
            <div key={col.id}>
              <h2>{col.title}</h2>
              <ul>
                {(col.children || []).map(toItem).map((item) => (
                  <li key={item.id || item.href}>
                    <Href href={item.href}>{item.title}</Href>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="foot-base">
          <span>
            &copy; {new Date().getFullYear()}{" "}
            {data.copyrightText || "Environmental Clean Technologies Limited"}
          </span>
          {baseLinks.length > 0 && (
            <span>
              {baseLinks.map((l, i) => (
                <Fragment key={l.href}>
                  {i > 0 && <>&nbsp;&nbsp;&nbsp;</>}
                  <Href href={l.href}>{l.label}</Href>
                </Fragment>
              ))}
            </span>
          )}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
