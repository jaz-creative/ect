import {orderRankField} from '@sanity/orderable-document-list'
import {sectionTypes} from '../section'

export default {
  name: 'projects',
  title: 'Projects',
  type: 'document',
  fields: [
    orderRankField({type: 'projects'}),
    {
      name: 'title',
      title: 'Project',
      type: 'string',
    },
    {
      name: 'sections',
      title: 'Sections',
      type: 'array',
      of: sectionTypes,
    },
  ],
}
