"use client";

import { useState } from "react";
import ProspectusAgree from "../organisims/Sections/Special/ProspectusAgree";
import ProspectusRestricted from "../organisims/Sections/Special/ProspectusRestricted";
import CanadianDisclaimerDialog from "../organisims/Sections/Special/CanadianDisclaimerDialog";
import RenderSection from "../organisims/Sections/RenderSection";
import { useGeoLocation } from "../../hooks/use-geo-location";
import { H2 } from "@/components/atoms/Typography";

const ProspectusPage = ({ data, slug, prospectusPdf }) => {
  const { isFromAU, isLoading, error } = useGeoLocation();
  const [hasDownloaded, setHasDownloaded] = useState(false);
  const [hasAcceptedDisclaimer, setHasAcceptedDisclaimer] = useState(false);
  const [canadianDecision, setCanadianDecision] = useState(null);

  // Show Canadian disclaimer dialog first
  if (canadianDecision === null) {
    return (
      <>
        <CanadianDisclaimerDialog onDecision={setCanadianDecision} />
        <div className="container mx-auto px-5 py-16">
          <div className="max-w-2xl mx-auto text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      </>
    );
  }

  // If user is Canadian or acting for a Canadian, show restricted message
  if (canadianDecision === false) {
    return (
      <div className="container mx-auto px-5 py-16">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-red-50 border border-red-200 rounded-lg p-8">
            <div className="mb-4">
              <svg
                className="mx-auto h-12 w-12 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>

            <H2 className="text-red-900 mb-4">
              Access Restricted
            </H2>

            <p className="text-red-800 mb-6 leading-relaxed">
              These materials are not intended for, directed at or accessible by
              Canadian persons, or persons acting for the account or benefit of
              Canadian persons.
            </p>

            <p className="text-red-700 text-sm">
              If you believe this restriction has been applied in error, please
              contact our investor relations team for assistance.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-5 py-16">
        <div className="max-w-2xl mx-auto text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Verifying access permissions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-5 py-16">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-red-600">
            Unable to verify location. Please try again later.
          </p>
        </div>
      </div>
    );
  }

  if (!isFromAU) {
    return <ProspectusRestricted />;
  }

  const sections = data?.sections || [];
  const firstSection = sections[0] ? [sections[0]] : [];
  const disclaimerSection = sections[1] ? [sections[1]] : [];

  return (
    <div>
      {/* Render first section */}
      <RenderSection sections={firstSection} slug={slug} />

      {/* Checkbox and Download button */}
      <ProspectusAgree
        prospectusPdf={prospectusPdf}
        onDownload={() => setHasDownloaded(true)}
        hasDownloaded={hasDownloaded}
      />

      {/* Disclaimer content from sections[1]
      {hasDownloaded && disclaimerSection.length > 0 && (
        <RenderSection sections={disclaimerSection} slug={slug} />
      )} */}

      {/* Second acceptance checkbox for disclaimer */}
      {/* {hasDownloaded && (
        <div className="container mx-auto px-5 pb-[50px]">
          <div className="mb-6 px-5">
            <label className="flex items-start cursor-pointer font-bold">
              <input
                type="checkbox"
                checked={hasAcceptedDisclaimer}
                onChange={(e) => setHasAcceptedDisclaimer(e.target.checked)}
                className="mt-1 mr-3"
              />
              I have reviewed the Prospectus in full
            </label>
          </div>


          {hasAcceptedDisclaimer && (
            <div className="flex justify-center">
              <a
                href="https://apply.automic.com.au/RightResources"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-2 bg-brand-primary text-white rounded hover:bg-brand-primary/90 transition-colors animate-in fade-in duration-300"
              >
                Make an Application
              </a>
            </div>
          )}
        </div>
      )}
       */}
    </div>
  );
};

export default ProspectusPage;
