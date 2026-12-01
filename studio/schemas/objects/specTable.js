import {defineType, defineField} from 'sanity'
import {BiListUl} from 'react-icons/bi'

// A label/value specification list — the Lance "Ross & Kendrick Life of Mine
// Plan" band, and the same shape any project spec, permit summary or cost
// table takes on this site.
//
// Deliberately NOT `tableBlock`: that renders row zero as a PEL Blue header,
// which is right for a multi-column data table and wrong here. This is two
// columns with no header at all — the label reads left, the figure sits hard
// right, and a hairline rule separates each pair. It also degrades far better
// on a phone than a real table, because each row can stack without a header
// row to keep track of.
export const specTableType = defineType({
  name: 'specTable',
  title: 'Specification table',
  type: 'object',
  icon: BiListUl,
  fields: [
    defineField({
      name: 'rows',
      title: 'Rows',
      type: 'array',
      validation: (Rule) => Rule.min(1),
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'label',
              title: 'Label',
              type: 'string',
              description: 'e.g. "LoM Project Revenue (real) (US$ M)"',
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'value',
              title: 'Value',
              type: 'string',
              description: 'e.g. "988" or "10 years". Set hard right on the row.',
              validation: (Rule) => Rule.required(),
            },
          ],
          preview: {
            select: {title: 'label', subtitle: 'value'},
          },
        },
      ],
    }),
    defineField({
      name: 'note',
      title: 'Small print',
      type: 'string',
      description: 'Optional line beneath the table — a source or an as-at date.',
    }),
  ],
  preview: {
    select: {rows: 'rows'},
    prepare: ({rows = []}) => ({
      title: 'Specification table',
      subtitle: `${rows.length} row${rows.length === 1 ? '' : 's'}`,
    }),
  },
})
