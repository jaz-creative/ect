import { sanityFetch } from "@/lib/sanity";
import { imageMetadataFragment } from "@/lib/getQueryFromSlug";
import { H2 } from "@/components/atoms/Typography";
import TeamGrid from "./TeamGrid";

// One Team group as a grid. People are their own `team` documents, ordered
// in the Studio's Team list, so this fetches them rather than reading them
// off the page.
const TeamSection = async ({ section }) => {
  if (!section?.group) return null;

  const members = await sanityFetch({
    query: `*[_type == "team" && $group in level] | order(orderRank asc) {
      _id,
      name,
      position,
      qualifications,
      image{${imageMetadataFragment}},
      bio,
      linkedin
    }`,
    qParams: { group: section.group },
    tags: ["team"],
  });

  if (!members?.length) return null;

  return (
    <section className="px-6 py-12 lg:py-16">
      <div className="mx-auto max-w-site">
        {section.title && (
          <H2 className="text-brand-primary mb-10">{section.title}</H2>
        )}
        <TeamGrid members={members} />
      </div>
    </section>
  );
};

export default TeamSection;
