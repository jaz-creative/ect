import {BiGroup} from 'react-icons/bi'
import {TEAM_GROUPS} from '../documents/team'

// Lists everyone in one Team group as a grid; selecting a person opens their
// bio. The people themselves are edited under Team, not here, so a bio
// changed once updates every page it appears on.
export default {
  name: 'teamSection',
  title: 'Team',
  type: 'object',
  icon: BiGroup,
  fields: [
    {
      name: 'group',
      title: 'Group',
      type: 'string',
      options: {list: TEAM_GROUPS, layout: 'radio'},
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'title',
      title: 'Heading',
      type: 'string',
      description: 'Optional, e.g. "Wyoming USA" when a page shows more than one group.',
    },
  ],
  preview: {
    select: {group: 'group', title: 'title'},
    prepare({group, title}) {
      const label = TEAM_GROUPS.find((g) => g.value === group)?.title
      return {title: title || label || 'Team', subtitle: `Team · ${label || 'no group'}`}
    },
  },
}
