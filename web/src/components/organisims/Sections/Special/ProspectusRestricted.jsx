import React from "react";
import { H2 } from "@/components/atoms/Typography";

const ProspectusRestricted = () => {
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
            We're sorry, but this prospectus information is not available to
            visitors from the United States due to legal and regulatory
            requirements.
          </p>

          <p className="text-red-700 text-sm">
            If you believe this restriction has been applied in error, please
            contact our investor relations team for assistance.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProspectusRestricted;
