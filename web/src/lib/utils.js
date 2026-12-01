import { clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import React from "react"; // Added missing import for React

// Configure tailwind-merge to understand custom typography classes
const twMerge = extendTailwindMerge({
  classGroups: {
    "font-size": [
      { text: [
        "h1-mobile",
        "h1-desktop",
        "h2-mobile",
        "h2-desktop",
        "h3-mobile",
        "h3-desktop",
        "h4-mobile",
        "h4-desktop",
        "h5-mobile",
        "h5-desktop",
        "h6-mobile",
        "h6-desktop",
        "body-mobile",
        "body-desktop",
        "small-mobile",
        "small-desktop",
        "large-mobile",
        "large-desktop",
        "button-mobile",
        "button-desktop",
        "caption-mobile",
        "caption-desktop",
        "nav-mobile",
        "nav-desktop",
        "nav-medium",
        "input-mobile",
        "input-desktop",
        "label-mobile",
        "label-desktop",
      ]},
    ],
  },
});

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const formatHeaderWithSuperscripts = (text) => {
  // If text is not a string (e.g., React element), return as is
  if (typeof text !== "string") return text;

  // Use regex to find all instances of <number> or <number,number,number>
  return text.split(/(<\d+(?:,\d+)*>)/).map((part, index) => {
    // Check if this part matches our pattern
    const match = part.match(/^<(\d+(?:,\d+)*)>$/);

    if (match) {
      // Return the matched numbers as superscript
      return <sup key={index}>{match[1]}</sup>;
    }

    // Return other text as is
    return part;
  });
};

/**
 * Transforms text with HTML sup tags (<sup>value</sup>) into proper React JSX
 * @param {string} text - The text that may contain HTML sup tags
 * @returns {Array} An array of React elements and strings that can be rendered
 */
export const formatHtmlSuperscripts = (text) => {
  if (!text || typeof text !== "string") return text;

  // Split the text by the HTML sup tag pattern
  const parts = text.split(/(<sup>.*?<\/sup>)/g);

  return parts.map((part, index) => {
    // Check if this part matches the sup tag pattern
    const supMatch = part.match(/<sup>(.*?)<\/sup>/);

    if (supMatch) {
      // Return the content within the sup tags wrapped in a real React sup element
      return <sup key={index}>{supMatch[1]}</sup>;
    }

    // Return regular text as is
    return part;
  });
};

export const formatHtmlSubscripts = (text) => {
  if (!text || typeof text !== "string") return text;

  // Split the text by the HTML sub tag pattern
  const parts = text.split(/(<sub>.*?<\/sub>)/g);

  return parts.map((part, index) => {
    // Check if this part matches the sub tag pattern
    const subMatch = part.match(/<sub>(.*?)<\/sub>/);

    if (subMatch) {
      // Return the content within the sub tags wrapped in a real React sub element
      return <sub key={index}>{subMatch[1]}</sub>;
    }

    // Return regular text as is
    return part;
  });
};

/**
 * Transforms text with HTML tags into proper React JSX
 * @param {string} text - The text that may contain HTML tags
 * @returns {Array} An array of React elements and strings that can be rendered
 */
export const formatHtmlScripts = (text) => {
  if (!text || typeof text !== "string") return text;

  // Function to convert HTML tag to React element
  const convertHtmlToReact = (tagName, content, key) => {
    // Handle specific tags that need special treatment
    switch (tagName.toLowerCase()) {
      case "sup":
        return <sup key={key}>{content}</sup>;
      case "sub":
        return <sub key={key}>{content}</sub>;
      case "span":
        return <span key={key}>{content}</span>;
      case "strong":
        return <strong key={key}>{content}</strong>;
      case "em":
        return <em key={key}>{content}</em>;
      case "b":
        return <b key={key}>{content}</b>;
      case "i":
        return <i key={key}>{content}</i>;
      case "u":
        return <u key={key}>{content}</u>;
      case "mark":
        return <mark key={key}>{content}</mark>;
      case "small":
        return <small key={key}>{content}</small>;
      case "del":
        return <del key={key}>{content}</del>;
      case "ins":
        return <ins key={key}>{content}</ins>;
      default:
        // For any other tag, create a generic element
        return React.createElement(tagName, { key }, content);
    }
  };

  // Split by HTML tags (both opening and closing)
  const parts = text.split(/(<\/?[^>]+>)/g);

  const result = [];
  let currentIndex = 0;

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];

    // Skip empty parts
    if (!part.trim()) continue;

    // Check if this is an opening tag
    const openingTagMatch = part.match(/^<([a-zA-Z][a-zA-Z0-9]*)[^>]*>$/);
    if (openingTagMatch) {
      const tagName = openingTagMatch[1];

      // Find the corresponding closing tag
      let content = "";
      let j = i + 1;
      let depth = 1;

      while (j < parts.length) {
        const nextPart = parts[j];

        // Check for nested opening tags
        const nestedOpeningMatch = nextPart.match(
          /^<([a-zA-Z][a-zA-Z0-9]*)[^>]*>$/,
        );
        if (nestedOpeningMatch && nestedOpeningMatch[1] === tagName) {
          depth++;
        }

        // Check for closing tag
        const closingMatch = nextPart.match(/^<\/([a-zA-Z][a-zA-Z0-9]*)>$/);
        if (closingMatch && closingMatch[1] === tagName) {
          depth--;
          if (depth === 0) {
            // We found the matching closing tag
            break;
          }
        }

        // Add to content if not a tag
        if (!nextPart.match(/^<\/?[^>]+>$/)) {
          content += nextPart;
        }

        j++;
      }

      if (depth === 0) {
        // Process the content recursively to handle nested tags
        const processedContent = formatHtmlScripts(content);
        result.push(
          convertHtmlToReact(tagName, processedContent, currentIndex++),
        );
        i = j; // Skip to after the closing tag
      } else {
        // No matching closing tag found, treat as plain text
        result.push(part);
      }
    } else if (!part.match(/^<\/[^>]+>$/)) {
      // This is not a closing tag, so it's regular text
      result.push(part);
    }
  }

  return result;
};

