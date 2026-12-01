import {baseSectionFields} from './baseSectionFields'

export default {
  name: 'mediaGallerySection',
  title: 'Media Gallery',
  type: 'object',
  fields: [
    ...baseSectionFields,
    {
      name: 'mediaGalleryTitle',
      title: 'Media Gallery Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'mediaGalleryDescription',
      title: 'Media Gallery Description',
      type: 'text',
    },
    {
      name: 'mediaItems',
      title: 'Media Items',
      type: 'array',
      of: [{type: 'mediaContent'}],
      validation: (Rule) => Rule.required().min(1),
    },
    {
      name: 'mediaGalleryFilter',
      title: 'Enable Content Type Filter',
      type: 'boolean',
      description: 'Allow users to filter between videos and articles',
      initialValue: true,
    },
  ],
  preview: {
    select: {
      title: 'mediaGalleryTitle',
      items: 'mediaItems',
    },
    prepare({title, items}) {
      return {
        title: title || 'Media Gallery Section',
        subtitle: `Media gallery with ${items?.length || 0} items`,
      }
    },
  },
}
