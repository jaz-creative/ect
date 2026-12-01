"use client";
import SanityImage from "@/components/atoms/Images/SanityImage";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import emblaCarouselAutoplay from "embla-carousel-autoplay";

import React from "react";
import { motion } from "framer-motion";

const CarouselInnerPage = ({ section, basis, className }) => {
  const [isHovered, setIsHovered] = React.useState(null);

  return (
    <Carousel
      plugins={[
        emblaCarouselAutoplay({
          delay: 2000,
          stopOnMouseEnter: true,
        }),
      ]}
      opts={{
        align: "start",
        loop: true,
      }}
      className={className}
    >
      <CarouselContent className="-ml-8">
        {section.slides.map((slide, index) => {
          return (
            <CarouselItem
              className={cn(
                "md:basis-1/2 lg:basis-1/3 pl-8 rounded-[10px] overflow-hidden",
                basis,
              )}
              onMouseEnter={() => setIsHovered(index)}
              onMouseLeave={() => setIsHovered(null)}
              key={slide._key}
            >
              <div className="overflow-hidden h-[270px] rounded-lg w-full">
                <motion.div
                  animate={isHovered === index ? { scale: 1.1 } : { scale: 1 }}
                  style={{ transformOrigin: "center center" }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <SanityImage
                    image={slide}
                    className="w-full h-[270px] object-cover rounded-lg"
                  />
                </motion.div>
              </div>
            </CarouselItem>
          );
        })}
      </CarouselContent>
      <CarouselNext
        className={cn(
          "right-0 lg:-right-14",
          section.slides.length < 4 && "lg:hidden",
        )}
      />
      <CarouselPrevious
        className={cn(
          "left-0 lg:-left-14",
          section.slides.length < 4 && "lg:hidden",
        )}
      />
    </Carousel>
  );
};

export default CarouselInnerPage;
