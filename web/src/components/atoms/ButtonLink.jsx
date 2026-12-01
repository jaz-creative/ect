import Link from "next/link";
import { cn } from "@/lib/utils";

// The single button renderer for Sanity `button` objects. Peninsula's buttons
// are full-round pills (Figma "Corner/Full"), so the shape is shared and only
// the colour treatment varies by token.
//
// Resolution order for the style: an explicit `variant` on the button itself
// wins, otherwise the surrounding block's `variant` prop decides (which is
// how "Auto" resolves to yellow-on-dark / blue-on-light). This means an
// editor who sets a style on one button gets it, and one who leaves it on
// "Follow the section" gets a sensible contrast automatically.

const VARIANTS = {
  accent:
    "bg-brand-accent text-brand-primary-dark border-2 border-brand-accent hover:bg-transparent hover:text-brand-accent",
  white:
    "bg-transparent text-white border-2 border-white hover:bg-white hover:text-brand-primary-dark",
  primary:
    "bg-brand-primary text-white border-2 border-brand-primary hover:bg-brand-primary-dark hover:border-brand-primary-dark",
  outlinePrimary:
    "bg-transparent text-brand-primary border-2 border-brand-primary hover:bg-brand-primary hover:text-white",
};

const BASE =
  "inline-flex items-center justify-center rounded-full px-7 py-2.5 text-[15px] font-semibold leading-tight text-center transition-colors duration-300 lg:text-base";

const ButtonLink = ({ button, variant = "primary", className }) => {
  if (!button?.text) return null;

  // 'auto' (or unset) on the button defers to whatever the block worked out.
  const token =
    button.variant && button.variant !== "auto" ? button.variant : variant;
  const styles = VARIANTS[token] || VARIANTS.primary;

  const href = button.slug?.current || button.slug || "#";
  const external = !button.internal && /^https?:\/\//.test(String(href));

  // An explicit newTab, or any off-site link, opens in a new tab. `noopener`
  // is required on target=_blank or the new page can reach back via
  // window.opener.
  const newTab = button.newTab || external;

  // An in-page "#anchor" is a plain <a>: the browser then updates :target,
  // which "Hidden until linked to" sections rely on. Next's <Link> changes
  // the hash through pushState, which leaves :target stale.
  if (String(href).startsWith("#")) {
    return (
      <a href={href} className={cn(BASE, styles, className)}>
        {button.text}
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={cn(BASE, styles, className)}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {button.text}
    </Link>
  );
};

export default ButtonLink;
