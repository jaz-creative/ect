"use client";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

import { PortableText } from "@portabletext/react";
import Link from "next/link";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CalloutBox,
  ContentDivider,
  DataFigure,
  DocumentDownload,
  FootnoteList,
  KeyFigures,
  MineralTableBlock,
  buildFootnoteIndex,
  collectFootnotes,
} from "./dataBlocks";
import SanityImage from "../Images/SanityImage";
import { H1, H2, H3, H4, P } from "../Typography";
import { Button } from "@/components/ui/button";

import ReactPlayer from "react-player";
import { cn, formatHeaderWithSuperscripts } from "@/lib/utils";

/**
 * Parses a string and converts specific HTML tags (strong, sub, sup, em, br) to React elements.
 * This is safer than dangerouslySetInnerHTML as it only allows whitelisted tags.
 * Supports nested tags like <strong><sup>2</sup></strong>
 * @param {string} text - The text to parse
 * @returns {React.ReactNode} - Parsed content with React elements
 */
const parseHtmlTags = (text, keyPrefix = "") => {
  if (typeof text !== "string") return text;

  const allowedTags = ["strong", "sub", "sup", "em", "b", "i", "br"];
  const parts = [];
  let remaining = text;
  let keyIndex = 0;

  while (remaining.length > 0) {
    // Find the next opening tag
    const openTagMatch = remaining.match(
      new RegExp(`<(${allowedTags.join("|")})(\\s[^>]*)?>`, "i"),
    );

    // Check for self-closing br tag
    const brMatch = remaining.match(/<br\s*\/?>/i);

    // Find which comes first
    let nextMatch = null;
    let isBrTag = false;

    if (openTagMatch && brMatch) {
      if (brMatch.index < openTagMatch.index) {
        nextMatch = brMatch;
        isBrTag = true;
      } else {
        nextMatch = openTagMatch;
      }
    } else if (brMatch) {
      nextMatch = brMatch;
      isBrTag = true;
    } else if (openTagMatch) {
      nextMatch = openTagMatch;
    }

    if (!nextMatch) {
      // No more tags, add remaining text
      if (remaining) parts.push(remaining);
      break;
    }

    // Add text before the tag
    if (nextMatch.index > 0) {
      parts.push(remaining.slice(0, nextMatch.index));
    }

    if (isBrTag) {
      // Handle self-closing br tag
      const key = `${keyPrefix}html-${keyIndex++}`;
      parts.push(<br key={key} />);
      remaining = remaining.slice(nextMatch.index + nextMatch[0].length);
      continue;
    }

    // Handle paired tags
    const tagName = nextMatch[1].toLowerCase();
    const afterOpenTag = remaining.slice(nextMatch.index + nextMatch[0].length);

    // Find matching closing tag (accounting for nesting)
    const closeTag = `</${tagName}>`;
    let depth = 1;
    let searchIndex = 0;
    let closeIndex = -1;

    while (depth > 0 && searchIndex < afterOpenTag.length) {
      const nextOpen = afterOpenTag.indexOf(`<${tagName}`, searchIndex);
      const nextClose = afterOpenTag.indexOf(closeTag, searchIndex);

      if (nextClose === -1) {
        // No closing tag found, treat as plain text
        break;
      }

      if (nextOpen !== -1 && nextOpen < nextClose) {
        // Found another opening tag before closing tag
        depth++;
        searchIndex = nextOpen + 1;
      } else {
        // Found closing tag
        depth--;
        if (depth === 0) {
          closeIndex = nextClose;
        }
        searchIndex = nextClose + 1;
      }
    }

    if (closeIndex === -1) {
      // No valid closing tag, add as plain text and continue
      parts.push(nextMatch[0]);
      remaining = afterOpenTag;
      continue;
    }

    // Extract content between tags
    const content = afterOpenTag.slice(0, closeIndex);
    const key = `${keyPrefix}html-${keyIndex++}`;

    // Recursively parse content for nested tags
    const parsedContent = parseHtmlTags(content, `${key}-`);

    // Create React element
    switch (tagName) {
      case "strong":
      case "b":
        parts.push(<strong key={key}>{parsedContent}</strong>);
        break;
      case "em":
      case "i":
        parts.push(<em key={key}>{parsedContent}</em>);
        break;
      case "sub":
        parts.push(<sub key={key}>{parsedContent}</sub>);
        break;
      case "sup":
        parts.push(<sup key={key}>{parsedContent}</sup>);
        break;
      default:
        parts.push(parsedContent);
    }

    remaining = afterOpenTag.slice(closeIndex + closeTag.length);
  }

  if (parts.length === 0) return text;
  if (parts.length === 1) return parts[0];
  return parts;
};

