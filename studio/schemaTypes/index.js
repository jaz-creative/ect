// Documents
import home from '../schemas/documents/home'
import navigation from '../schemas/documents/navigation'
import page from '../schemas/documents/page'
import settings from '../schemas/documents/settings'
import investorDocument from '../schemas/documents/investorDocument'

// Objects
import appImage from '../schemas/objects/appImage'
import button from '../schemas/objects/button'
import content from '../schemas/objects/content'
import navigationLink from '../schemas/objects/navigationLink'
import navigationSection from '../schemas/objects/navigationSection'
import seo from '../schemas/objects/seo'

// Freestyle page builder: every page is made of Freestyle sections (section,
// blocks, layout, shared patterns).
import {freestyleTypes} from '../schemas/freestyle'

export const schemaTypes = [
  // Documents
  home,
  page,
  settings,
  navigation,
  investorDocument,

  // Objects
  navigationSection,
  navigationLink,
  appImage,
  button,
  content,
  seo,

  // Freestyle page builder
  ...freestyleTypes,
]
