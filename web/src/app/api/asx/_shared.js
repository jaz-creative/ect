import { NextResponse } from "next/server";
import { isConfigured } from "@/lib/weblink";

// One shape for every ASX route, so the client adapter can treat "not
// configured" and "provider is down" as the same recoverable case: it falls
// back to fixtures in development and to empty in production, and never shows
// a half-populated dashboard.
export const guard = () =>
  isConfigured()
    ? null
    : NextResponse.json({ error: "WEBLINK_BASE_URL is not configured" }, { status: 503 });

export const fail = (error, what) => {
  console.error(`[weblink] ${what}:`, error?.message);
  return NextResponse.json({ error: `Failed to fetch ${what}` }, { status: 502 });
};
