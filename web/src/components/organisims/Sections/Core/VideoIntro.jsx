"use client";
import { H2, P } from "@/components/atoms/Typography";
import { buildSanityFileUrl } from "@/lib/sanity";

const VideoIntro = ({ section }) => {
  return (
    <div className="relative px-5 z-10">
      <div className="max-w-[1200px] mx-auto bg-primary rounded-3xl md:flex md:flex-row">
        <div className="py-8 px-5 my-auto">
          {section.videoIntroHeading && (
            <H2 className="text-white mb-4">{section.videoIntroHeading}</H2>
          )}
          {section.videoIntroText && (
            <P className="text-white">{section.videoIntroText}</P>
          )}
        </div>
        <div className="w-full h-full lg:min-h-[448px] aspect-video">
          {section.videoIntroFile && (
            <video className="w-full rounded-3xl" controls playsInline>
              <source
                src={buildSanityFileUrl(section.videoIntroFile)}
                type="video/mp4"
              />
              Your browser does not support the video tag.
            </video>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoIntro;
