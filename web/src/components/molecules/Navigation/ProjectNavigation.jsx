import { projectsNavQuery, sanityFetch } from "@/lib/sanity";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import React from "react";

const ProjectNavigation = async ({ slug }) => {
  const { projects } = await sanityFetch({
    query: projectsNavQuery,
    tags: ["navigation", "page", "home"],
  });
  const currentProjectSlug = slug.pop();

  return (
    <div className="hidden custom:hidden lg:block mr-4 bg-[#DCDDDE80] px-7  py-8 rounded-3xl ">
      {projects &&
        projects.children.map((project, index) => {
          const isActive = project.slug.current.endsWith(currentProjectSlug);

          return (
            <div
              key={`${project.id}-${project.slug.current}`}
              className="w-[300px]"
            >
              <Link
                href={project.slug.current || "#"}
                key={`project-link-${project.slug.current}`}
                className={cn(
                  "text-[#0B0B46] font-bold text-lg inline-block w-full",
                  isActive && "flex flex-row gap-4 items-center",
                )}
              >
                {isActive && <ChevronRight className="h-5 w-5" />}
                <span>{project.title}</span>
              </Link>
              {index !== projects.children.length - 1 && (
                <div className="border-t border-white my-3"></div>
              )}
            </div>
          );
        })}
    </div>
  );
};

export default ProjectNavigation;
