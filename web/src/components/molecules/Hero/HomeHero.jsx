"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import SanityImage from "@/components/atoms/Images/SanityImage";
import { buildSanityFileUrl } from "@/lib/sanity";
import { cn } from "@/lib/utils";

// Home hero — Figma nodes 32:22 (photograph), 32:92/32:98 (caption panel) and
// 32:212 (slider dots).
//
// Geometry from the 2000×800 frame:
//   · caption panel  x 990 → 1600, flush with the bottom of the photo,
//                    10px rounded TOP corners, Dark Blue, 40px white type
//   · dots           x 400, 31px above the bottom edge
//
// 1600 and 400 are the site content column, so the panel's right edge and the
// dots' left edge line up with the bands below — the panel and the PEL Blue
// intro card it sits on read as one shape, which is why the panel rounds only
// its top corners and the card only its bottom ones.

const SLIDE_MS = 6000;

const getYouTubeVideoId = (url) => {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:[^/]+\/.+\/(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/,
  );
  return match ? match[1] : null;
};

// Both overlays sit in the SAME container geometry a Freestyle section uses —
// `px-6` on the outer, `mx-auto max-w-site` on the inner. Collapsing that into
// one `max-w-site px-6` looks equivalent and is not: it insets the content a
// further 24px, and the caption panel then fails to line up with the right
// edge of the intro card directly beneath it.
const Container = ({ className, children }) => (
  <div className="px-6">
    <div className={cn("mx-auto max-w-site", className)}>{children}</div>
  </div>
);

const CaptionPanel = ({ title }) =>
  title ? (
    <div className="pointer-events-none absolute inset-x-0 bottom-0">
      <Container className="flex justify-end">
        <div className="w-full rounded-t-[10px] bg-brand-primary-dark px-8 py-8 sm:w-[610px] lg:px-[58px] lg:py-[39px]">
          <p className="font-heading text-[26px] font-semibold leading-[1.1] text-white lg:text-[40px]">
            {title}
          </p>
        </div>
      </Container>
    </div>
  ) : null;

// Outlined dots, filled for the current slide (32:212). Sized 13px with a
// 6px gap, which is the design's 19px pitch.
const Dots = ({ count, active, onSelect }) => (
  <div className="absolute inset-x-0 bottom-[31px] z-10">
    <Container className="flex">
      <div className="flex gap-[6px]">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(i)}
            aria-label={`Show slide ${i + 1}`}
            aria-current={i === active}
            className={cn(
              "h-[13px] w-[13px] rounded-full border border-white transition-colors",
              i === active ? "bg-white" : "bg-transparent hover:bg-white/40",
            )}
          />
        ))}
      </div>
    </Container>
  </div>
);

// Legacy single-media hero: kept so the video treatment already in the schema
// still works, and so an empty `slides` array degrades to the previous
// behaviour rather than to a blank band.
const SingleMedia = ({ hero }) => {
  if (hero?.mediaType === "video") {
    const youTubeId =
      hero.videoSource === "youtube" ? getYouTubeVideoId(hero.youtubeUrl) : null;

    if (youTubeId) {
      return (
        <iframe
          className="pointer-events-none absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-screen min-w-[177.78vh] -translate-x-1/2 -translate-y-1/2"
          src={`https://www.youtube.com/embed/${youTubeId}?autoplay=1&mute=1&loop=1&playlist=${youTubeId}&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1`}
          title={hero.title || "Hero video"}
          allow="autoplay; encrypted-media"
        />
      );
    }

    const videoUrl =
      hero.videoSource === "selfHosted" && hero.videoFile
        ? buildSanityFileUrl(hero.videoFile)
        : null;
    if (videoUrl) {
      return (
        <video
          className="h-full w-full object-cover"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster={undefined}
        >
          <source src={videoUrl} type="video/mp4" />
        </video>
      );
    }
  }

  if (hero?.image) {
    return (
      <SanityImage
        image={hero.image}
        priority
        quality={90}
        loading="eager"
        sizes="100vw"
        className="h-full w-full object-cover"
      />
    );
  }
  return null;
};

const HomeHero = ({ hero }) => {
  const slides = (hero?.slides || []).filter((s) => s?.image?.asset);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  // A single slide (or none) has nothing to advance, and someone who has asked
  // the OS for reduced motion should not get an auto-advancing carousel.
  const reduceMotionRef = useRef(false);
  useEffect(() => {
    reduceMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
  }, []);

  useEffect(() => {
    if (slides.length < 2 || paused || reduceMotionRef.current) return;
    const id = setInterval(
      () => setActive((i) => (i + 1) % slides.length),
      SLIDE_MS,
    );
    return () => clearInterval(id);
  }, [slides.length, paused]);

  const select = useCallback((i) => setActive(i), []);

  if (!hero) return null;

  const current = slides[active];

  return (
    <section
      className="relative h-[420px] overflow-hidden md:h-[560px] lg:h-[680px] xl:h-[800px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription={slides.length > 1 ? "carousel" : undefined}
    >
      {slides.length > 0 ? (
        slides.map((slide, i) => (
          <div
            key={slide._key || i}
            // Cross-fade rather than slide: the caption panel is pinned to the
            // container, so a horizontal transform would drag it along too.
            className={cn(
              "absolute inset-0 transition-opacity duration-700",
              i === active ? "opacity-100" : "opacity-0",
            )}
            aria-hidden={i !== active}
          >
            <SanityImage
              image={slide.image}
              priority={i === 0}
              quality={90}
              loading={i === 0 ? "eager" : "lazy"}
              sizes="100vw"
              className="h-full w-full object-cover"
            />
          </div>
        ))
      ) : (
        <SingleMedia hero={hero} />
      )}

      {slides.length > 1 && (
        <Dots count={slides.length} active={active} onSelect={select} />
      )}

      <CaptionPanel title={current?.title || hero.title} />
    </section>
  );
};

export default HomeHero;
