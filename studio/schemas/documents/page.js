import {orderRankField} from '@sanity/orderable-document-list'
import {asyncSlugifier} from '../utils/asyncSlugifier'
import {sectionTypes} from '../section'
export default {
  name: 'page',
  title: 'Pages',
  type: 'document',
  groups: [{name: 'seo', title: 'SEO'}],
  fields: [
    orderRankField({type: 'page'}),
    {
      name: 'title',
      title: 'Title',
      type: 'string',
    },
    {
      name: 'parent',
      type: 'reference',
      to: [{type: 'page'}],
    },
    {
      name: 'slug',
      type: 'slug',
      options: {
        source: (doc, options) => ({doc, options}),
        slugify: asyncSlugifier, // you'll define this in a minute
      },
    },
    // No separate hero: on ECT the page title band is the first Freestyle
    // section ("Page title" spacing), so it's built and edited like any other.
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
      options: {
        collapsible: true,
        collapsed: true,
      },
    },
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'parent.title',
    },
    prepare: ({title, subtitle}) => ({
      title,
      subtitle: subtitle ? `– ${subtitle}` : ``,
    }),
  },
}
