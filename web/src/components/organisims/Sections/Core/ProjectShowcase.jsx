"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChevronRight, Play } from "lucide-react";
import SanityImage from "@/components/atoms/Images/SanityImage";
import Link from "next/link";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { H2, H3 } from "@/components/atoms/Typography";

const ProjectShowcase = ({ section }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const { projectShowcaseContent } = section;
  if (!projectShowcaseContent) return null;

  const {
    title,
    ctaText,
    ctaLink,
    mediaType,
    showcaseImage,
    videoUrl,
    videoThumbnail,
    overlayLabels,
    featureCards,
    backgroundColor,
  } = projectShowcaseContent;

  // Function to extract video ID from Vimeo URL
  const getVimeoId = (url) => {
    if (!url) return null;
    const match = url.match(/vimeo\.com\/(\d+)/);
    return match ? match[1] : null;
  };

  const vimeoId = getVimeoId(videoUrl);

  return (
    <section
      className={cn(
        "relative w-full",
        mediaType == "image" ? "pt-16" : "py-16",
      )}
      style={{ backgroundColor: backgroundColor?.hex || "#1e1e1e" }}
    >
      <div className="absolute z-10 -top-[50px] md:-top-[120px] w-full h-[50px] overflow-hidden md:h-[120px] ">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 2000 120"
          preserveAspectRatio="none"
          className="absolute bottom-0 w-full md:h-[120px] h-[50px]"
        >
          <path
            d="M0,120 L0,40 
                 C200,60 400,80 600,90
                 C800,100 900,105 1000,105
                 C1100,105 1200,100 1400,90
                 C1600,80 1800,60 2000,40
                 L2000,120 Z"
            fill={backgroundColor?.hex || "#1e1e1e"}
            fillOpacity="1"
          />
        </svg>
      </div>
      {/* <div className="container max-w-[1700px] mx-auto pb-24">
        <div className="grid lg:grid-cols-2 grid-cols-[.5fr_1fr] gap-8">
          <Image
            src="https://cdn.sanity.io/images/fetgyu5y/production/f0b9ec9c6068556aa5f6ba030c449fd04bc13520-98x105.png"
            alt="logo"
            width={100}
            height={100}
            className="ml-auto mr-4"
          />
          <div>
            <H2 className={"text-white mb-4"}>Prospectus 2025</H2>
            <Link href={"/prospectus"}>
              <Button
                variant="outline-light"
              >
                <span className="flex items-center">
                  VIEW PROSPECTUS
                  <ChevronRight className="ml-2 h-4 w-4" />
                </span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
      {/* divider */}
      {/* <div className="h-[1px] bg-brand-blue/20 w-full mb-24" /> */}
      <div className="container max-w-[1700px] mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="flex flex-col justify-between items-center xl:hidden">
            <H2 className="text-secondary mb-5 max-w-[20ch] mr-auto">
              {title}
            </H2>

            {ctaText && (
              <Button
                variant="outline-light"
                className="mr-auto"
              >
                <Link href={ctaLink || "#"}>
                  <span className="flex items-center">
                    {ctaText}
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </span>
                </Link>
              </Button>
            )}
          </div>
          {/* Media Section */}
          <div
            className={cn(
              "relative rounded-lg overflow-hidden aspect-video mt-auto",
              // mediaType == "image" ? "" : "",
            )}
          >
            {mediaType === "image" && showcaseImage && (
              <SanityImage
                image={showcaseImage}
                alt={title || "Project showcase"}
                width={800}
                height={600}
                className="w-full h-full object-cover object-top"
              />
            )}

            {mediaType === "video" && (
              <>
                {!isPlaying ? (
                  <div className="relative w-full h-full">
                    {videoThumbnail && (
                      <SanityImage
                        image={videoThumbnail}
                        alt={title || "Video thumbnail"}
                        width={800}
                        height={600}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <button
                      className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 transition-colors"
                      onClick={() => setIsPlaying(true)}
                    >
                      <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center">
                        <Play className="w-6 h-6 text-gray-900 ml-1" />
                      </div>
                    </button>
                  </div>
                ) : (
                  <div className="w-full h-full">
                    {vimeoId ? (
                      <iframe
                        src={`https://player.vimeo.com/video/${vimeoId}?autoplay=1&title=0&byline=0&portrait=0`}
                        className="w-full h-full"
                        frameBorder="0"
                        allow="autoplay; fullscreen; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                    ) : (
                      <div className="flex items-center justify-center h-full bg-gray-800 text-white">
                        Invalid video URL
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {/* Overlay Labels */}
            {overlayLabels && overlayLabels.length > 0 && (
              <>
                {overlayLabels.map((label, index) => (
                  <div
                    key={index}
                    className="absolute bg-white/90 text-xs font-medium px-2 py-1 rounded"
                    style={{
                      left: `${label.positionX || 0}%`,
                      top: `${label.positionY || 0}%`,
                      transform: "translate(-50%, -50%)",
                    }}
                  >
                    {label.text}
                  </div>
                ))}
              </>
            )}
          </div>

          {/* Content Section */}
          <div
            className={cn(
              "space-y-8 lg:col-span-2 xl:col-span-1",
              mediaType == "image" ? "pb-16" : "",
            )}
          >
            <div className="hidden justify-between items-center xl:flex">
              <H2 className="text-secondary">
                {title}
              </H2>

              {ctaText && (
                <Button
                  variant="outline-light"
                >
                  <a href={ctaLink || "#"}>
                    <span className="flex items-center">
                      {ctaText}
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </span>
                  </a>
                </Button>
              )}
            </div>

            {/* Feature Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 auto-rows-fr">
              {featureCards &&
                featureCards.map((card, index) => (
                  <Card
                    key={index}
                    className="bg-brand-dark-gray border-brand-dark-gray p-6 overflow-hidden h-full"
                  >
                    <div className="flex items-center h-full gap-6">
                      {card.icon && (
                        <div className="flex-shrink-0">
                          <SanityImage
                            image={card.icon}
                            alt=""
                            width={50}
                            height={50}
                            className="w-[50px] h-[50px] object-contain"
                          />
                        </div>
                      )}
                      <div className="space-y-2">
                        <H3 className="text-secondary">
                          {card.title}
                        </H3>
                        <p className="text-white font-medium">
                          {card.description}
                        </p>
                        {card.highlightText && (
                          <p
                            className="text-white font-medium mt-2"
                            dangerouslySetInnerHTML={{
                              __html: card.highlightText.replace(
                                /\n/g,
                                "<br/>",
                              ),
                            }}
                          />
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectShowcase;
