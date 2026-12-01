"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import SiteLogo from "@/components/atoms/Brand/SiteLogo";
import { cn } from "@/lib/utils";
import Navigation from "./Navigation";

// The site header sits OVER the page rather than above it: every template
// opens with a full-bleed photograph, and the Figma runs the navigation
// across that photograph behind a scrim. So the element is fixed and the
// first band of each page starts at the very top of the viewport.
//
// The scrim is the Figma's own gradient (node 32:23): solid PEL Blue for the
// first third, then fading out — it keeps white nav type legible over an
// arbitrary photo without darkening the whole image. It is 245px tall, taller
// than the header content, so the fade finishes below the type rather than
// cutting off at it.
const SCRIM =
  "linear-gradient(180deg, #007fb3 0%, #007fb3 33.654%, rgba(0,127,179,0.82) 55.288%, rgba(0,127,179,0) 100%)";

// Past this many pixels the scrim is no longer over the hero, so the bar
// commits to solid PEL Blue. Matched to the header's own height rather than an
// arbitrary number, so it flips as the bar clears the top of the photo.
const SOLID_AT = 120;

const SiteHeader = ({ nav }) => {
  const [solid, setSolid] = useState(false);
  // Read in the scroll handler without re-subscribing on every state change.
  const solidRef = useRef(false);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        // Hysteresis: flip to solid at SOLID_AT, back only well above it, or
        // a scroll that hovers on the threshold strobes the background.
        const y = window.scrollY;
        const next = solidRef.current ? y > SOLID_AT - 40 : y > SOLID_AT;
        if (next !== solidRef.current) {
          solidRef.current = next;
          setSolid(next);
        }
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Backdrop only — pointer-events-none so the fade below the bar never
          swallows clicks on the hero it is sitting over. */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 transition-all duration-300",
          solid ? "h-full bg-brand-primary shadow-md" : "h-[180px] lg:h-[245px]",
        )}
        style={solid ? undefined : { backgroundImage: SCRIM }}
      />

      <div
        className={cn(
          "relative mx-auto flex max-w-[88rem] items-center justify-between gap-6 px-6 transition-all duration-300",
          // The Figma centres both logo and nav on y=85 of a 245px band. Once
          // the bar goes solid it tightens up so it costs less of the viewport.
          solid
            ? "py-3 lg:py-4"
            : "py-5 lg:pt-[54px] lg:pb-[38px]",
        )}
      >
        <Link href="/" aria-label="ECT home" className="shrink-0">
          <SiteLogo
            className={cn(
              "w-auto text-white transition-all duration-300",
              solid ? "h-9 lg:h-11" : "h-9 lg:h-[52px] xl:h-[62px]",
            )}
          />
        </Link>

        <Navigation nav={nav} />
      </div>
    </header>
  );
};

export default SiteHeader;
