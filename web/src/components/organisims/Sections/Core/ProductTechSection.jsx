import React from "react";
import SanityImage from "@/components/atoms/Images/SanityImage";
import { H2, H3, H4 } from "@/components/atoms/Typography";
import { format } from "sharp";
import { formatText } from "@/lib/utils";

/**
 * Renders the Product Tech Section layout:
 * - A main title (productTechTitle)
 * - An image in the center (productTechImage)
 * - Two columns of feature blocks (productTechFeatures)
 */

const ProductTechSection = ({ section }) => {
  const {
    productTechTitle,
    productTechImage,
    productTechFeatures = [],
  } = section;

  const half = Math.ceil(productTechFeatures.length / 2);
  const leftFeatures = productTechFeatures.slice(0, half);
  const rightFeatures = productTechFeatures.slice(half);

  return (
    <div className="product-tech-section flex flex-col items-center w-full mx-auto">
      {/* Top Title */}
      {productTechTitle && <H2 className="mb-16">{productTechTitle}</H2>}

      {/* Middle Layout with responsive background */}
      <div className="max-w-[1200px] w-full relative bg-white rounded-[20px] md:bg-transparent">
        {/* SVG Background - single SVG with preserveAspectRatio */}
        <div className="absolute inset-0 w-full h-full overflow-hidden md:block hidden ">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="100%"
            height="100%"
            viewBox="0 0 1200 423"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            {/* Left triangle */}
            <path
              d="M0 20C0 8.95431 8.95431 0 20 0H431.014C437.301 0 443.223 2.95641 447.001 7.98187L590.965 199.482C596.317 206.6 596.317 216.4 590.965 223.518L447.001 415.018C443.223 420.044 437.301 423 431.014 423H20C8.95429 423 0 414.046 0 403V20Z"
              fill="white"
              fillOpacity="0.9"
            />
            {/* Right triangle */}
            <path
              d="M1200 403C1200 414.046 1191.05 423 1180 423L768.986 423C762.699 423 756.777 420.044 753 415.018L609.035 223.518C603.683 216.4 603.683 206.6 609.035 199.482L753 7.98182C756.777 2.95637 762.699 0 768.986 0L1180 0C1191.05 0 1200 8.95422 1200 20L1200 403Z"
              fill="white"
              fillOpacity="0.9"
            />
          </svg>
        </div>

        {/* Content with flexbox for responsive layout */}
        <div className="relative z-10 grid md:grid-cols-3 grid-cols-1 items-center justify-between w-full">
          {/* Left Column */}
          <div className="w-full pl-6 md:pl-8 mb-12 md:mb-0 py-9">
            <div className="flex flex-col max-w-full justify-between h-full ">
              {leftFeatures.map((feature, idx) => (
                <FeatureBlock feature={feature} key={idx} />
              ))}
            </div>
          </div>

          {/* Centre Image */}
          <div className="w-full flex justify-center mb-12 md:mb-0">
            {productTechImage && (
              <SanityImage
                image={productTechImage}
                alt="Product Tech Section Image"
                className="w-full max-w-[300px] md:max-w-full object-contain"
              />
            )}
          </div>

          {/* Right Column */}
          <div className="w-full pr-6 md:pr-8 h-full py-9">
            <div className="flex flex-col max-w-full justify-between h-full ml-auto">
              {rightFeatures.map((feature, idx) => (
                <FeatureBlock feature={feature} key={idx} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Single Feature Block:
 * - Optional icon
 * - Heading
 * - Text
 */
const FeatureBlock = ({ feature }) => {
  const { heading, text, icon } = feature;

  return (
    <div className="feature-block p-4 [&:first-child]:md:border-b-2 border-[#8AC540] h-full">
      {/* Optional icon can be displayed to the left, above heading, etc. */}
      {icon && (
        <div className="mb-2">
          <SanityImage
            image={icon}
            alt={heading}
            className="w-8 h-8 object-contain"
          />
        </div>
      )}
      <H4 className="text-xl font-semibold">{heading}</H4>
      <p className="text-base leading-relaxed">{formatText(text)}</p>
    </div>
  );
};

export default ProductTechSection;

const SVG = () => {
  return (
    <>
      <div className="absolute left-0 top-0 w-1/2 h-full z-10">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="100%"
          height="100%"
          viewBox="0 0 595 423"
          fill="none"
          className=""
        >
          <path
            d="M0 20C0 8.95431 8.95431 0 20 0H431.014C437.301 0 443.223 2.95641 447.001 7.98187L590.965 199.482C596.317 206.6 596.317 216.4 590.965 223.518L447.001 415.018C443.223 420.044 437.301 423 431.014 423H20C8.95429 423 0 414.046 0 403V20Z"
            fill="white"
            fill-opacity="0.9"
          />
        </svg>
      </div>
      <div className="absolute right-0 top-0 w-1/2 h-full z-10">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="100%"
          height="100%"
          viewBox="0 0 595 423"
          fill="none"
          className="rotate-180"
        >
          <path
            d="M0 20C0 8.95431 8.95431 0 20 0H431.014C437.301 0 443.223 2.95641 447.001 7.98187L590.965 199.482C596.317 206.6 596.317 216.4 590.965 223.518L447.001 415.018C443.223 420.044 437.301 423 431.014 423H20C8.95429 423 0 414.046 0 403V20Z"
            fill="white"
            fill-opacity="0.9"
          />
        </svg>
      </div>
    </>
  );
};
