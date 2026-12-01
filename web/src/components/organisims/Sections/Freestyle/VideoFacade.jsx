"use client";

import { useState } from "react";
import SanityImage from "@/components/atoms/Images/SanityImage";

// Poster-first video: the embed is not mounted until someone asks for it.
//
// Two reasons this is the default rather than an optimisation. A YouTube or
// Vimeo iframe pulls several hundred kilobytes and sets third-party cookies on
// page load, which is both slow and a consent problem; and the Figma's Lance
// band shows a still with a play control, not a live player. It also gives the
// editor a graceful in-between state: a section can carry its poster before
// anyone has the final video URL, and starts playing the moment one is pasted
// in — no layout change, no code change.
const PlayMark = () => (
  <span className="flex h-[68px] w-[68px] items-center justify-center rounded-full bg-white/90 transition-transform duration-300 group-hover:scale-105">
    <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 fill-brand-primary-dark" aria-hidden>
      <path d="M8 5v14l11-7z" />
    </svg>
  </span>
);

const VideoFacade = ({ poster, src, title, className }) => {
  const [playing, setPlaying] = useState(false);

  if (playing && src) {
    return (
      <iframe
        src={`${src}${src.includes("?") ? "&" : "?"}autoplay=1`}
        title={title || "Video"}
        className={className}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }

  return (
    <button
      type="button"
      // Without a URL the poster is still worth showing — it is what the band
      // is composed around — but it must not pretend to be playable.
      onClick={src ? () => setPlaying(true) : undefined}
      disabled={!src}
      aria-label={src ? `Play ${title || "video"}` : title || "Video"}
      className={`${className} group flex items-center justify-center disabled:cursor-default`}
    >
      <SanityImage
        image={poster}
        sizes="(max-width: 1024px) 100vw, 640px"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {src && (
        <span className="relative flex items-center justify-center">
          <PlayMark />
        </span>
      )}
    </button>
  );
};

export default VideoFacade;
