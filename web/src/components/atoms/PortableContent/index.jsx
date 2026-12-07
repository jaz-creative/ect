"use client";

import { PortableText } from "@portabletext/react";
import Link from "next/link";
import React, { useEffect, useMemo, useRef } from "react";
import {
  FootnoteList,
  buildFootnoteIndex,
  collectFootnotes,
} from "./footnotes";
import SanityImage from "../Images/SanityImage";
import { H1, H2, H3, H4, P } from "../Typography";
import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";

// `components` is built per render rather than defined once at module scope,
// because footnote markers need the document-wide numbering map derived from
// this field's own value (see buildFootnoteIndex).
const buildComponents = (footnoteIndex) => ({
  marks: {
    highlight: ({ children }) => {
      return <span className="text-brand-primary">{children}</span>;
    },

    desktop: ({ children }) => {
      return <span className="hidden lg:block">{children}</span>;
    },
    color: ({ children, value }) => {
      return (
        <span className="portable-color" style={{ color: value.hex }}>
          {children}
        </span>
      );
    },
    link: ({ children, value }) => {
      return (
        <a
          href={value.href}
          // Template strings here rendered target="undefined" on every
          // ordinary link, which opens a new window named "undefined".
          target={value.blank ? "_blank" : undefined}
          rel={value.blank ? "noopener noreferrer" : undefined}
          className="break-words text-brand-primary underline decoration-1 underline-offset-[3px] transition-colors hover:text-brand-text"
        >
          {children}
        </a>
      );
    },
    internalLink: ({ children, value }) => {
      return (
        <Link
          className="text-brand-primary underline decoration-1 underline-offset-[3px] transition-colors hover:text-brand-text"
          href={`${value.current}`}
        >
          {children}
        </Link>
      );
    },
    textAlign: ({ children, value }) => {
      const alignClass =
        {
          left: "text-left",
          center: "text-center",
          right: "text-right",
        }[value?.align] || "text-left";
      return <span className={`block ${alignClass}`}>{children}</span>;
    },
    // Explicit sizing/offset rather than the browser default, so chemical
    // formulae (U₃O₈) and units (m³) keep a consistent baseline and don't
    // stretch the line height of the paragraph they sit in.
    sup: ({ children }) => {
      return (
        <sup className="align-super text-[0.7em] leading-none">{children}</sup>
      );
    },
    sub: ({ children }) => {
      return <sub className="align-sub text-[0.7em] leading-none">{children}</sub>;
    },
    nowrap: ({ children }) => {
      return <span className="whitespace-nowrap">{children}</span>;
    },
    // Numbered reference that links down to the footnote list at the end.
    footnote: ({ children, value }) => {
      const number = footnoteIndex.get(value?._key);
      if (!number) return <>{children}</>;
      return (
        <>
          {children}
          <a
            href={`#footnote-${number}`}
            id={`footnote-ref-${number}`}
            aria-label={`Footnote ${number}`}
            className="align-super text-[0.7em] font-semibold leading-none text-brand-primary no-underline hover:underline"
          >
            {number}
          </a>
        </>
      );
    },
    abbr: ({ children, value }) => {
      return (
        <abbr
          title={value?.title}
          className="cursor-help decoration-dotted underline-offset-2 [text-decoration-line:underline]"
        >
          {children}
        </abbr>
      );
    },
  },
  list: {
    // Ex. 1: customizing common list types
    bullet: ({ children }) => (
      <div>
        <ul className="ml-6 list-disc [&>li]:mt-2 font-normal text-brand-primary-dark">
          {children}
        </ul>
      </div>
    ),
    number: ({ children }) => (
      <div>
        <ol className=" list-outside list-decimal pl-4 [&>li]:mt-2 [&>li]:pl-2 font-normal text-brand-primary-dark">
          {children}
        </ol>
      </div>
    ),

    // Ex. 2: rendering custom lists
    checkmarks: ({ children }) => (
      <ol className="text-brand-primary-dark">{children}</ol>
    ),
  },
  block: {
    normal: ({ children }) => {
      return (
        <div className={"[&:not(:first-child)]:mt-4 [.portable-h2-wrap+&]:mt-3 text-brand-primary-dark"}>
          <P className={"portable-p "}>{children}</P>
        </div>
      );
    },
    h1: ({ children }) => {
      return (
        <div className="[&:not(:first-child)]:mt-10">
          <H1 className="portable-h1">{children}</H1>
        </div>
      );
    },
    h2: ({ children }) => {
      return (
        // .prose h2: 48px above, 12px to the paragraph under it.
        <div className="portable-h2-wrap [&:not(:first-child)]:mt-12">
          <H2 className="portable-h2">{children}</H2>
        </div>
      );
    },
    h3: ({ children }) => {
      return (
        <div className="[&:not(:first-child)]:mt-8">
          <H3 className="portable-h3">{children}</H3>
        </div>
      );
    },
    // A closing line in the heading face (.compare .verdict).
    statement: ({ children }) => (
      <p className="mt-6 mb-0 font-heading text-[clamp(24px,2.4vw,30px)] font-semibold leading-[1.6] [font-stretch:112%]">
        {children}
      </p>
    ),
    h4: ({ children }) => {
      return (
        <div className="[&:not(:first-child)]:mt-6">
          <H4 className="portable-h4">{children}</H4>
        </div>
      );
    },
    button: ({ children }) => {
      return (
        <Button variant="outline-orange" withIcon={true}>
          {children}
        </Button>
      );
    },
  },
  types: {
    image: ({ value }) => {
      // "Dimensions" is optional in the Studio: with a height the image fills
      // a box of that height, without one it shows at its natural ratio.
      const height = value?.dimensions?.height;
      return (
        <figure className="my-8">
          {height ? (
            <div className="relative" style={{ height }}>
              <SanityImage
                image={value}
                fill
                sizes="(min-width: 1024px) 800px, 100vw"
                className="object-cover"
              />
            </div>
          ) : (
            <SanityImage
              image={value}
              sizes="(min-width: 1024px) 800px, 100vw"
              className="h-auto w-full"
            />
          )}
          {value?.caption && (
            <figcaption className="mt-2 block text-center">{value.caption}</figcaption>
          )}
        </figure>
      );
    },

    inlineImage: ({ value, children }) => {
      return (
        <div>
          <div className="">
            <div className="lg:float-right mt-10">
              <SanityImage
                image={value?.blockImage?.inlineImage}
                style={{ width: 350, height: 450 }}
              />
              <p className="text-center">{value?.blockImage?.caption}</p>
            </div>
            <div>
              <PortableContent value={value?.content} />
            </div>
          </div>
        </div>
      );
    },
  },
});

const PortableContent = ({ value }) => {
  const ref = useRef();

  useEffect(() => {
    if (ref.current) {
      ref.current
        .querySelectorAll("li > .portable-color:only-child")
        .forEach((span) => {
          const color = span.style.color;
          if (color) {
            span.parentElement.style.color = color;
          }
        });
    }
  }, [value]);

  // Numbered in document order once per value, then reused by every marker.
  const footnoteIndex = useMemo(() => buildFootnoteIndex(value), [value]);
  const footnotes = useMemo(() => collectFootnotes(value), [value]);
  const components = useMemo(
    () => buildComponents(footnoteIndex),
    [footnoteIndex],
  );

  return (
    <div ref={ref} className="portable-content">
      <PortableText value={value} components={components} />
      <FootnoteList footnotes={footnotes} />
    </div>
  );
};

export default PortableContent;
