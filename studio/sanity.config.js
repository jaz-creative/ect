import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
import structure from './structure'
import {colorInput} from '@sanity/color-input'
import {media} from 'sanity-plugin-media'
import {DOCUMENT_CATEGORIES} from './schemas/documents/investorDocument'

export default defineConfig({
  name: 'default',
  title: 'Environmental Clean Technologies',

  projectId: process.env.SANITY_STUDIO_PROJECT_ID,
  dataset: 'production',

  plugins: [structureTool(structure), visionTool(), colorInput(), media()],

  schema: {
    types: schemaTypes,
    // "New document" inside a category list (Investor documents → Annual
    // reports) starts with that category already chosen.
    templates: (prev) => [
      ...prev,
      ...DOCUMENT_CATEGORIES.map(({title, value}) => ({
        id: `investorDocument-${value}`,
        title: `Investor document: ${title}`,
        schemaType: 'investorDocument',
        value: {category: value},
      })),
    ],
  },
})
