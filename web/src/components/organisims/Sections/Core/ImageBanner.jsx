import SanityImage from "@/components/atoms/Images/SanityImage";
import React from "react";
import { cn } from "@/lib/utils";

const ImageBanner = ({ section }) => {
  return (
    <div
      className={
        section.sectionType === "imageBanner" ? "full-width-class" : ""
      }
    >
      <SanityImage image={section.image} />
    </div>
  );
};

export default ImageBanner;
