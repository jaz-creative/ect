import {asyncSlugifier} from '../utils/asyncSlugifier'
import {sectionTypes} from '../section'

export default {
  name: 'home',
  title: 'Home Page',
  type: 'document',
  id: 'home',
  groups: [{name: 'seo', title: 'SEO'}],
  fields: [
    {
      name: 'title',
      title: 'Title',
      type: 'string',
    },
    {
      name: 'slug',
      type: 'slug',
      options: {
        source: (doc, options) => ({doc, options}),
        slugify: asyncSlugifier,
      },
    },
    {
      name: 'sections',
      title: 'Sections',
      type: 'array',
      of: sectionTypes,
    },
    {
      name: 'seo',
      title: 'SEO',
      type: 'seo',
      group: 'seo',
    },
  ],
}