// Label/value specification list — Figma frame 81:26, the Lance "Life of Mine
// Plan" band. Label left, figure hard right, a 1px New Teal hairline under
// every row but the last (the Figma draws 9 rules for 10 rows).
//
// A <dl> rather than a <table>: there is no header row and no second axis, so
// a table would announce column semantics to a screen reader that don't exist.
// It also lets each row wrap to two lines on a phone without a header to
// track, which is where the real table renderer falls apart.
const SpecTable = ({ value }) => {
  const rows = value?.rows || [];
  if (!rows.length) return null;
  return (
    <div className="mt-6">
      <dl>
        {rows.map((row, i) => (
          <div
            key={row._key || i}
            className="flex items-baseline justify-between gap-8 border-b border-brand-accent-alt py-[9.5px] last:border-0"
          >
            <dt className="font-body text-[16px] leading-[21px] lg:text-[18px]">
              {row.label}
            </dt>
            <dd className="font-body shrink-0 text-right text-[16px] leading-[21px] lg:text-[18px]">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      {value?.note && (
        <p className="mt-4 font-body text-[14px] leading-[20px] opacity-80">
          {value.note}
        </p>
      )}
    </div>
  );
};

const TableBlockRenderer = ({ value }) => {
  const tableRef = useRef(null);
  const [skipLastRowStyling, setSkipLastRowStyling] = useState(false);

  useEffect(() => {
    if (tableRef.current) {
      const hasNoLastRowClass = tableRef.current.closest(
        ".no-last-row-styling",
      );
      setSkipLastRowStyling(!!hasNoLastRowClass);
    }
  }, []);

  const { table } = value;
  const bodyRows = table.rows.slice(1);
  const lastRowIndex = bodyRows.length - 1;

  return (
    <div
      ref={tableRef}
      className="w-full overflow-auto text-brand-primary-dark font-normal mt-12"
    >
      <Table>
        <TableHeader className="bg-brand-primary text-white">
          <TableRow>
            {table.rows[0].cells.map((item, index) => (
              <TableHead className="p-5" key={index}>
                {formatHeaderWithSuperscripts(item)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody className="p-4">
          {bodyRows.map((row, rowIndex) => {
            const isLastRow = rowIndex === lastRowIndex;
            const applyLastRowStyle = isLastRow && !skipLastRowStyling;
            return (
              <TableRow
                key={rowIndex}
                style={
                  applyLastRowStyle ? { backgroundColor: "#dbedf5" } : undefined
                }
              >
                {row.cells.map((item, cellIndex) => (
                  <TableCell
                    key={cellIndex}
                    className={cn("p-5", applyLastRowStyle && "font-bold")}
                  >
                    {parseHtmlTags(item)}
                  </TableCell>
                ))}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};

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
        <div className={"[&:not(:first-child)]:mt-4 text-brand-primary-dark"}>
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
        <div className="[&:not(:first-child)]:mt-10">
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
      <p className="mt-6 font-heading text-[clamp(24px,2.4vw,30px)] font-semibold leading-[1.15] tracking-[-0.015em] [font-stretch:112%]">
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
    tableBlock: ({ value }) => {
      return <TableBlockRenderer value={value} />;
    },
    // JORC resource / reserve tables — merged header cells, units rows and
    // per-cell alignment, with footnotes beneath.
    mineralTable: ({ value }) => <MineralTableBlock value={value} />,
    specTable: ({ value }) => <SpecTable value={value} />,
    dataFigure: ({ value }) => <DataFigure value={value} />,
    keyFigures: ({ value }) => <KeyFigures value={value} />,
    calloutBox: ({ value }) => (
      // The callout's own body is plain portable text, so it renders through a
      // nested PortableText with the same component map (minus footnotes,
      // which belong to the parent field's numbering).
      <CalloutBox
        value={value}
        renderBody={(body) => (
          <PortableText value={body} components={buildComponents(new Map())} />
        )}
      />
    ),
    documentDownload: ({ value }) => <DocumentDownload value={value} />,
    contentDivider: ({ value }) => <ContentDivider value={value} />,
    image: ({ value }) => {
      return (
        <div className="my-8">
          <div
            className={`relative`}
            style={{
              height: value.dimensions.height,
            }}
          >
            <SanityImage
              image={value}
              options={{ layout: "fill" }}
              style={{ className: "object-cover" }}
            />
          </div>
          <p className="block text-center" as="caption">
            {value.caption}
          </p>
        </div>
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
    youTube: ({ value, children }) => {
      const { url } = value;
      return (
        <ReactPlayer
          url={url}
          width={"100%"}
          height="400px"
          className="react-player"
        />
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
    <div ref={ref}>
      <PortableText value={value} components={components} />
      <FootnoteList footnotes={footnotes} />
    </div>
  );
};

export default PortableContent;
