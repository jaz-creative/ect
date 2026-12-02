// What a page's Sections array can hold. Everything on the ECT site is built
// from Freestyle sections, either placed directly or as a shared pattern
// (a saved section reused on several pages). The Freestyle types register
// themselves through schemas/freestyle/index.js.
export const sectionTypes = [{type: 'freestyleSection'}, {type: 'freestylePatternRef'}]
