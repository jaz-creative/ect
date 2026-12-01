import {defineType, defineField} from 'sanity'
import {BiImages} from 'react-icons/bi'

// A figure with a numbered caption and a source line — drill-section diagrams,
// tenement maps, grade-tonnage curves, process flowsheets. Distinct from a
// plain inline image because technical content needs attribution ("Source:
// Company announcement 10 Feb 2026") and a stable figure reference that body
// copy can point at.
export const dataFigureType = defineType({
  name: 'dataFigure',
  title: 'Figure / Diagram',
  type: 'object',
  icon: BiImages,
  fields: [
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: {hotspot: true},
      fields: [{name: 'alt', title: 'Alt text', type: 'string'}],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'caption',
      title: 'Caption',
      type: 'string',
      description: 'e.g. "Lance Project tenement holdings and infrastructure".',
    }),
    defineField({
      name: 'figureNumber',
      title: 'Figure label',
      type: 'string',
      description: 'Optional, e.g. "Figure 3". Shown in bold before the caption.',
    }),
    defineField({
      name: 'source',
      title: 'Source',
      type: 'string',
      description: 'Attribution line, e.g. "Source: ASX announcement, 10 February 2026".',
    }),
    defineField({
      name: 'width',
      title: 'Width',
      type: 'string',
      options: {
        list: [
          {title: 'Full width of the column', value: 'full'},
          {title: 'Two thirds', value: 'two-thirds'},
          {title: 'Half', value: 'half'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'full',
    }),
    defineField({
      name: 'background',
      title: 'Pad with a light background',
      type: 'boolean',
      description:
        'Useful for diagrams and flowsheets exported on a transparent or white background.',
      initialValue: false,
    }),
  ],
  preview: {
    select: {title: 'caption', number: 'figureNumber', media: 'image'},
    prepare: ({title, number, media}) => ({
      title: [number, title].filter(Boolean).join(' — ') || 'Figure',
      subtitle: 'Figure / diagram',
      media,
    }),
  },
})
