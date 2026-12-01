import {BiRecycle} from 'react-icons/bi'

// Drops a shared Freestyle Pattern into a page's section list by reference.
export default {
  name: 'freestylePatternRef',
  title: 'Shared Pattern (Freestyle)',
  type: 'object',
  icon: BiRecycle,
  fields: [
    {
      name: 'pattern',
      title: 'Pattern',
      type: 'reference',
      to: [{type: 'freestylePattern'}],
      validation: (Rule) => Rule.required(),
    },
  ],
  preview: {
    select: {title: 'pattern.title'},
    prepare: ({title}) => ({
      title: `↻ ${title || 'Choose a pattern'}`,
      subtitle: 'Shared pattern — editing it changes every page that uses it',
    }),
  },
}
