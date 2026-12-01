"use client";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

/**
 * Desktop sticky sidebar navigation for project sections
 * Features vertical bar with animated green indicator
 */
const ProjectsSectionNav = ({ sections, activeSection, scrollToSection }) => {
  if (!sections || sections.length <= 1) return null;

  const getSectionTitle = (section, index) => {
    return section.title || section.heading || `Section ${index + 1}`;
  };

  return (
    <aside className="hidden lg:block lg:w-64 xl:w-72 flex-shrink-0">
      <nav className="sticky top-48 max-h-[calc(100vh-8rem)] overflow-y-auto pb-8 pt-20">
        <div className="relative pl-6">
          {/* Static vertical bar (gray) */}
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-gray-300" />

          {/* Animated green indicator */}
          <div className="relative space-y-1">
            {sections.map((section, index) => {
              const isActive = activeSection === index;
              const title = getSectionTitle(section, index);

              return (
                <div key={section._key || index} className="relative">
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute -left-6 top-0 bottom-0 w-1 bg-brand-accent-alt rounded-r"
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 30,
                      }}
                    />
                  )}
                  <button
                    onClick={() => scrollToSection(index)}
                    className={cn(
                      "w-full text-left py-2 transition-colors duration-200",
                      "text-body-desktop",
                      isActive
                        ? "text-brand-primary font-semibold"
                        : "text-brand-text-600 font-normal hover:text-brand-primary",
                    )}
                  >
                    <span className="block">{title}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </nav>
    </aside>
  );
};

export default ProjectsSectionNav;
