"use client";
import { cn } from "@/lib/utils";

/**
 * Mobile navigation dots for project sections
 * Positioned within parent container (not fixed to viewport)
 */
const ProjectsSectionDotsNav = ({
  sections,
  activeSection,
  scrollToSection,
}) => {
  if (!sections || sections.length <= 1) return null;

  return (
    <div className="pointer-events-auto bg-black/20 backdrop-blur-sm px-4 py-2 rounded-full inline-block">
      <div className="flex items-center gap-2">
        {sections.map((section, index) => {
          const isActive = activeSection === index;

          return (
            <button
              key={section._key || index}
              onClick={() => scrollToSection(index)}
              className={cn(
                "rounded-full transition-all duration-300",
                "hover:bg-white/60",
                isActive
                  ? "w-3 h-3 bg-brand-primary scale-110"
                  : "w-2 h-2 bg-gray-400"
              )}
              aria-label={`Go to section ${index + 1}`}
            />
          );
        })}
      </div>
    </div>
  );
};

export default ProjectsSectionDotsNav;
