import Link from "next/link";
import { cn } from "@/lib/utils";

// The single button renderer for Sanity `button` objects, styled as the ECT
// design's .btn (design/approved-build/styles.css): square-ish 4px corners,
// 16px medium type, 16 x 22 padding. "Text link" is the design's .textlink.
//
// Resolution order for the style: an explicit `variant` on the button itself
// wins, otherwise the surrounding block's `variant` prop decides (which is
// how "Auto" resolves to white-on-dark / Navy-on-light).

const VARIANTS = {
  primary:
    "bg-brand-primary text-white border border-brand-primary hover:bg-brand-text hover:border-brand-text",
  outlinePrimary:
    "bg-transparent text-brand-primary border border-brand-primary hover:bg-brand-primary hover:border-brand-text hover:text-white",
  solidWhite:
    "bg-white text-brand-primary border border-white hover:bg-brand-primary-light hover:border-brand-primary-light hover:text-brand-text",
  white:
    "bg-transparent text-white border border-[#7fa3ba] hover:bg-white hover:border-white hover:text-brand-primary",
  accentAlt:
    "bg-brand-accent-alt text-white border border-brand-accent-alt hover:bg-[#0f5b51] hover:border-[#0f5b51]",
  accent:
    "bg-brand-accent text-white border border-brand-accent hover:bg-brand-primary hover:border-brand-primary",
};

// Text links have no box: they are underlined and coloured for their surface.
const LINKS = {
  link: "text-brand-primary hover:text-brand-text",
  linkOnDark: "text-white hover:text-brand-primary-light",
  linkAccentAlt: "text-brand-accent-alt hover:text-brand-text",
};

const BASE =
  "inline-block rounded-[4px] px-[22px] py-4 text-[16px] font-medium leading-none no-underline transition-colors duration-200";
const LINK_BASE =
  "inline-block font-medium underline decoration-1 underline-offset-[3px]";

const ButtonLink = ({ button, variant = "primary", onDark = false, className }) => {
  if (!button?.text) return null;

  // 'auto' (or unset) on the button defers to whatever the block worked out.
  let token =
    button.variant && button.variant !== "auto" ? button.variant : variant;
  // A plain text link follows its surface: Navy on light, white on dark.
  if (token === "link" && onDark) token = "linkOnDark";
  const isLink = Boolean(LINKS[token]);
  const styles = isLink
    ? cn(LINK_BASE, LINKS[token])
    : cn(BASE, VARIANTS[token] || VARIANTS.primary);

  const href = button.slug?.current || button.slug || "#";
  const external = !button.internal && /^https?:\/\//.test(String(href));

  // An explicit newTab, or any off-site link, opens in a new tab. `noopener`
  // is required on target=_blank or the new page can reach back via
  // window.opener.
  const newTab = button.newTab || external;

  // An in-page "#anchor" is a plain <a>: the browser then updates :target,
  // which "Hidden until linked to" sections rely on. Next's <Link> changes
  // the hash through pushState, which leaves :target stale.
  // Email and phone links are plain anchors too; there's no route to prefetch.
  if (String(href).startsWith("#") || /^(mailto|tel):/.test(String(href))) {
    return (
      <a href={href} className={cn(styles, className)}>
        {button.text}
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={cn(styles, className)}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {button.text}
    </Link>
  );
};

export default ButtonLink;
