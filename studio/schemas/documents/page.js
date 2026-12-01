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
    {
      name: 'hero',
      title: 'Hero',
      type: 'object',
      options: {
        collapsible: true,
        collapsed: true,
      },
      fields: [
        {
          name: 'mediaType',
          title: 'Media Type',
          type: 'string',
          options: {
            list: [
              {title: 'Image', value: 'image'},
              {title: 'Video', value: 'video'},
            ],
            layout: 'radio', // Or 'dropdown' based on your preference
          },
        },
        {
          name: 'image',
          title: 'Image',
          type: 'image',
          hidden: ({parent}) => parent?.mediaType !== 'image',
          options: {
            hotspot: true,
            crop: true,
          },
        },
        {
          name: 'videoUrl',
          title: 'Video URL',
          type: 'url',
          hidden: ({parent}) => parent?.mediaType !== 'video',
        },
        {
          name: 'title',
          title: 'Title',
          type: 'string',
        },
        {
          name: 'isProjectPage',
          title: 'Is Project Page?',
          type: 'boolean',
          initialValue: false,
        },
        {
          name: 'projectContent',
          title: 'Project Content',
          type: 'content',
          hidden: ({parent}) => !parent?.isProjectPage,
        },
        {
          name: 'mapImage',
          title: 'Map Image',
          type: 'image',
          hidden: ({parent}) => !parent?.isProjectPage,
        },
      ],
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
