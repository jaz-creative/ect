import { NextResponse } from "next/server";
import { getHeadlines } from "@/lib/weblink";
import { fail, guard } from "../_shared";

export const revalidate = 300;

export async function GET(request) {
  const blocked = guard();
  if (blocked) return blocked;
  const p = new URL(request.url).searchParams;
  try {
    return NextResponse.json(
      await getHeadlines({
        category: Number(p.get("category") ?? 0),
        year: p.get("year") || undefined,
        // The whole archive by default — ~1,800 lodgements back to 2004, which
        // is what the live site exposes. `?page=` opts into a single page for
        // anything that only wants the latest few.
        all: !p.get("page"),
        page: Number(p.get("page") ?? 1),
        perPage: Number(p.get("perPage") ?? 200),
      }),
    );
  } catch (e) {
    return fail(e, "announcements");
  }
}
