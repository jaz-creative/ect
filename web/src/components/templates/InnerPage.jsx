import RenderSection from "../organisims/Sections/RenderSection";

// An inner page is its Freestyle sections, nothing more: the title band is the
// first section, and live data (announcements, share price) comes from
// Freestyle blocks.
const InnerPage = ({ data }) => (
  <div className="min-h-[50vh]">
    <RenderSection sections={data?.sections} />
  </div>
);

export default InnerPage;
