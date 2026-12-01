"use client";
import { cn } from "@/lib/utils";

/**
 * Mobile iOS-style pagination dots navigation for project sections
 * Appears/disappears based on scroll position with backdrop blur
 */
const ProjectsSectionSlider = ({
  sections,
  activeSection,
  isVisible,
}) => {
  if (!sections || sections.length <= 1) return null;

  return (
    <div
      className={cn(
        "lg:hidden fixed bottom-8 left-1/2 -translate-x-1/2 z-30",
        "transition-all duration-300 ease-in-out",
        isVisible
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-4 pointer-events-none"
      )}
    >
      <div className="backdrop-blur-lg bg-white/70 border border-white/20 rounded-full shadow-lg px-4 py-3">
        <div className="flex items-center gap-2">
          {sections.map((section, index) => {
            const isActive = activeSection === index;

            return (
              <button
                key={section._key || index}
                aria-label={`Go to section ${index + 1}`}
                className={cn(
                  "rounded-full transition-all duration-300 ease-out",
                  isActive
                    ? "w-2 h-2 bg-brand-primary scale-125"
                    : "w-1.5 h-1.5 border border-brand-primary/50 bg-transparent hover:bg-brand-primary/20"
                )}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProjectsSectionSlider;
