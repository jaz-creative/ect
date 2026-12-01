import {BiRecycle} from 'react-icons/bi'

// A Freestyle section saved as its own document so it can be linked from many
// pages. Editing a pattern updates EVERY page that references it — the
// preview labels shout this so nobody is surprised.
export default {
  name: 'freestylePattern',
  title: 'Freestyle Patterns',
  type: 'document',
  icon: BiRecycle,
  fields: [
    {
      name: 'title',
      title: 'Pattern name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'note',
      title: 'Where is this used?',
      description: 'Optional note for editors, e.g. "Email alerts band — used on all investor pages".',
      type: 'string',
    },
    {
      name: 'section',
      title: 'Section',
      type: 'freestyleSection',
    },
  ],
  preview: {
    select: {title: 'title', subtitle: 'note'},
    prepare: ({title, subtitle}) => ({
      title,
      subtitle: subtitle || 'Shared pattern — edits apply everywhere it is used',
    }),
  },
}
