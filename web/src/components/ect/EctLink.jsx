import Link from "next/link";
import { cn } from "@/lib/utils";

// Header and footer links. Page paths go through
// next/link; mailto, tel, anchors and off-site links stay plain <a>, and
// off-site ones open in a new tab.
export const isExternal = (href = "") => /^https?:\/\//.test(href);
const isPlain = (href = "") =>
  isExternal(href) || /^(mailto|tel):/.test(href) || href.startsWith("#");

export function Href({ href = "#", className, children, ...rest }) {
  if (isPlain(href)) {
    return (
      <a
        href={href}
        className={className}
        {...(isExternal(href)
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
        {...rest}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} {...rest}>
      {children}
    </Link>
  );
}

// A design .btn / .textlink from a {label, href, style} link. `onDark` swaps
// the solid style to white-on-navy.
export default function EctLink({ link, onDark = false, className }) {
  if (!link?.label || !link?.href) return null;
  const style = link.style || "solid";
  return (
    <Href
      href={link.href}
      className={cn(
        style === "text" ? "textlink" : "btn",
        style === "ghost" && "ghost",
        style === "solid" && onDark && "on-dark",
        className,
      )}
    >
      {link.label}
    </Href>
  );
}
