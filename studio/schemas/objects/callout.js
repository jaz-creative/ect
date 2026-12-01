import {defineType, defineField} from 'sanity'
import {BiInfoCircle} from 'react-icons/bi'

// Boxed statement for the disclosure language an ASX-listed explorer has to
// carry alongside its data: forward-looking statement caveats, JORC competent
// person attributions, and cautionary notes on historical estimates.
//
// These exist as a distinct block (rather than "a paragraph in bold") so the
// legal text is visually unmistakable and can be restyled site-wide in one
// place if the company's disclosure wording or presentation changes.
export const calloutType = defineType({
  name: 'calloutBox',
  title: 'Notice / Statement',
  type: 'object',
  icon: BiInfoCircle,
  fields: [
    defineField({
      name: 'tone',
      title: 'Type',
      type: 'string',
      description:
        'Sets the styling and icon. "Competent Person" and "Forward-Looking" carry the standard JORC / ASX disclosure treatment.',
      options: {
        list: [
          {title: 'Information', value: 'info'},
          {title: 'Caution', value: 'caution'},
          {title: 'Important', value: 'important'},
          {title: 'Competent Person Statement (JORC)', value: 'competentPerson'},
          {title: 'Forward-Looking Statement', value: 'forwardLooking'},
        ],
      },
      initialValue: 'info',
    }),
    defineField({
      name: 'title',
      title: 'Heading',
      type: 'string',
      description: 'Leave blank to use the default wording for the selected type.',
    }),
    defineField({
      name: 'body',
      title: 'Text',
      // Plain portable text (not the full `content` type) — a disclosure box
      // should never contain nested tables, figures or further callouts.
      type: 'array',
      of: [
        {
          type: 'block',
          styles: [{title: 'Normal', value: 'normal'}],
          lists: [{title: 'Bullet', value: 'bullet'}],
          marks: {
            decorators: [
              {title: 'Strong', value: 'strong'},
              {title: 'Emphasis', value: 'em'},
              {title: 'Superscript', value: 'sup'},
              {title: 'Subscript', value: 'sub'},
            ],
            annotations: [
              {
                title: 'URL',
                name: 'link',
                type: 'object',
                fields: [{title: 'URL', name: 'href', type: 'url'}],
              },
            ],
          },
        },
      ],
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {tone: 'tone', title: 'title', body: 'body'},
    prepare({tone, title, body}) {
      const labels = {
        info: 'Information',
        caution: 'Caution',
        important: 'Important',
        competentPerson: 'Competent Person Statement',
        forwardLooking: 'Forward-Looking Statement',
      }
      return {
        title: title || labels[tone] || 'Notice',
        subtitle: body?.[0]?.children?.[0]?.text?.slice(0, 70) || labels[tone],
      }
    },
  },
})
