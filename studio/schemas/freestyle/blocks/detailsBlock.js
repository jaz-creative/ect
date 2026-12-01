import {BiPhone} from 'react-icons/bi'
import {
  blockBase,
  blockFieldsets,
  blockGroups,
  buttonStyleField,
  eyebrowField,
  eyebrowStyleFields,
} from '../blockBase'
import {DETAIL_ARRANGEMENT_OPTIONS, DETAIL_SIZE_OPTIONS, DETAIL_TYPE_OPTIONS} from '../tokens'

// Phone numbers, emails, fax and addresses, set as a small uppercase label
// over the value. Rich text can't do this well: it can't make a phone number
// dial or an email open a message without an editor hand-building a link
// every time, and it has no label style. Stacked large on a dark band it's a
// direct line; small under a heading it's an office; in a row it's a strip
// of registry numbers with a button at the end.
export default {
  name: 'fsDetails',
  title: 'Contact details',
  type: 'object',
  icon: BiPhone,
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    eyebrowField,
    {
      name: 'heading',
      title: 'Heading',
      description: 'Optional, e.g. an office name like "Perth Office".',
      type: 'string',
      group: 'content',
    },
    {
      name: 'items',
      title: 'Details',
      type: 'array',
      group: 'content',
      of: [
        {
          type: 'object',
          name: 'detail',
          fields: [
            {
              name: 'type',
              title: 'Type',
              description: 'Phone numbers dial and emails open a message when tapped.',
              type: 'string',
              options: {list: DETAIL_TYPE_OPTIONS, layout: 'radio', direction: 'horizontal'},
              initialValue: 'phone',
            },
            {
              name: 'label',
              title: 'Label',
              description: 'Optional small label above the value, e.g. "Phone".',
              type: 'string',
            },
            {
              name: 'value',
              title: 'Value',
              type: 'text',
              rows: 1,
              description: 'An address can run over several lines; it shows as written.',
              validation: (Rule) => Rule.required(),
            },
          ],
          preview: {
            select: {title: 'value', label: 'label', type: 'type'},
            prepare: ({title, label, type}) => ({
              title: title?.split('\n')[0] || 'Detail',
              subtitle: label || DETAIL_TYPE_OPTIONS.find((o) => o.value === type)?.title,
            }),
          },
        },
      ],
    },
    {name: 'buttons', title: 'Buttons', type: 'array', of: [{type: 'button'}], group: 'content'},
    {
      name: 'size',
      title: 'Size',
      type: 'string',
      group: 'style',
      options: {list: DETAIL_SIZE_OPTIONS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'small',
    },
    {
      name: 'arrangement',
      title: 'Arrangement',
      description: '"In a row" sets the details side by side, with any buttons at the end.',
      type: 'string',
      group: 'layout',
      options: {list: DETAIL_ARRANGEMENT_OPTIONS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'stack',
    },
    ...eyebrowStyleFields,
    buttonStyleField,
    ...blockBase(),
  ],
  preview: {
    select: {heading: 'heading', eyebrow: 'eyebrow', first: 'items.0.value'},
    prepare: ({heading, eyebrow, first}) => ({
      title: heading || eyebrow || first?.split('\n')[0] || 'Contact details',
      subtitle: 'Contact details',
    }),
  },
}
