"use client";

import Script from "next/script";
import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export default function IframeEmbed({ section }) {
  const containerRef = useRef(null);
  const iframeHtml = section?.iframeHtml || "";

  // Track script loading state
  const [scriptLoaded, setScriptLoaded] = useState(false);
  // Track iframe visibility
  const [snippetVisible, setSnippetVisible] = useState(false);

  // Function to handle iframe initialization
  const initializeWeblink = () => {
    if (!containerRef.current) return;

    // Get the iframe
    const iframe = containerRef.current.querySelector("iframe");
    if (!iframe) return;

    // Force reload the iframe by recreating it
    const parentElement = iframe.parentElement;
    const iframeSrc = iframe.getAttribute("src");
    const iframeWidth = iframe.getAttribute("width");
    const iframeHeight = iframe.getAttribute("height");
    const iframeFrameBorder = iframe.getAttribute("frameborder");
    const iframeScrolling = iframe.getAttribute("scrolling");
    const iframeAllowTransparency = iframe.getAttribute("allowtransparency");

    // Create a new iframe with the same attributes
    const newIframe = document.createElement("iframe");
    newIframe.setAttribute("src", iframeSrc);
    newIframe.setAttribute("width", iframeWidth || "100%");
    newIframe.setAttribute("height", iframeHeight || "1200");
    newIframe.setAttribute("frameborder", iframeFrameBorder || "0");
    newIframe.setAttribute("scrolling", iframeScrolling || "no");
    newIframe.setAttribute(
      "allowtransparency",
      iframeAllowTransparency || "true",
    );

    // Replace the old iframe with the new one
    if (parentElement) {
      parentElement.removeChild(iframe);
      parentElement.appendChild(newIframe);
    }

    // Add message event listener to handle iframe resize messages
    const handleMessage = (event) => {
      if (
        event.data &&
        typeof event.data === "string" &&
        event.data.indexOf("h:") > -1
      ) {
        const heightMatch = event.data.match(/h:(\d+)/);
        if (heightMatch && heightMatch[1]) {
          const newHeight = parseInt(heightMatch[1]);
          if (!isNaN(newHeight) && newHeight > 0) {
            newIframe.style.height = `${newHeight}px`;
          }
        }
      }
    };

    window.addEventListener("message", handleMessage);

    // Return cleanup function
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  };

  // Check if script is already loaded in window
  useEffect(() => {
    if (window.weblinkFrame) {
      setScriptLoaded(true);
    }
  }, []);

  // Make iframe visible once script is loaded
  useEffect(() => {
    if (scriptLoaded && iframeHtml) {
      setSnippetVisible(true);
    }
  }, [scriptLoaded, iframeHtml]);

  // Initialize iframe after it's visible in the DOM
  useEffect(() => {
    if (snippetVisible) {
      // Small delay to ensure DOM is fully rendered
      const timer = setTimeout(() => {
        const cleanup = initializeWeblink();
        return () => {
          if (cleanup) cleanup();
        };
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [snippetVisible]);

  // Handle router navigation - reinitialize iframe when component is remounted
  useEffect(() => {
    return () => {
      // Cleanup when component unmounts
      if (window.weblinkFrame && window.weblinkFrame.resize) {
        window.weblinkFrame.resize = null;
      }
    };
  }, []);

  // If no iframe HTML provided, don't render anything
  if (!iframeHtml) return null;

  return (
    <>
      {/* Load the Weblink script with afterInteractive strategy */}
      <Script
        src="https://wcsecure.weblink.com.au/styles/chartstyles/responsive/WL_TabFrameFunctions.js"
        strategy="afterInteractive"
        onLoad={() => {
          setScriptLoaded(true);
        }}
      />

      {/* Show loading skeleton while iframe is loading */}
      {!snippetVisible && <LoadingSkeleton />}

      {/* Render the iframe HTML once script is loaded */}
      <div className="w-full max-w-site mx-auto">
        {snippetVisible && (
          <div
            ref={containerRef}
            className="iframe-embed-container w-full"
            dangerouslySetInnerHTML={{ __html: iframeHtml }}
          />
        )}
      </div>
    </>
  );
}

function LoadingSkeleton() {
  return (
    <div className="w-full max-w-site mx-auto p-4">
      <div className="w-full">
        {[...Array(10)].map((_, index) => (
          <div
            key={index}
            className={cn(
              "flex w-full p-4",
              index % 2 === 0 ? "bg-gray-50" : "bg-white",
            )}
          >
            {/* Date */}
            <div className="w-1/6">
              <div className="h-5 w-24 bg-gray-200 rounded animate-pulse" />
            </div>
            {/* Title */}
            <div className="w-3/6">
              <div className="h-5 w-3/4 bg-gray-200 rounded animate-pulse" />
            </div>
            {/* Price Sensitive */}
            <div className="w-1/6 flex justify-center">
              <div className="h-5 w-10 bg-gray-200 rounded animate-pulse" />
            </div>
            {/* Download */}
            <div className="w-1/6 flex justify-end">
              <div className="h-6 w-6 bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
