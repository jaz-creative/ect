"use client";
import SanityImage from "@/components/atoms/Images/SanityImage";
import PortableContent from "@/components/atoms/PortableContent";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import emblaCarouselAutoScroll from "embla-carousel-auto-scroll";

import React from "react";

const RenderCarousel = ({
  section,
  className,
  itemClassName,
  useAutoScroll = true,
  useButtons = false,
  buttonsClassName,
}) => {
  const plugins = useAutoScroll
    ? [
        emblaCarouselAutoScroll({
          delay: 4000,
          stopOnMouseEnter: false,
          stopOnInteraction: false,
        }),
      ]
    : [];

  return (
    <>
      <Carousel
        className={cn(className)}
        opts={{
          loop: true,
          align: "center",
        }}
        plugins={plugins}
      >
        <CarouselContent>
          {section.slides.map((slide, index) => (
            <CarouselItem key={slide._key} className={cn(itemClassName)}>
              {slide.content.map((contentItem) => {
                if (contentItem._type === "textContent") {
                  return (
                    <PortableContent
                      value={contentItem.text}
                      key={contentItem._key}
                    />
                  );
                } else if (contentItem._type === "image") {
                  return (
                    <SanityImage
                      key={contentItem._key}
                      image={contentItem}
                      alt={contentItem.alt || "Carousel image"}
                    />
                  );
                }
                return null;
              })}
            </CarouselItem>
          ))}
        </CarouselContent>
        {useButtons && (
          <div className="mx-auto flex items-center justify-center gap-2 pt-5">
            <CarouselNext className={cn(buttonsClassName.next)} />
            <CarouselPrevious className={cn(buttonsClassName.prev)} />
          </div>
        )}
      </Carousel>
    </>
  );
};

export default RenderCarousel;
