import { Fragment } from "react";
import SiteLogo from "@/components/atoms/Brand/SiteLogo";
import { Href } from "@/components/ect/EctLink";
import { toItem } from "@/components/ect/navItems";
import SubscribeBlock from "@/components/organisims/Sections/Freestyle/SubscribeBlock";

// ECT footer, from design/approved-build: an optional email sign-up band
// (Site Settings → Footer), the brand blurb and listings, then one column per
// Footer Navigation section, then the copyright line with the legal and
// social links.
const SOCIAL_LABEL = {
  linkedin: "LinkedIn",
  x: "X",
  twitter: "X",
  facebook: "Facebook",
  instagram: "Instagram",
  youtube: "YouTube",
};

// Plain-text notice (Site Settings → Footer Notice) with any email address
// turned into a mailto link.
const EMAIL = /([^\s@]+@[^\s@]+\.[^\s@.,;:]+)/;
const linkEmails = (text) =>
  text.split(EMAIL).map((part, i) =>
    i % 2 ? (
      <a key={i} href={`mailto:${part}`} className="break-words">
        {part}
      </a>
    ) : (
      part
    ),
  );

const Footer = ({ data = {}, menu }) => {
  const columns = menu?.parent || [];
  const signup = data.footerSignup;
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
        {signup?.enabled && (
          <div className="mb-14 grid items-end gap-6 border-b border-[#23394A] pb-12 md:grid-cols-[5fr_7fr] md:gap-12">
            <div>
              {signup.heading && (
                <h2 className="m-0 font-heading text-[26px] leading-tight font-semibold text-white">
                  {signup.heading}
                </h2>
              )}
              {signup.text && <p className="mt-3 mb-0 max-w-[48ch]">{signup.text}</p>}
            </div>
            <SubscribeBlock
              fieldLabel={signup.fieldLabel}
              buttonLabel={signup.buttonLabel}
              successMessage={signup.successMessage}
              note={signup.note}
              formId="footer-signup"
              onDark
            />
          </div>
        )}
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
          {data.footerNotice && (
            <p className="m-0 max-w-[110ch] basis-full">
              {linkEmails(data.footerNotice)}
            </p>
          )}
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
