"use client";
import { cn } from "@/lib/utils";

/**
 * Fixed floating pagination dots for mobile project navigation
 * Always visible at bottom of viewport to indicate multiple sections
 */
const ProjectsPaginationDots = ({ sections, activeSection, scrollToSection }) => {
  if (!sections || sections.length <= 1) return null;

  return (
    <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
      <div className="bg-white/95 backdrop-blur-sm px-4 py-3 rounded-full shadow-lg border border-gray-200">
        <div className="flex items-center gap-2">
          {sections.map((section, index) => {
            const isActive = activeSection === index;

            return (
              <button
                key={section._key || index}
                onClick={() => scrollToSection(index)}
                className={cn(
                  "rounded-full transition-all duration-300",
                  "hover:bg-brand-primary-300",
                  isActive
                    ? "w-8 h-2 bg-brand-primary"
                    : "w-2 h-2 bg-gray-400 hover:bg-brand-primary-dark"
                )}
                aria-label={`Go to section ${index + 1}`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProjectsPaginationDots;
