"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

// Figma nav (32:80–32:85): Poppins SemiBold 16px, white, uppercase, with a
// consistent 36px between items. The design shows no dropdown affordance —
// the six top-level words sit clean — so the chevron the template carried is
// gone and the sub-menu opens on hover/focus instead. The 12px list gap plus
// each link's 12px horizontal padding reproduces that 36px rhythm while
// keeping a comfortable click target.
const LINK_CLASSES =
  "uppercase font-heading font-semibold text-[16px] leading-none text-white transition-colors hover:text-brand-accent px-3 py-2";

// Sub-menus keep the brand's panel language: Dark Blue, square top edge
// (it meets the nav), 10px rounded bottom corners.
const PANEL_CLASSES =
  "w-56 border-0 bg-brand-primary-dark rounded-t-none rounded-b-[10px] py-2 shadow-lg z-[200]";

const DesktopNavigation = ({ nav }) => {
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [activeItemId, setActiveItemId] = useState(null);
  const isTablet = useMediaQuery("(max-width: 1024px) and (min-width: 768px)");

  useEffect(() => {
    const isTouchCapable =
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0 ||
      navigator.msMaxTouchPoints > 0;
    setIsTouchDevice(isTouchCapable);
  }, []);

  const childLink = (child, className) => (
    <Link
      href={child?.slug?.current || "#"}
      className={cn(
        "block px-4 py-2 font-heading text-sm font-medium uppercase text-white transition-colors hover:bg-white/10 hover:text-brand-accent",
        className,
      )}
    >
      {child.title}
    </Link>
  );

  const renderNavItem = (item) => {
    // `children: []` is what GROQ returns for an item with no sub-links, and
    // an empty array is truthy — so this has to test length, or a childless
    // item renders a dropdown trigger over an empty panel.
    if (!item.children?.length) {
      return (
        <Link href={item?.slug?.current || "#"} className={LINK_CLASSES}>
          {item.title}
        </Link>
      );
    }

    // Hover cards do not open on a touch screen, so those devices (and the
    // tablet breakpoint, where a pointer may or may not exist) get a tap-driven
    // dropdown instead.
    if (isTouchDevice || isTablet) {
      return (
        <DropdownMenu
          onOpenChange={(open) => setActiveItemId(open ? item.id : null)}
        >
          <DropdownMenuTrigger asChild>
            <button className={LINK_CLASSES} aria-haspopup="true">
              {item.title}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className={PANEL_CLASSES}
            align="start"
            sideOffset={12}
          >
            {item.children.map((child) => (
              <DropdownMenuItem key={`dropdown-item-${child.id}`} asChild>
                {childLink(child, "cursor-pointer")}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }

    return (
      <HoverCard
        openDelay={75}
        closeDelay={100}
        onOpenChange={(open) => setActiveItemId(open ? item.id : null)}
      >
        <HoverCardTrigger asChild>
          <button className={LINK_CLASSES} aria-haspopup="true">
            {item.title}
          </button>
        </HoverCardTrigger>
        <HoverCardContent className={PANEL_CLASSES} align="start" sideOffset={12}>
          <ul className="flex flex-col">
            {item.children.map((child) => (
              <li key={`dropdown-item-${child.id}`}>{childLink(child)}</li>
            ))}
          </ul>
        </HoverCardContent>
      </HoverCard>
    );
  };

  return (
    <nav className="hidden lg:block">
      <ul className="flex items-center gap-[12px]">
        {(nav?.parent || []).map((item) => (
          <li
            key={`desktop-${item.id}`}
            className={cn(
              "relative",
              activeItemId === item.id ? "z-[150]" : "z-10",
            )}
          >
            {renderNavItem(item)}
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default DesktopNavigation;
