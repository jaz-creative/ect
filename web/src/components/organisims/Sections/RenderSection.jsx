// components/sections/RenderSection.jsx
import SanityImage from "@/components/atoms/Images/SanityImage";
import { cn } from "@/lib/utils";

import Freestyle from "./Freestyle";
import { MediaGallery } from "./Core/MediaGallery";
import SubscriptionBlock from "./Core/SubscriptionBlock";
import InvestorCentreBlock from "./Investor/InvestorCentreBlock";
import TeamSection from "./Team/TeamSection";
import { ECT_SECTIONS } from "@/components/ect/sections";

const RenderSection = ({ sections, slug, offset = 0 }) => (
  <>
    {sections?.map((section, index) => (
      <Section
        key={section._key || index}
        section={section}
        index={index + offset}
        length={sections.length + offset}
        slug={slug}
      />
    ))}
  </>
);

// Sections that emit their own full-width band — background, content width
// and vertical rhythm all handled internally. They get no container and no
// padding from the wrapper below, or the band would be inset and the padding
// applied twice. (Freestyle is the same, but is returned earlier still.)
const SELF_CONTAINED = new Set([
  "investorCentreBlock",
  "subscriptionBlock",
  "mediaGallerySection",
  "teamSection",
]);
const isCustomLayoutSection = (section) => SELF_CONTAINED.has(section?._type);

