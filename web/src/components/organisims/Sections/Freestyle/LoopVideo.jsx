"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

// The design's .site-video: a short film that plays silently on repeat, with
// no controls. Under reduced motion it does what the design's site.js did:
// no autoplay, and the controls come back so the visitor can play it.
const LoopVideo = ({ src, poster, label, className }) => {
  const ref = useRef(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      v.removeAttribute("autoplay");
      v.pause();
      v.controls = true;
    }
  }, []);

  const posterUrl = poster?.asset?.url
    ? `${poster.asset.url}?w=1600&auto=format`
    : undefined;

  return (
    <video
      ref={ref}
      className={cn(
        "block aspect-video w-full bg-brand-primary-dark object-cover",
        className,
      )}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      poster={posterUrl}
      aria-label={label || undefined}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
};

export default LoopVideo;
