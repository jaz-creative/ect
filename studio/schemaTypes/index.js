import home from '../schemas/documents/home'
import navigation from '../schemas/documents/navigation'
import page from '../schemas/documents/page'
import settings from '../schemas/documents/settings'
import blog from '../schemas/documents/blog'
import team from '../schemas/documents/team'

// Objects
import appImage from '../schemas/objects/appImage'
import button from '../schemas/objects/button'
import card from '../schemas/objects/card'
import content from '../schemas/objects/content'
import iconWithText from '../schemas/objects/iconWithText'
import mediaContent from '../schemas/objects/mediaContent'
import navigationLink from '../schemas/objects/navigationLink'
import navigationSection from '../schemas/objects/navigationSection'
import portfolioCategories from '../schemas/objects/portfolioCategories'
import seo from '../schemas/objects/seo'
import {tableType} from '../schemas/objects/table'
import {mineralTableType} from '../schemas/objects/mineralTable'
import {youTubeType} from '../schemas/objects/youTube'

// Rich-text data & disclosure blocks (resource tables, figures, JORC and
// forward-looking statements, document downloads) — all reachable from the
// `content` editor.
import {calloutType} from '../schemas/objects/callout'
import {keyFiguresType} from '../schemas/objects/keyFigures'
import {specTableType} from '../schemas/objects/specTable'
import {documentDownloadType} from '../schemas/objects/documentDownload'
import {dataFigureType} from '../schemas/objects/dataFigure'
import {dividerType} from '../schemas/objects/divider'
import {ectLink} from '../schemas/sections/ect'

// Section types
import section from '../schemas/section'

// Freestyle page builder — the default layout system for this site and every
// site built from this template (section, blocks, layout, shared patterns).
import {freestyleTypes} from '../schemas/freestyle'

export const schemaTypes = [
  // Documents
  home,
  page,
  settings,
  navigation,
  blog,
  team,

  // Objects
  navigationSection,
  navigationLink,
  appImage,
  button,
  card,
  content,
  iconWithText,
  seo,
  mediaContent,
  portfolioCategories,
  youTubeType,
  tableType,
  mineralTableType,
  calloutType,
  keyFiguresType,
  specTableType,
  documentDownloadType,
  dataFigureType,
  dividerType,
  ectLink,

  // Freestyle page builder (section, blocks, layout, shared patterns)
  ...freestyleTypes,

  // Section types
  ...section,
]
