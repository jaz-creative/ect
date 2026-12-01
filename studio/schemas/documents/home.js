import {asyncSlugifier} from '../utils/asyncSlugifier'
import {sectionTypes} from '../section' // adjust path as needed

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
        slugify: asyncSlugifier, // you'll define this in a minute
      },
    },
    {
      name: 'hero',
      title: 'Hero Section',
      type: 'object',
      fields: [
        {
          // The Figma home hero is a slider (three dots, first one filled).
          // Slides win over the single Media Type / Image fields below, which
          // stay for the video treatment and as the fallback when no slide has
          // been added yet.
          name: 'slides',
          title: 'Hero slides',
          description:
            'Each slide is a full-width photograph with a caption panel over its bottom-right corner. Add two or more to turn on the slider dots.',
          type: 'array',
          of: [
            {
              type: 'object',
              name: 'heroSlide',
              title: 'Slide',
              fields: [
                {
                  name: 'image',
                  title: 'Photograph',
                  type: 'appImage',
                  validation: (Rule) => Rule.required(),
                },
                {
                  name: 'title',
                  title: 'Caption',
                  description: 'Shown in the dark panel. Keep it to two short lines.',
                  type: 'string',
                },
              ],
              preview: {
                select: {title: 'title', media: 'image'},
                prepare: ({title, media}) => ({title: title || 'Slide', media}),
              },
            },
          ],
        },
        {
          name: 'mediaType',
          title: 'Media Type',
          type: 'string',
          options: {
            list: [
              {title: 'Image', value: 'image'},
              {title: 'Video', value: 'video'},
            ],
            layout: 'radio',
          },
          initialValue: 'image',
        },
        {
          name: 'image',
          title: 'Image',
          type: 'appImage',
          hidden: ({parent}) => parent?.mediaType !== 'image',
        },
        {
          name: 'videoSource',
          title: 'Video Source',
          type: 'string',
          options: {
            list: [
              {title: 'YouTube', value: 'youtube'},
              {title: 'Self-hosted (Upload)', value: 'selfHosted'},
            ],
            layout: 'radio',
          },
          hidden: ({parent}) => parent?.mediaType !== 'video',
        },
        {
          name: 'youtubeUrl',
          title: 'YouTube URL',
          type: 'url',
          description: 'Paste the YouTube video URL (e.g., https://www.youtube.com/watch?v=...)',
          hidden: ({parent}) => parent?.mediaType !== 'video' || parent?.videoSource !== 'youtube',
        },
        {
          name: 'videoFile',
          title: 'Video File',
          type: 'file',
          options: {
            accept: 'video/*',
          },
          description: 'Upload an MP4 video file for best compatibility',
          hidden: ({parent}) => parent?.mediaType !== 'video' || parent?.videoSource !== 'selfHosted',
        },
        {
          name: 'videoPoster',
          title: 'Video Poster Image',
          type: 'appImage',
          description: 'Displayed while the video loads (recommended for slow connections)',
          hidden: ({parent}) => parent?.mediaType !== 'video',
        },
        {
          name: 'title',
          title: 'Title',
          type: 'string',
        },
        {
          name: 'description',
          title: 'Description',
          type: 'text',
        },
      ],
      options: {layout: 'grid'},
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
