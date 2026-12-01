"use client";

import { usePathname } from "next/navigation";
import { Href } from "./EctLink";

// Main menu links with aria-current on the page you're on (the design
// underlines it). Client-only because it needs the current path.
export default function NavLinks({ items }) {
  const pathname = usePathname();
  return items.map((item) => {
    const current =
      item.href === "/"
        ? pathname === "/"
        : pathname === item.href || pathname.startsWith(`${item.href}/`);
    return (
      <Href
        key={item.id || item.href}
        href={item.href}
        aria-current={current ? "page" : undefined}
      >
        {item.title}
      </Href>
    );
  });
}
