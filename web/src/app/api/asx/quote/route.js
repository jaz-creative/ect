import { NextResponse } from "next/server";
import { getQuote } from "@/lib/weblink";
import { getMarketSession, quoteTtlSeconds } from "@/lib/marketHours";
import { fail, guard } from "../_shared";

// Cached per request rather than by a fixed `export const revalidate`, because
// the useful refresh rate is the exchange's, not a constant: a minute while
// the ASX is trading, and a quarter of an hour once it has closed, when the
// number cannot change until 10am Sydney the next weekday.
export const dynamic = "force-dynamic";

export async function GET() {
  const blocked = guard();
  if (blocked) return blocked;
  try {
    const quote = await getQuote();
    const ttl = quoteTtlSeconds();
    return NextResponse.json(
      { ...quote, session: getMarketSession().state },
      {
        headers: {
          "Cache-Control": `public, max-age=0, s-maxage=${ttl}, stale-while-revalidate=${ttl * 2}`,
        },
      },
    );
  } catch (e) {
    return fail(e, "quote");
  }
}
