import React from "react";
import RenderSection from "../organisims/Sections/RenderSection";
import ProspectusPage from "./ProspectusPage";
import { getProspectusPdf } from "@/lib/sanity";
import { AnnouncementsTable } from "@/components/atoms/Tables/AnnouncementsTable";
import { ReportsTable } from "@/components/atoms/Tables/ReportsTable";
import { PresentationsTable } from "@/components/atoms/Tables/PresentationsTable";
import { InvestorDashboard } from "@/components/atoms/Tables/InvestorDashboard";

// Investor pages that render a data-driven table above their page sections.
// Keys must match the page slugs in Sanity (see the sitemap) — the previous
// "asx-announcements" key never matched the actual /investors/announcements
// slug, so that table never rendered.
const INVESTOR_WIDGETS_CONFIG = {
  "investors/announcements": [{ customComponent: AnnouncementsTable }],
  "investors/reports": [{ customComponent: ReportsTable }],
  "investors/presentations": [{ customComponent: PresentationsTable }],
  "investors/investor-dashboard": [{ customComponent: InvestorDashboard }],
};

const InnerPage = async ({ data, slug, slugPath }) => {
  // Check if this is an investor page and get widget config
  const widgetsConfig = INVESTOR_WIDGETS_CONFIG[slugPath];

  return (
    <div className="min-h-[50vh]">
      {/* Data-driven investor table for this page, above its sections. The
          badge renders only while sample data is standing in for WebLink. */}
      {widgetsConfig && (
        <>
          {widgetsConfig.map((config, idx) => (
            // `container` is Tailwind's own breakpoint-stepped max-width
            // (1536px at 2xl) with no horizontal padding — so these ran wider
            // than every other band and sat flush to the viewport edge. Same
            // px-6 outside / max-w-site inside pairing as the rest of the site.
            <div key={idx} className="px-6 py-12 lg:py-16">
              <div className="mx-auto max-w-site">
                <config.customComponent />
              </div>
            </div>
          ))}
        </>
      )}
      <RenderSection sections={data?.sections} slug={slug} />
    </div>
  );
};

export default InnerPage;
