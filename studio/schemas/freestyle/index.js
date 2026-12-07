import freestyleLayout from './layout'
import richTextBlock from './blocks/richTextBlock'
import mediaBlock from './blocks/mediaBlock'
import cardBlock from './blocks/cardBlock'
import ctaBlock from './blocks/ctaBlock'
import videoBlock from './blocks/videoBlock'
import statBlock from './blocks/statBlock'
import quoteBlock from './blocks/quoteBlock'
import embedBlock from './blocks/embedBlock'
import formBlock from './blocks/formBlock'
import detailsBlock from './blocks/detailsBlock'
import subgridBlock from './blocks/subgridBlock'
import {
  figuresBlock,
  timelineBlock,
  noticeBlock,
  announcementsBlock,
  mxeneLayersBlock,
  tableBlock,
  documentsBlock,
  sharePriceBlock,
  subscribeBlock,
  documentArchiveBlock,
} from './blocks/ectBlocks'
import freestyleSection from './freestyleSection'
import freestylePattern from './freestylePattern'
import freestylePatternRef from './freestylePatternRef'

// Self-contained registration — spread into the schema list. The whole
// freestyle/ folder has no site-specific imports beyond objects/backgrounds
// (and the shared appImage / button / content object types), so it lifts
// cleanly into the next client site: swap the hex values in tokens.js and the
// frontend @theme block, and the builder is rebranded.
export const freestyleTypes = [
  freestyleLayout,
  richTextBlock,
  mediaBlock,
  cardBlock,
  ctaBlock,
  videoBlock,
  statBlock,
  quoteBlock,
  embedBlock,
  formBlock,
  detailsBlock,
  subgridBlock,
  figuresBlock,
  timelineBlock,
  noticeBlock,
  announcementsBlock,
  mxeneLayersBlock,
  tableBlock,
  documentsBlock,
  sharePriceBlock,
  subscribeBlock,
  documentArchiveBlock,
  freestyleSection,
  freestylePattern,
  freestylePatternRef,
]
