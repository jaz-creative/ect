import {BiTrendingUp} from 'react-icons/bi'
import {blockBase, blockFieldsets, blockGroups} from '../blockBase'

// Big number + label — resource figures, production targets, ROI bands.
export default {
  name: 'fsStat',
  title: 'Stat',
  type: 'object',
  icon: BiTrendingUp,
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    {
      name: 'value',
      title: 'Figure',
      description: 'The big number, e.g. "58.0Mlb" or "2Mlb p.a.".',
      type: 'string',
      group: 'content',
      validation: (Rule) => Rule.required(),
    },
    {name: 'label', title: 'Label', type: 'string', group: 'content'},
    {name: 'caption', title: 'Small print', type: 'string', group: 'content'},
    ...blockBase(),
  ],
  initialValue: {textAlign: 'center'},
  preview: {
    select: {title: 'value', subtitle: 'label'},
    prepare: ({title, subtitle}) => ({title: title || 'Stat', subtitle: subtitle || 'Stat'}),
  },
}
