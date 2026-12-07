import ButtonLink from "@/components/atoms/ButtonLink";
import { sanityFetch } from "@/lib/sanity";

export const metadata = { title: "Page not found" };

// The wording and buttons are in Site Settings → Page not found.
export default async function NotFound() {
  const settings = await sanityFetch({
    query: `*[_type == "settings"][0]{notFoundHeading, notFoundText, notFoundButtons}`,
    tags: ["settings"],
  });
  const heading = settings?.notFoundHeading || "Page not found";
  const text =
    settings?.notFoundText || "Sorry, we can't find that page. It may have moved.";
  const buttons = settings?.notFoundButtons?.length
    ? settings.notFoundButtons
    : [{ _key: "home", text: "Go to the home page", slug: "/" }];

  return (
    // The site header is fixed and transparent over each page's opening
    // photograph. This page has no photograph, so it clears the header's own
    // height instead, or the heading would sit under the navigation.
    <div className="flex min-h-[70vh] items-center px-4 pt-32 pb-16 lg:pt-[245px]">
      <div className="mx-auto w-full max-w-[1200px]">
        <p className="mb-3 font-heading text-[14px] font-semibold tracking-[0.12em] text-brand-accent uppercase">
          Error 404
        </p>
        <h1 className="mb-5 font-heading text-[40px] leading-[1.1] font-semibold text-brand-text md:text-[56px]">
          {heading}
        </h1>
        <p className="mb-8 max-w-[56ch] text-[18px] text-brand-grey">{text}</p>
        <div className="flex flex-wrap gap-3">
          {buttons.map((button, i) => (
            <ButtonLink
              key={button._key || i}
              button={button}
              variant={i === 0 ? "primary" : "outlinePrimary"}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
