import {BiText} from 'react-icons/bi'
import {
  blockBase,
  blockFieldsets,
  blockGroups,
  buttonStyleField,
  eyebrowField,
  eyebrowStyleFields,
  headingSpacingField,
  headingScaleFields,
  listStyleField,
  taglineColorField,
  taglineField,
} from '../blockBase'
import {BODY_COLUMN_OPTIONS, MEASURE_OPTIONS, TEXT_SIZE_OPTIONS} from '../tokens'

export default {
  name: 'fsRichText',
  title: 'Text',
  type: 'object',
  icon: BiText,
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
    taglineField,
    {name: 'body', title: 'Body', type: 'content', group: 'content'},
    {
      name: 'buttons',
      title: 'Buttons',
      type: 'array',
      of: [{type: 'button'}],
      group: 'content',
    },
    {
      name: 'buttonNote',
      title: 'Small print',
      description: 'Small grey text at the end of the block, under any buttons, e.g. "Opens an email to info@ectltd.com.au".',
      type: 'content',
      group: 'content',
    },
    {
      name: 'buttonNoteSpacing',
      title: 'Space above the small print',
      type: 'string',
      group: 'layout',
      options: {
        list: [
          {title: 'Close (12px)', value: 'close'},
          {title: 'Normal (16px)', value: 'normal'},
          {title: 'Apart (32px)', value: 'apart'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'close',
      hidden: ({parent}) => !parent?.buttonNote?.length,
    },
    {
      name: 'buttonNoteSize',
      title: 'Small print style',
      type: 'string',
      group: 'style',
      options: {
        list: [
          {title: 'Small and grey (14px)', value: 'small'},
          {title: 'Body (16px, like the copy above)', value: 'body'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'small',
      hidden: ({parent}) => !parent?.buttonNote?.length,
    },
    {
      name: 'textSize',
      title: 'Body text size',
      type: 'string',
      group: 'style',
      options: {list: TEXT_SIZE_OPTIONS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'base',
    },
    {
      name: 'bodyColumns',
      title: 'Body columns',
      description:
        'Flows the body copy into two columns on desktop. The heading always spans the full width.',
      type: 'string',
      group: 'style',
      options: {list: BODY_COLUMN_OPTIONS, layout: 'radio', direction: 'horizontal'},
      initialValue: '1',
    },
    {
      name: 'measure',
      title: 'Body line length',
      description:
        'Keeps long copy readable in a wide block. The heading still spans the full width.',
      type: 'string',
      group: 'style',
      options: {list: MEASURE_OPTIONS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'full',
    },
    ...eyebrowStyleFields,
    taglineColorField,
    listStyleField,
    {
      name: 'pinButtons',
      title: 'Keep buttons at the bottom',
      description: 'Lines the buttons up along the foot of the card when cards in a row have different amounts of text.',
      type: 'boolean',
      group: 'style',
      initialValue: false,
    },
    headingSpacingField,
    {
      // The design's .head and .cta: the heading on the left, its intro or
      // buttons on the right, falling underneath when there isn't room.
      name: 'beside',
      title: 'Beside the heading',
      description:
        'Puts the intro text or the buttons to the right of the heading when there is room, and underneath when there is not.',
      type: 'string',
      group: 'layout',
      options: {
        list: [
          {title: 'Nothing (stacked)', value: 'none'},
          {title: 'Intro text', value: 'intro'},
          {title: 'Buttons', value: 'buttons'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'none',
      hidden: ({parent}) => !parent?.heading,
    },
    {
      // The heading still structures the page for screen readers and search
      // engines, it just isn't drawn (e.g. "Properties of MXene" over a row
      // whose items speak for themselves).
      name: 'hideHeading',
      title: 'Hide the heading visually',
      description: 'Keeps the heading for screen readers and search engines but does not show it.',
      type: 'boolean',
      group: 'style',
      initialValue: false,
      hidden: ({parent}) => !parent?.heading,
    },
    ...headingScaleFields,
    buttonStyleField,
    ...blockBase(),
  ],
  preview: {
    select: {title: 'heading', body: 'body'},
    prepare: ({title, body}) => ({
      title: title || body?.[0]?.children?.[0]?.text || 'Text',
      subtitle: 'Text',
    }),
  },
}
