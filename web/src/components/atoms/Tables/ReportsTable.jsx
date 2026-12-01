"use client";

import { useEffect, useState } from "react";
import Ledger from "@/components/organisims/Investor/Ledger";
import { LedgerSkeleton } from "./AnnouncementsTable";
import { fetchAnnouncements, getAnnouncementPdfUrl } from "@/lib/marketData";

// Reports are a filtered view of the announcements feed — the provider has no
// separate reports endpoint, so the type is derived from the headline. Keeping
// that classification here rather than in Ledger means the ledger stays a
// presentation component with no opinion about what it is listing.
const REPORT_PATTERNS = [
  { pattern: /annual.*report/i, type: "Annual Report" },
  { pattern: /quarterly.*report|quarterly.*activities/i, type: "Quarterly Report" },
  { pattern: /half.*year|half-year/i, type: "Half Year Report" },
  { pattern: /governance|appendix.*4g/i, type: "Governance" },
  { pattern: /financial.*report|financial.*statements/i, type: "Financial Report" },
];

const reportType = (headline = "") =>
  REPORT_PATTERNS.find(({ pattern }) => pattern.test(headline))?.type || null;

export function ReportsTable() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncements()
      .then((data) =>
        setItems(
          data
            .map((item) => ({ ...item, category: reportType(item.headline) }))
            .filter((item) => item.category),
        ),
      )
      .catch((err) => console.error("Failed to fetch reports:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LedgerSkeleton />;

  return (
    <div className="w-full">
      <Ledger
        items={items}
        hrefFor={(item) => getAnnouncementPdfUrl(item.localPath)}
        searchLabel="Search reports"
        emptyLabel="No reports match that search."
        showCategories
        // Price sensitivity is an announcement concept. A quarterly report is
        // not filtered on it, so the toggle would be dead weight here.
        showSensitiveFilter={false}
      />
    </div>
  );
}
