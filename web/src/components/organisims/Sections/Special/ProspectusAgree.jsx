"use client";
import React, { useState } from "react";

const ProspectusAgree = ({ prospectusPdf, onDownload, hasDownloaded }) => {
  const [acceptTerms, setAcceptTerms] = useState(false);

  const handleCheckboxChange = (e) => {
    setAcceptTerms(e.target.checked);
  };

  const handleDownloadClick = () => {
    if (onDownload) {
      onDownload();
    }
  };
  return (
    <div className="container mx-auto px-5 pb-[50px]">
      <div className="mb-6 px-5">
        <label className="flex items-start cursor-pointer font-bold">
          <input
            type="checkbox"
            checked={acceptTerms}
            onChange={handleCheckboxChange}
            className="mt-1 mr-3"
          />
          I Accept
        </label>
      </div>

      <div className="flex flex-wrap gap-4 px-5">
        {acceptTerms ? (
          <a
            href={prospectusPdf?.url}
            target="_blank"
            onClick={handleDownloadClick}
            className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
          >
            Download Prospectus
          </a>
        ) : (
          <button
            disabled
            className="px-6 py-2 bg-gray-400 text-white rounded cursor-not-allowed"
          >
            Download Prospectus
          </button>
        )}

        <button
          className={`px-6 py-2 rounded ${
            acceptTerms
              ? "bg-green-100 text-green-800 border border-green-600"
              : "bg-red-100 text-red-800 border border-red-600"
          }`}
        >
          {acceptTerms ? "I Accept" : "I Do Not Accept"}
        </button>
      </div>
    </div>
  );
};

export default ProspectusAgree;