const Section = ({ section, index, length, slug }) => {
  // ECT's bespoke bands render the approved design's markup and own their
  // whole band, so they skip the generic wrapper below.
  const Ect = ECT_SECTIONS[section._type];
  if (Ect) return <Ect {...section} />;

  // Freestyle owns its whole band: background, content width and vertical
  // rhythm are all resolved from its own tokens, so it must NOT be wrapped in
  // the generic <section> + container below or the band would be inset and
  // the padding applied twice. A shared pattern is the same section reached
  // through a reference.
  if (section._type === "freestyleSection") {
    return <Freestyle {...section} index={index} first={index === 0} />;
  }
  if (section._type === "freestylePatternRef") {
    const pattern = section.pattern?.section;
    if (!pattern) return null;
    return <Freestyle {...pattern} index={index} first={index === 0} />;
  }

  // Metadata
  const {
    backgroundColor,
    backgroundImage,
    dividers,
    spacing,
    textColor,
    useEscapeContainer,
    customClass,
  } = section;

  const isFirstSection = index === 0;
  const isHome = slug === "/";

  // Check if this section has custom layout handling
  const hasCustomLayout = isCustomLayoutSection(section, slug, index);

  // Section wrapper classes - use container for standard sections
  const isFullWidth = useEscapeContainer;
  const isInvestorBlock = section._type === "investorCentreBlock";
  const isHomeFirst = isHome && isFirstSection;

  const wrapperClasses = cn(
    hasCustomLayout
      ? "" // Custom layout sections handle their own container
      : isHomeFirst || isInvestorBlock
        ? "responsive-padding" // Just padding, no container (original behavior)
        : isFullWidth
          ? "w-full" // Full-width sections
          : "container mx-auto px-4 lg:px-8 responsive-padding", // Standard container
    index === 0 && "first-section",
    index === length - 1 && "last-section",
  );

  // Wrapper inline styles (padding from Sanity)
  // Note: isHomeFirst gets no styles, but investorBlock still gets CSS variables (original behavior)
  const defaultDesktop = 80;
  const defaultMobile = 40;
  const wrapperStyle =
    hasCustomLayout || isFullWidth || isHomeFirst
      ? {}
      : {
          "--desktop-padding-top": `${spacing?.top ?? defaultDesktop}px`,
          "--desktop-padding-bottom": `${spacing?.bottom ?? defaultDesktop}px`,
          "--mobile-padding-top": `${spacing?.mobileTop ?? defaultMobile}px`,
          "--mobile-padding-bottom": `${spacing?.mobileBottom ?? defaultMobile}px`,
        };

  // Section classes & styles
  const layoutKey = (section._type || "defaultSection").replace(/Section$/, "");
  const sectionClasses = cn(
    hasCustomLayout || (isHome && isFirstSection) ? "" : "section",
    section.customDecorations?.enabled && isHome && "relative overflow-hidden",
    `layout-${layoutKey}`,
    // Only use the bg-color class if there's no alpha or alpha is 1 (skip for custom layouts)
    !hasCustomLayout &&
      backgroundColor &&
      (!backgroundColor.rgb.a || backgroundColor.rgb.a === 1)
      ? `bg-color-${backgroundColor.hex.replace("#", "")}`
      : "",
    backgroundImage ? "has-background-image relative" : "",
    // Add custom class if provided
    customClass,
  );

  // Skip inline styles for custom layout sections (they handle their own styling)
  const sectionStyle = hasCustomLayout
    ? {}
    : {
        background: backgroundColor
          ? `rgba(${backgroundColor.rgb.r}, ${backgroundColor.rgb.g}, ${backgroundColor.rgb.b}, ${backgroundColor.rgb.a})`
          : "transparent",
        color: textColor
          ? `rgba(${textColor.rgb.r}, ${textColor.rgb.g}, ${textColor.rgb.b}, ${textColor.rgb.a})`
          : "inherit",
      };

  return (
    <section className={sectionClasses} style={sectionStyle}>
      {/* Custom decorations for special sections */}
      {section.customDecorations?.enabled && isHome && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Add your custom decorative elements here */}
        </div>
      )}

      {backgroundImage && (
        <SanityImage
          image={backgroundImage}
          alt="Background"
          className="h-full w-full absolute inset-0 -z-10 object-cover"
        />
      )}

      {dividers?.topDivider?.enabled && (
        <div className="absolute lg:-top-28 left-0 right-0 w-full -z-10 md:-top-16 -top-8">
          {/* SVG shape - perfectly symmetrical curve */}
          <div className="relative w-full overflow-hidden lg:h-[217px] md:h-[70px] h-[50px]">
            <svg
              width="2000"
              height="217"
              viewBox="0 0 2000 217"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              preserveAspectRatio="none"
              className="absolute top-0 w-full lg:h-[217px] md:h-[70px] h-[50px]"
            >
              <mask
                id="mask0_2044_122"
                style={{ maskType: "alpha" }}
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width="2000"
                height="217"
              >
                <rect width="2000" height="217" fill="#D9D9D9" />
              </mask>
              <g mask="url(#mask0_2044_122)">
                <ellipse
                  cx="1000"
                  cy="210"
                  rx="1156"
                  ry="205"
                  fill={dividers?.topDivider?.color?.hex}
                />
              </g>
            </svg>
          </div>
        </div>
      )}

      <div className={cn(wrapperClasses)} style={wrapperStyle}>
        <RenderSectionType
          section={section}
          index={index}
          slug={slug}
          spacing={spacing}
        />
      </div>

      {dividers?.bottomDivider?.enabled && (
        <div className="bottom-divider h-[2px] container mx-auto bg-white" />
      )}
    </section>
  );
};

// Freestyle and freestylePatternRef never reach here — they are returned
// early by Section() so they can own their whole band.
const RenderSectionType = ({ section, index, slug, spacing }) => {
  const type = section._type;
  const sectionSlug = slug || section.slug || "";

  const common = {
    key: section._key || index,
    section,
    slug: sectionSlug,
    spacing,
  };

  const { key: sectionKey, ...commonProps } = common;

  switch (type) {
    case "investorCentreBlock":
      return <InvestorCentreBlock key={sectionKey} {...commonProps} />;
    case "mediaGallerySection":
      return <MediaGallery key={sectionKey} {...commonProps} />;
    case "subscriptionBlock":
      return <SubscriptionBlock key={sectionKey} {...commonProps} />;
    case "teamSection":
      return <TeamSection key={sectionKey} {...commonProps} />;
    default:
      return <div key={sectionKey}>{`No renderer for "${type}"`}</div>;
  }
};

export default RenderSection;
