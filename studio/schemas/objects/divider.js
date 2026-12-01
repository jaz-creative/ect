import {defineType, defineField} from 'sanity'
import {BiMinus} from 'react-icons/bi'

// A visual break inside long technical body copy, so a project page can
// separate (say) Geology from Metallurgy without inventing a heading.
export const dividerType = defineType({
  name: 'contentDivider',
  title: 'Divider',
  type: 'object',
  icon: BiMinus,
  fields: [
    defineField({
      name: 'style',
      title: 'Style',
      type: 'string',
      options: {
        list: [
          {title: 'Hairline rule', value: 'line'},
          {title: 'Short accent rule', value: 'accent'},
          {title: 'Blank space only', value: 'space'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'line',
    }),
  ],
  preview: {
    select: {style: 'style'},
    prepare: ({style}) => ({title: 'Divider', subtitle: style || 'line'}),
  },
})
