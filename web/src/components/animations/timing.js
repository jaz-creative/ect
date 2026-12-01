// Reveal timing for page-builder sections. Deliberately NOT a "use client"
// module: these are plain values a server component needs to read while
// composing props. Importing them from animations/index.jsx (which is
// "use client") would hand back client references instead of the function.

export const timing = {
  hero: 0.1, // page title — always leads
  firstSection: 0.5, // section visible on load, enters as the title lands
  section: 0.1, // scroll-revealed sections further down
  step: 0.08, // stagger between siblings inside one section
};

// Base delay for a page-builder section, keyed by its position on the page.
// The first two sections can share the load viewport with the hero, so they
// cascade after the title; from the third section down the reveal is
// scroll-triggered, so it starts (almost) as soon as it enters view. An
// undefined index falls through to the scroll tier.
export const sectionDelay = (index) => {
  if (index === 0) return timing.firstSection;
  if (index === 1) return timing.firstSection + timing.step * 2;
  return timing.section;
};
