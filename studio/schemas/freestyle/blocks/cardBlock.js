import {BiIdCard} from 'react-icons/bi'
import {blockBase, blockFieldsets, blockGroups} from '../blockBase'
import {createColorTokenInput} from '../components/ColorTokenInput'
import {
  BADGE_ACCENT_OPTIONS,
  CARD_BADGE_OPTIONS,
  CARD_LAYOUT_OPTIONS,
  TOKEN_SWATCHES,
} from '../tokens'

// A composed card: optional image on top, heading, copy, link. For ad-hoc
// boxed content prefer a Text block with a background — this one is for
// repeatable tile grids (capabilities, project highlights, board members).
export default {
  name: 'fsCard',
  title: 'Card',
  type: 'object',
  icon: BiIdCard,
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    {
      name: 'cardLayout',
      title: 'Card style',
      description:
        '"Inline badge" is the capability-list card: a small tick or icon at the left with the heading beside it. "Ruled" is the icon-feature treatment — icon above an accent rule, copy beneath. "Pill" is a compact tinted row; it takes its colour from the Badge colour and ignores the block background.',
      type: 'string',
      group: 'content',
      options: {list: CARD_LAYOUT_OPTIONS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'stacked',
    },
    {
      name: 'image',
      title: 'Image (top of card)',
      type: 'appImage',
      group: 'content',
      hidden: ({parent}) => ['inline', 'ruled', 'pill'].includes(parent?.cardLayout),
    },
    {
      name: 'badge',
      title: 'Badge',
      type: 'string',
      group: 'content',
      options: {list: CARD_BADGE_OPTIONS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'tick',
      hidden: ({parent}) => parent?.cardLayout !== 'inline',
    },
    {
      name: 'icon',
      title: 'Icon',
      description: 'Shown above the accent rule on a "Ruled" card, or as the badge on an inline card.',
      type: 'appImage',
      group: 'content',
      hidden: ({parent}) =>
        parent?.cardLayout === 'ruled'
          ? false
          : parent?.cardLayout !== 'inline' || parent?.badge !== 'icon',
    },
    {
      name: 'badgeAccent',
      title: 'Accent colour',
      description: 'Colours the tick badge, the pill tint, or the rule under a "Ruled" card’s icon.',
      type: 'string',
      group: 'style',
      options: {list: BADGE_ACCENT_OPTIONS},
      components: {input: createColorTokenInput(TOKEN_SWATCHES)},
      initialValue: 'auto',
      // Pills and ruled cards are always tinted by this colour; inline cards
      // only when the badge is a tick (an icon image brings its own colour).
      hidden: ({parent}) =>
        ['pill', 'ruled'].includes(parent?.cardLayout)
          ? false
          : parent?.cardLayout !== 'inline' || parent?.badge !== 'tick',
    },
    {
      name: 'heading',
      title: 'Heading',
      type: 'string',
      group: 'content',
      description: 'Wrap words in *asterisks* to colour just those words — accent colour is in the Style tab.',
    },
    {name: 'body', title: 'Body', type: 'content', group: 'content'},
    {name: 'button', title: 'Link button', type: 'button', group: 'content'},
    ...blockBase(),
  ],
  // Cards read as cards by default — white panel, square corners (Peninsula's
  // design language is flat panels, so no shadow unless the editor asks).
  initialValue: {background: 'white'},
  preview: {
    select: {title: 'heading', media: 'image'},
    prepare: ({title, media}) => ({title: title || 'Card', subtitle: 'Card', media}),
  },
}
