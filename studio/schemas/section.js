/**
 * /schemas/section.js
 *
 * 1.  Default export  →  an array of the actual section schema objects
 *     (this satisfies the Studio’s “import section from …” expectation).
 * 2.  Named export    →  sectionTypes  = [{type: 'freestyleSection'}, …]
 *     (use this in any “array of sections” field).
 * 3.  Named export    →  sectionPreview  = consistent preview helper.
 *
 * Freestyle is the default page builder: `freestyleSection` handles all
 * general-purpose layout. The sections below are the ASX-specific widgets
 * (share price, announcements, media, email alerts) and the Team grid, which
 * need real data wiring rather than editor-composed blocks.
 *
 * NOTE: the Freestyle types register themselves via schemas/freestyle/index.js,
 * so they appear in `sectionTypes` by NAME only — adding them to
 * `sectionsArray` as well would register each type twice and the Studio
 * would refuse to start.
 */

import investorCentreBlock from './sections/investorCentreBlock'
import subscriptionBlock from './sections/subscriptionBlock'
import mediaGallerySection from './sections/mediaGallerySection'
import teamSection from './sections/teamSection'
import {ectSectionTypes} from './sections/ect'

/* ------------------------------------------------------------------ */
/* 1.  Full schema objects – needed by Sanity for registration        */
/* ------------------------------------------------------------------ */
export const sectionsArray = [
  // ECT bespoke bands first: the home page and most landing pages use these.
  ...ectSectionTypes,
  investorCentreBlock,
  subscriptionBlock,
  mediaGallerySection,
  teamSection,
]

/* Make **this** the default so the old import keeps working */
export default sectionsArray

/* ------------------------------------------------------------------ */
/* 2.  Lightweight list for “of:” arrays                              */
/*     Freestyle first — it is what an editor reaches for by default.  */
/* ------------------------------------------------------------------ */
export const sectionTypes = [
  {type: 'freestyleSection'},
  {type: 'freestylePatternRef'},
  ...sectionsArray.map((s) => ({type: s.name})),
]

/* ------------------------------------------------------------------ */
/* 3.  Shared preview helper                                          */
/* ------------------------------------------------------------------ */
export const sectionPreview = {
  select: {
    _type: '_type',
    heading: 'title',
    headingAlt: 'heading',
    media: 'image',
    mediaAlt: 'heroImage',
    mediaSlides: 'slides.0',
  },
  prepare({_type, heading, headingAlt, media, mediaAlt, mediaSlides}) {
    const title = heading || headingAlt || '(no heading)'
    const mediaThumb = media || mediaAlt || mediaSlides || null
    const typeLabel = _type.replace(/Section$/, '').replace(/([A-Z])/g, ' $1')

    return {
      title,
      subtitle: typeLabel.trim(),
      media: mediaThumb,
    }
  },
}
