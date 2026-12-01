import SanityImage from "@/components/atoms/Images/SanityImage";
import { H2, H4, P } from "@/components/atoms/Typography";
import React from "react";

const FeatureGrid = ({ section }) => {
  return (
    <div className="bg-muted">
      <div className="max-w-[1200px] mx-auto py-11 px-5 lg:py-20">
        {section?.renderTitle && (
          <H2 className="text-foreground mb-6 lg:mb-9 max-w-[16ch]">
            {section.title}
          </H2>
        )}
        {section?.features?.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {section?.features?.map((feature, index) => (
              <div
                key={feature._key}
                className="bg-white px-5 py-8 rounded-3xl space-y-5"
              >
                {feature?.icon && (
                  <div>
                    <SanityImage image={feature.icon} />
                  </div>
                )}
                {feature?.heading && (
                  <div>
                    <H4 className={"mb-4 "}>{feature.heading}</H4>
                    <P>{feature.text}</P>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FeatureGrid;