/**
 * Transforms text with HTML span tags into proper React JSX
 * @param {string} text - The text that may contain HTML span tags
 * @returns {Array} An array of React elements and strings that can be rendered
 */
export const formatHtmlWithSpans = (text) => {
  if (!text || typeof text !== "string") return text;

  // Split the text by the HTML span tag pattern
  const parts = text.split(/(<span>.*?<\/span>)/g);

  return parts.map((part, index) => {
    // Check if this part matches the span tag pattern
    const spanMatch = part.match(/<span>(.*?)<\/span>/);

    if (spanMatch) {
      // Return the content within the span tags wrapped in a real React span element
      return <span key={index}>{spanMatch[1]}</span>;
    }

    // Return regular text as is
    return part;
  });
};

export const formatDate = (dateString) => {
  const date = new Date(dateString);
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

/**
 * Transforms text with custom tags like [sup]value[/sup] into proper React JSX
 * @param {string} text - The text that may contain custom tags
 * @returns {Array} An array of React elements and strings that can be rendered
 */
export const formatText = (text) => {
  if (!text) return "";

  // Split the text by the custom sup tag pattern
  const parts = text.split(/(\[sup\].*?\[\/sup\])/g);

  return parts.map((part, index) => {
    // Check if this part matches the sup tag pattern
    const supMatch = part.match(/\[sup\](.*?)\[\/sup\]/);

    if (supMatch) {
      // Return the content within the sup tags wrapped in a real sup element
      return <sup key={index}>{supMatch[1]}</sup>;
    }

    // Return regular text as is
    return part;
  });
};

/**
 * Highlights all occurrences of a keyword in a string by wrapping them in a span with the given className.
 * @param {string} text - The text to search within.
 * @param {string} keyword - The substring to highlight (case-insensitive).
 * @param {string} className - The className to apply to the span.
 * @returns {Array} An array of strings and React elements.
 */
export function highlight(text, keyword, className) {
  if (!text || !keyword) return text;
  const regex = new RegExp(`(${keyword})`, "gi");
  return text.split(regex).map((part, idx) =>
    regex.test(part) ? (
      <span key={idx} className={className}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}
