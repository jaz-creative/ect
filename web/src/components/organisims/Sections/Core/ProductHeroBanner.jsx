import SanityImage from "@/components/atoms/Images/SanityImage";
import { H3, P } from "@/components/atoms/Typography";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import React from "react";

const ProductHeroBanner = ({ section }) => {
  return (
    <div className="relative px-5 py-9 lg:pt-11 lg:pb-24">
      <div className="absolute right-0 -top-1 -z-10 hidden lg:block">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="680"
          height="366"
          viewBox="0 0 680 366"
          fill="none"
        >
          <path
            d="M671.516 273.716C572.788 386.153 391.281 401.12 262.376 283.726C145.274 177.104 143.918 26.3808 0 0.564331H721.214C745.375 95.4027 734.087 202.463 671.516 273.716Z"
            fill="#DCDDDE"
          />
        </svg>
      </div>
      <div className="max-w-[1200px] mx-auto relative bg-gradient-to-b md:bg-gradient-to-r from-[#2EA3F2] from-[40.98%] to-transparent to-100% md:from-[50%] rounded-3xl">
        {section?.productHeroBackgroundImage && (
          <SanityImage
            image={section?.productHeroBackgroundImage}
            className="md:w-[60%] h-full object-cover absolute md:top-o md:right-0 bottom-0 w-full right-0 -z-10 rounded-3xl"
          />
        )}
        <div className="flex flex-col md:flex-row px-6 py-8 md:gap-12">
          <div className="md:max-w-[50%] flex flex-col justify-center">
            {section.productHeroHeading && (
              <H3 className={"text-white"}>{section?.productHeroHeading}</H3>
            )}
            {section.productHeroSubheading && (
              <P className={"text-white"}>{section?.productHeroSubheading}</P>
            )}
            {section.productHeroButtons.length > 0 && (
              <div className="flex gap-4 mt-4">
                {section.productHeroButtons.map((button, index) => (
                  <Link key={button._key} href={button.slug.current || "#"}>
                    <Button
                      withIcon={true}
                      variant="outline-light"
                    >
                      {button.text}
                    </Button>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div className="pb-12 pt-10 relative md:max-w-[50%]">
            <div
              className="w-[200px] h-[200px] rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10"
              style={{
                background:
                  "linear-gradient(100deg, rgba(255, 255, 255, 0.40) 6.22%, rgba(255, 255, 255, 0.12) 50.12%, rgba(255, 255, 255, 0.40) 93.72%)",
              }}
            />
            {section.productHeroImage && (
              <SanityImage
                image={section?.productHeroImage}
                className="h-full object-contain w-full rounded-3xl min-h-[130px] max-h-[147.19px]"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductHeroBanner;
