import SanityImage from "@/components/atoms/Images/SanityImage";
import React from "react";

const ImageCenter = ({ section }) => {
  return (
    <div>
      <SanityImage
        image={section.image}
        className={"w-full object-cover rounded-[10px]"}
      />
    </div>
  );
};

export default ImageCenter;
