import {defineType, defineField} from 'sanity'
import {BiBarChartAlt2} from 'react-icons/bi'

// A row of headline figures inside body copy — Mineral Resource, grade,
// contained metal, production target. Separate fields for the number and its
// unit so the unit can be typeset smaller than the figure, and so a figure
// never gets a line break between the value and its unit.
export const keyFiguresType = defineType({
  name: 'keyFigures',
  title: 'Key Figures',
  type: 'object',
  icon: BiBarChartAlt2,
  fields: [
    defineField({
      name: 'figures',
      title: 'Figures',
      type: 'array',
      validation: (Rule) => Rule.min(1).max(6),
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'value',
              title: 'Figure',
              type: 'string',
              description: 'The number only, e.g. "58.0" or "US$86".',
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'unit',
              title: 'Unit',
              type: 'string',
              description:
                'e.g. "Mlb", "ppm", "%", "/lb". Typeset smaller and kept on the same line as the figure.',
            },
            {
              name: 'label',
              title: 'Label',
              type: 'string',
              description: 'What the figure is, e.g. "Mineral Resource (U₃O₈)".',
            },
            {
              name: 'note',
              title: 'Small print',
              type: 'string',
              description: 'e.g. "JORC 2012" or a reference marker like "1".',
            },
          ],
          preview: {
            select: {value: 'value', unit: 'unit', label: 'label'},
            prepare: ({value, unit, label}) => ({
              title: [value, unit].filter(Boolean).join(' '),
              subtitle: label,
            }),
          },
        },
      ],
    }),
  ],
  preview: {
    select: {figures: 'figures'},
    prepare: ({figures}) => ({
      title: 'Key Figures',
      subtitle: (figures || [])
        .map((f) => [f.value, f.unit].filter(Boolean).join(''))
        .join(' · '),
    }),
  },
})
