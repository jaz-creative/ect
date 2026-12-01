"use client";
import { useState, useEffect, useCallback, useRef } from "react";

/**
 * Custom hook for managing projects page navigation
 * Handles section tracking, scroll-to-section, carousel sync, and visibility
 */
export function useProjectsNavigation(sections = [], isMobile = false) {
  const [activeSection, setActiveSection] = useState(0);
  const [carouselApi, setCarouselApi] = useState(null);
  const [isNavVisible, setIsNavVisible] = useState(false);
  const observerRef = useRef(null);
  const isScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef(null);

  // Generate section IDs from titles
  const getSectionId = useCallback((section, index) => {
    const title = section.title || section.heading || `section-${index}`;
    return `project-section-${title.toLowerCase().replace(/\s+/g, "-")}-${index}`;
  }, []);

  // Scroll to a specific section (desktop only)
  const scrollToSection = useCallback(
    (index) => {
      if (index < 0 || index >= sections.length) return;

      // On mobile with carousel, use carousel navigation
      if (isMobile && carouselApi) {
        carouselApi.scrollTo(index);
        setActiveSection(index);
        return;
      }

      // Desktop: scroll to section
      const sectionId = getSectionId(sections[index], index);
      const element = document.getElementById(sectionId);

      if (element) {
        isScrollingRef.current = true;

        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });

        setActiveSection(index);

        // Reset scrolling flag after animation
        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current);
        }
        scrollTimeoutRef.current = setTimeout(() => {
          isScrollingRef.current = false;
        }, 1000);
      }
    },
    [sections, getSectionId, carouselApi, isMobile]
  );

  // Mobile: Show/hide dots based on carousel visibility
  useEffect(() => {
    if (!carouselApi || !isMobile) return;

    const carouselElement = carouselApi.rootNode();
    if (!carouselElement) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsNavVisible(entry.isIntersecting);
        });
      },
      {
        root: null,
        threshold: 0.1, // Show dots when at least 10% of carousel is visible
      }
    );

    observer.observe(carouselElement);

    return () => {
      observer.disconnect();
    };
  }, [carouselApi, isMobile]);

  // Set up IntersectionObserver for desktop section tracking
  useEffect(() => {
    if (sections.length === 0 || isMobile) return;

    const observerOptions = {
      root: null,
      rootMargin: "-20% 0px -60% 0px",
      threshold: 0,
    };

    observerRef.current = new IntersectionObserver((entries) => {
      if (isScrollingRef.current) return;

      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const sectionIndex = parseInt(
            entry.target.getAttribute("data-section-index"),
            10
          );

          if (!isNaN(sectionIndex)) {
            setActiveSection(sectionIndex);
          }
        }
      });
    }, observerOptions);

    // Observe all sections
    sections.forEach((section, index) => {
      const sectionId = getSectionId(section, index);
      const element = document.getElementById(sectionId);
      if (element && observerRef.current) {
        observerRef.current.observe(element);
      }
    });

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [sections, getSectionId, isMobile]);

  // Sync active section with carousel on mobile
  useEffect(() => {
    if (!carouselApi || !isMobile) return;

    const onSelect = () => {
      const selectedIndex = carouselApi.selectedScrollSnap();
      setActiveSection(selectedIndex);
    };

    const onInit = () => {
      setActiveSection(carouselApi.selectedScrollSnap());
    };

    carouselApi.on("select", onSelect);
    carouselApi.on("init", onInit);

    return () => {
      carouselApi.off("select", onSelect);
      carouselApi.off("init", onInit);
    };
  }, [carouselApi, isMobile]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  return {
    activeSection,
    setActiveSection,
    scrollToSection,
    getSectionId,
    carouselApi,
    setCarouselApi,
    isNavVisible,
  };
}
