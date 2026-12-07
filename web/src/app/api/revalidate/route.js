import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { client } from "@/lib/sanity";

export const runtime = "edge";

// Types whose fetches are tagged with the type name itself.
const TYPE_TAGS = ["home", "settings", "navigation", "investorDocument"];

// Tags of the cached documents that reference `id`. Patterns are followed one
// more level, since an asset can sit inside a pattern that sits inside a page.
async function referrerTags(id, depth = 0) {
  const referrers = await client.fetch(
    `*[references($id)]{_id, _type, "slug": slug.current}`,
    { id },
    { cache: "no-store" },
  );
  const tags = [];
  for (const doc of referrers) {
    if (doc._type === "page" && doc.slug) tags.push(`page-${doc.slug}`);
    else if (TYPE_TAGS.includes(doc._type)) tags.push(doc._type);
    else if (doc._type === "freestylePattern" && depth < 1) {
      tags.push(...(await referrerTags(doc._id, depth + 1)));
    }
  }
  return tags;
}

export async function POST(req) {
  try {
    const { isValidSignature, body } = await parseBody(
      req,
      process.env.SANITY_WEBHOOK_SECRET,
    );

    if (!isValidSignature) {
      return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
    }

    if (!body?._type) {
      return NextResponse.json({ message: "Missing _type" }, { status: 400 });
    }

    const tags = new Set();

    if (body._type === "page") {
      // "page" covers the sitemap and the nav menus (they show page titles;
      // nav fetches carry "home" too, since a nav link can target home).
      tags.add("page");
      for (const slug of new Set([body.slug, body.oldSlug])) {
        if (slug) tags.add(`page-${slug}`);
      }
    } else if (TYPE_TAGS.includes(body._type)) {
      tags.add(body._type);
    } else {
      // Patterns and assets have no fetch of their own; they reach the site
      // through `pattern->` / `asset->` inside other documents' queries.
      for (const tag of await referrerTags(body._id)) tags.add(tag);
    }

    for (const tag of tags) revalidateTag(tag, { expire: 0 });
    console.log(`Revalidated ${[...tags].join(", ")} after ${body._type} change`);

    return NextResponse.json({ revalidated: [...tags], now: Date.now() });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Error" }, { status: 500 });
  }
}
