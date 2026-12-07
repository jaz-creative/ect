import {BiTargetLock} from 'react-icons/bi'
import {
  blockBase,
  blockFieldsets,
  blockGroups,
  buttonStyleField,
  eyebrowField,
  eyebrowStyleFields,
  headingScaleFields,
} from '../blockBase'

export default {
  name: 'fsCta',
  title: 'Call to Action',
  type: 'object',
  icon: BiTargetLock,
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    eyebrowField,
    {
      name: 'heading',
      title: 'Heading',
      type: 'string',
      group: 'content',
      description: 'Wrap words in *asterisks* to colour just those words. The accent colour is in the Style tab.',
    },
    {name: 'text', title: 'Supporting line', type: 'text', rows: 2, group: 'content'},
    {
      name: 'buttons',
      title: 'Buttons',
      type: 'array',
      of: [{type: 'button'}],
      group: 'content',
      validation: (Rule) => Rule.min(1).warning('A call to action usually needs a button'),
    },
    ...eyebrowStyleFields,
    ...headingScaleFields,
    buttonStyleField,
    ...blockBase(),
  ],
  initialValue: {textAlign: 'center'},
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Call to Action', subtitle: 'Call to Action'}),
  },
}
