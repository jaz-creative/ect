"use client";

import { useEffect, useState } from "react";
import Ledger from "@/components/organisims/Investor/Ledger";
import { LedgerSkeleton } from "./AnnouncementsTable";
import { fetchAnnouncements, getAnnouncementPdfUrl } from "@/lib/marketData";

// Presentations, on the same ledger as announcements and reports.
//
// The thumbnail grid this replaced is gone by request, and it was doing little
// work anyway: the provider's thumbnail URL convention is unknown (see
// getThumbnailUrl in marketData.js, which returns null rather than guess a
// path that would 404), so every tile rendered the same placeholder. A grid of
// identical placeholders is a worse index than a list of dated titles.
const PRESENTATION_PATTERNS = [
  { pattern: /agm|annual.*general.*meeting/i, category: "AGM" },
  { pattern: /quarterly.*investor|investor.*update/i, category: "Quarterly" },
  { pattern: /conference/i, category: "Conference" },
  { pattern: /roadshow/i, category: "Roadshow" },
  { pattern: /equity.*raising|placement/i, category: "Capital Raising" },
  { pattern: /presentation/i, category: "Corporate" },
];

const presentationCategory = (headline = "") =>
  PRESENTATION_PATTERNS.find(({ pattern }) => pattern.test(headline))?.category ||
  "Corporate";

export function PresentationsTable() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncements()
      .then((data) =>
        setItems(
          data
            .filter((item) => /presentation/i.test(item.headline || ""))
            .map((item) => ({
              ...item,
              category: presentationCategory(item.headline),
            })),
        ),
      )
      .catch((err) => console.error("Failed to fetch presentations:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LedgerSkeleton />;

  return (
    <div className="w-full">
      <Ledger
        items={items}
        hrefFor={(item) => getAnnouncementPdfUrl(item.localPath)}
        searchLabel="Search presentations"
        emptyLabel="No presentations match that search."
        showCategories
        showSensitiveFilter={false}
      />
    </div>
  );
}
