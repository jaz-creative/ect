import { NextResponse } from "next/server";
import { getHistory } from "@/lib/weblink";
import { fail, guard } from "../_shared";

export const revalidate = 300;

// The chart's own period names, mapped onto WebLink's. "1d" is the intraday
// series: WebLink has no single-session period, so it comes off the 5-minute
// feed, which spans the last couple of trading days.
const PERIODS = {
  "1d": "5min",
  "1w": "1w",
  "1m": "1m",
  "1q": "1q",
  "1y": "1y",
  "5y": "5y",
  max: "MAX",
};

export async function GET(request) {
  const blocked = guard();
  if (blocked) return blocked;
  const requested = (
    new URL(request.url).searchParams.get("period") || "1y"
  ).toLowerCase();
  const period = PERIODS[requested];
  if (!period) {
    return NextResponse.json(
      { error: `Unknown period "${requested}"` },
      { status: 400 },
    );
  }
  try {
    const data = await getHistory({ period });
    // The 5-minute feed runs across the last few trading days, so "1D" is
    // trimmed to the most recent session — otherwise the label promises one
    // day and the axis quietly shows three.
    const points =
      requested === "1d" && data.points.length
        ? data.points.filter((p) => p.date === data.points.at(-1).date)
        : data.points;
    return NextResponse.json({ ...data, points, period: requested });
  } catch (e) {
    return fail(e, "price history");
  }
}
