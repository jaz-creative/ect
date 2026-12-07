import {BiCodeAlt} from 'react-icons/bi'
import {blockBase, blockFieldsets, blockGroups} from '../blockBase'

// The escape hatch. Deliberately listed LAST in the add-block menu.
export default {
  name: 'fsEmbed',
  title: 'Embed / HTML',
  type: 'object',
  icon: BiCodeAlt,
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    {
      name: 'label',
      title: 'Label',
      description: 'Internal name so the page list stays readable (e.g. "Investor sign-up form").',
      type: 'string',
      group: 'content',
    },
    {
      name: 'code',
      title: 'HTML',
      description:
        'For third-party embeds and one-offs. Rendered as-is on the page, so check it on a preview before publishing.',
      type: 'text',
      rows: 10,
      group: 'content',
      validation: (Rule) => Rule.required(),
    },
    ...blockBase(),
  ],
  preview: {
    select: {title: 'label'},
    prepare: ({title}) => ({title: title || 'Embed / HTML', subtitle: 'Embed / HTML'}),
  },
}
