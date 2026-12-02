// Footnotes inside rich text: markers numbered in document order, with the
// notes listed at the end of the field.

/* ------------------------------------------------------------------ */
/* Footnotes                                                          */
/* ------------------------------------------------------------------ */

// Footnote numbering is derived from a single pass over the whole portable-text
// value BEFORE rendering, rather than a counter incremented as marks render.
// A render-time counter would double-count under React's development double
// render and would renumber inconsistently when the same field is rendered
// twice on a page. Returns a Map of markDef._key → 1-based number.
export const buildFootnoteIndex = (value) => {
  const index = new Map();
  if (!Array.isArray(value)) return index;
  value.forEach((block) => {
    // Only text blocks carry markDefs; order within the array is document order.
    (block?.markDefs || []).forEach((def) => {
      if (def?._type === "footnote" && !index.has(def._key)) {
        index.set(def._key, index.size + 1);
      }
    });
  });
  return index;
};

// Collects the note text in numbered order for the list rendered at the end.
export const collectFootnotes = (value) => {
  const seen = new Map();
  if (!Array.isArray(value)) return [];
  value.forEach((block) => {
    (block?.markDefs || []).forEach((def) => {
      if (def?._type === "footnote" && !seen.has(def._key)) {
        seen.set(def._key, def.text || "");
      }
    });
  });
  return [...seen.entries()].map(([key, text], i) => ({
    key,
    text,
    number: i + 1,
  }));
};

export const FootnoteList = ({ footnotes }) =>
  footnotes.length > 0 ? (
    <ol className="mt-10 border-t border-brand-grey/30 pt-4 space-y-1.5">
      {footnotes.map((f) => (
        <li
          key={f.key}
          id={`footnote-${f.number}`}
          className="text-[13px] leading-snug text-brand-text/70 flex gap-2"
        >
          <span className="font-semibold shrink-0">{f.number}.</span>
          <span>{f.text}</span>
        </li>
      ))}
    </ol>
  ) : null;
