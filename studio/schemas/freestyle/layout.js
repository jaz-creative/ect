import LayoutPresetInput from './components/LayoutPresetInput'
import {ALIGN_OPTIONS, GAP_OPTIONS} from './tokens'

// The layout brain of a Freestyle section (and of a Row-within block).
// Everything is a token; the only escape hatch is `customTracks`, which is a
// validated list of 12-col span units — never free-text CSS.
export default {
  name: 'freestyleLayout',
  title: 'Layout',
  type: 'object',
  fields: [
    {
      name: 'preset',
      title: 'Columns',
      type: 'string',
      components: {input: LayoutPresetInput},
      initialValue: '2',
    },
    {
      name: 'customTracks',
      title: 'Custom column widths',
      description:
        'Width of each column in twelfths of the row; they must add up to 12. e.g. 8 + 4 = a wide left column, 3 + 6 + 3 = a wide centre.',
      type: 'array',
      of: [{type: 'number'}],
      hidden: ({parent}) => parent?.preset !== 'custom',
      validation: (Rule) =>
        Rule.custom((tracks, context) => {
          if (context.parent?.preset !== 'custom') return true
          if (!tracks?.length) return 'Add at least two column widths'
          if (tracks.length < 2 || tracks.length > 6) return 'Use between 2 and 6 columns'
          if (tracks.some((t) => !Number.isInteger(t) || t < 1 || t > 11))
            return 'Each width must be a whole number between 1 and 11'
          const sum = tracks.reduce((a, b) => a + b, 0)
          return sum === 12 || `Widths must add up to 12 (currently ${sum})`
        }),
    },
    {
      name: 'gap',
      title: 'Space between blocks',
      type: 'string',
      options: {list: GAP_OPTIONS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'normal',
    },
    {
      name: 'alignY',
      title: 'Vertical alignment',
      description: '"Stretch" keeps side-by-side cards the same height.',
      type: 'string',
      options: {list: ALIGN_OPTIONS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'stretch',
    },
    {
      name: 'tabletTwoUp',
      title: 'Keep two columns on tablet',
      description:
        'Advanced. By default 3- and 4-column layouts collapse to one column below desktop; this keeps them 2-up on tablet.',
      type: 'boolean',
      initialValue: false,
      hidden: ({parent}) => ['1', '2'].includes(parent?.preset),
    },
    {
      name: 'phoneTwoUp',
      title: 'Keep two columns on phones',
      description: 'Advanced. For two short items side by side, like the office and postal addresses.',
      type: 'boolean',
      initialValue: false,
      hidden: ({parent}) => parent?.preset !== '2',
    },
  ],
  options: {collapsible: false},
}
