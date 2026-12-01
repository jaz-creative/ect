import { sanityFetch } from "@/lib/sanity";
import { imageMetadataFragment } from "@/lib/getQueryFromSlug";
import InvestorCentrePanel from "./InvestorCentrePanel";

// Server half of the Investor Centre.
//
// The "Latest Media" tile reads the newest item from the Digital Media page's
// gallery — CMS content, not market data, so there is no reason to fetch it in
// the browser. It used to be a client-side `sanityFetch`, which also meant a
// direct browser → api.sanity.io request: only :3333 is a registered CORS
// origin for this project, so the call failed on the site itself and the tile
// was permanently empty. Fetching it here removes the CORS dependency, keeps
// the request off the critical path, and lets it share the page's cache tag.
//
// The slug must match the sitemap exactly. The old query asked for
// "investors/media", which is not a page that exists.
const LATEST_MEDIA_QUERY = `
  *[_type == "page" && slug.current == "/investors/digital-media"][0]
    .sections[_type == "mediaGallerySection"][0]
    .mediaItems | order(publishedDate desc)[0]{
      _key,
      title,
      contentType,
      externalLink,
      publishedDate,
      thumbnailImage{${imageMetadataFragment}}
    }
`;

const InvestorCentreBlock = async () => {
  const latestMedia = await sanityFetch({
    query: LATEST_MEDIA_QUERY,
    tags: ["page-/investors/digital-media"],
  }).catch(() => null);

  return <InvestorCentrePanel latestMedia={latestMedia} />;
};

export default InvestorCentreBlock;
