import { NextResponse } from "next/server";
import { getUraniumSpot } from "@/lib/weblink";
import { fail, guard } from "../_shared";

// The uranium spot price is not an ASX figure, but it comes from the same
// WebLink account and the browser cannot call WebLink directly (no CORS
// headers for arbitrary origins), so it is proxied here alongside the ASX
// routes rather than fetched from the client.
//
// UxC publishes a weekly settlement, so a short revalidate would just re-fetch
// an unchanged number all day.
export const revalidate = 3600;

export async function GET() {
  const blocked = guard();
  if (blocked) return blocked;
  try {
    return NextResponse.json(await getUraniumSpot());
  } catch (e) {
    return fail(e, "uranium spot price");
  }
}
