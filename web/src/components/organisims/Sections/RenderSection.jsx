import Freestyle from "./Freestyle";

// Every section on the ECT site is a Freestyle section, placed directly or
// reached through a shared pattern (freestylePatternRef). Freestyle owns its
// whole band: background, content width and vertical rhythm all come from its
// own tokens, so nothing wraps it here.
const RenderSection = ({ sections, offset = 0 }) => (
  <>
    {sections?.map((section, i) => {
      const index = i + offset;
      const data =
        section._type === "freestylePatternRef"
          ? section.pattern?.section
          : section._type === "freestyleSection"
            ? section
            : null;
      if (!data) return null;
      return (
        <Freestyle
          key={section._key || index}
          {...data}
          index={index}
          first={index === 0}
        />
      );
    })}
  </>
);

export default RenderSection;
