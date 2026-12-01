import {HiOutlineChatBubbleBottomCenterText} from 'react-icons/hi2'
import {blockBase, blockFieldsets, blockGroups} from '../blockBase'

export default {
  name: 'fsQuote',
  title: 'Quote',
  type: 'object',
  icon: HiOutlineChatBubbleBottomCenterText,
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    {
      name: 'quote',
      title: 'Quote',
      type: 'text',
      rows: 4,
      group: 'content',
      validation: (Rule) => Rule.required(),
    },
    {name: 'author', title: 'Name', type: 'string', group: 'content'},
    {name: 'company', title: 'Company / role', type: 'string', group: 'content'},
    ...blockBase(),
  ],
  initialValue: {textAlign: 'center'},
  preview: {
    select: {title: 'quote', subtitle: 'author'},
    prepare: ({title, subtitle}) => ({
      title: title ? `“${title.slice(0, 60)}…”` : 'Quote',
      subtitle: subtitle || 'Quote',
    }),
  },
}
