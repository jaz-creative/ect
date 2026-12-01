"use client";

import { useEffect, useState } from "react";
import Ledger from "@/components/organisims/Investor/Ledger";
import { fetchAnnouncements, getAnnouncementPdfUrl } from "@/lib/marketData";

// ASX announcements. All the presentation lives in Ledger — this only fetches
// and hands over, so reports and presentations can share the same treatment.
export function AnnouncementsTable() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncements()
      .then(setItems)
      .catch((err) => console.error("Failed to fetch announcements:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LedgerSkeleton />;

  return (
    <div className="w-full">
      <Ledger
        items={items}
        hrefFor={(item) => getAnnouncementPdfUrl(item.localPath)}
        searchLabel="Search announcements"
        emptyLabel="No announcements match that search."
      />
    </div>
  );
}

// Rows rather than a spinner: the shape of what is coming is more use than a
// rotating circle, and it stops the page jumping when the data lands.
export const LedgerSkeleton = ({ rows = 6 }) => (
  <div className="w-full" aria-hidden>
    <div className="border-t border-brand-accent-alt/40 py-6" />
    {Array.from({ length: rows }, (_, i) => (
      <div
        key={i}
        className="flex items-start gap-5 border-t border-brand-accent-alt/40 py-6 pl-5"
      >
        <div className="w-[52px] shrink-0 space-y-2">
          <div className="h-6 w-9 animate-pulse rounded bg-brand-primary-dark/10" />
          <div className="h-3 w-8 animate-pulse rounded bg-brand-primary-dark/10" />
        </div>
        <div className="flex-1 space-y-2.5">
          <div
            className="h-4 animate-pulse rounded bg-brand-primary-dark/10"
            style={{ width: `${55 + ((i * 13) % 35)}%` }}
          />
          <div className="h-3 w-32 animate-pulse rounded bg-brand-primary-dark/10" />
        </div>
      </div>
    ))}
  </div>
);
