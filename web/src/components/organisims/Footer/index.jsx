import Link from "next/link";
import SiteLogo from "@/components/atoms/Brand/SiteLogo";
import SocialIcon from "./SocialIcon";

// Footer — Figma component 81:325 (2000×500), Dark Blue.
//
// Geometry, as fractions of that 2000×500 frame:
//   · content column   x 400 → 1600  (the site container)
//   · nav column 1     x 400,  column 2 x 603  → a 203px pitch
//   · nav rows         y 101 / 138 / 176        → 37px apart
//   · logo             x 1300 → 1600, y 106     → flush with the right edge
//   · Yellow Cake rule y 426, full container width
//   · legal line       y 455, 13px uppercase
//
// The design also specifies Inter for the two legal lines while every other
// glyph in the file is Poppins. That is a Figma default rather than an intent
// (the brand is single-family), so they render in Poppins like everything else.

const LINK = "font-heading text-[16px] font-semibold uppercase leading-normal text-white transition-colors hover:text-brand-accent";
const LEGAL = "font-heading text-[12px] uppercase leading-[14px] text-white lg:text-[13px]";

// Splits the top-level navigation into the design's two columns. An odd
// number of items leaves the extra one in the first column, which keeps the
// block reading top-to-bottom rather than left-to-right.
const splitColumns = (items) => {
  const mid = Math.ceil(items.length / 2);
  return [items.slice(0, mid), items.slice(mid)];
};

const NavColumn = ({ items }) => (
  <ul className="flex min-w-[160px] flex-col gap-[13px]">
    {items.map((item) => (
      <li key={item.id}>
        <Link href={item?.slug?.current || "#"} className={LINK}>
          {item.title}
        </Link>
      </li>
    ))}
  </ul>
);

export const Footer = ({ data = {}, menu, legalMenu }) => {
  const { socialMedia, copyrightText } = data;

  const [columnOne, columnTwo] = splitColumns(menu?.parent || []);

  // The design's "| PRIVACY POLICY" is whatever sits in the Footer Navigation
  // document, flattened — so the legal links stay editable without touching
  // this component. Section titles that carry no page of their own are
  // skipped; only the links beneath them are legal pages.
  const legalLinks = (legalMenu?.parent || []).flatMap(
    (section) => section.children || [],
  );

  return (
    <footer className="bg-brand-primary-dark">
      <div className="mx-auto max-w-site px-6 pt-14 pb-8 lg:pt-[100px] lg:pb-[46px]">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
          <nav
            aria-label="Footer"
            className="flex flex-wrap gap-x-[43px] gap-y-[13px]"
          >
            <NavColumn items={columnOne} />
            <NavColumn items={columnTwo} />
          </nav>

          <div className="flex flex-col items-start gap-6 lg:items-end">
            <Link href="/" aria-label="ECT home">
              <SiteLogo className="h-[46px] w-auto text-white lg:h-[62px]" />
            </Link>

            {socialMedia?.length > 0 && (
              <ul className="flex gap-4">
                {socialMedia.map((social, i) => (
                  <li key={social.platform || i}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.platform}
                      className="block text-white transition-colors hover:text-brand-accent"
                    >
                      <SocialIcon platform={social.platform} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Yellow Cake hairline — brand/footer-rule.svg is the same 2px line,
            but a border costs no request and stretches to any width. */}
        <hr className="mt-14 border-0 border-t-2 border-brand-accent lg:mt-[190px]" />

        <div className="mt-5 flex flex-col gap-2 lg:mt-[29px] lg:flex-row lg:items-baseline lg:justify-between">
          <p className={LEGAL}>
            {copyrightText ||
              `© Copyright ${new Date().getFullYear()} Environmental Clean Technologies Limited`}
            {legalLinks.map((link) => (
              <span key={link.id}>
                {"  |  "}
                <Link
                  href={link?.slug?.current || "#"}
                  className="transition-colors hover:text-brand-accent"
                >
                  {link.title}
                </Link>
              </span>
            ))}
          </p>

          <p className={LEGAL}>
            Design by{" "}
            <a
              href="https://jaz.com.au"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-brand-accent"
            >
              JAZ
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
