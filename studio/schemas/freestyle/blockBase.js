import {createColorTokenInput} from './components/ColorTokenInput'
import SpanPickerInput from './components/SpanPickerInput'
import {
  ANIMATION_OPTIONS,
  BUTTON_STYLE_OPTIONS,
  EYEBROW_COLOR_OPTIONS,
  EYEBROW_SIZE_OPTIONS,
  BLEED_OPTIONS,
  BLOCK_BACKGROUND_OPTIONS,
  BORDER_COLOR_OPTIONS,
  BORDER_WIDTH_OPTIONS,
  HEADING_ACCENT_OPTIONS,
  HEADING_COLOR_OPTIONS,
  HEADING_LEVEL_OPTIONS,
  HEADING_MEASURE_OPTIONS,
  HEADING_SIZE_OPTIONS,
  HEADING_SPACING_OPTIONS,
  LIST_STYLE_OPTIONS,
  MOBILE_ORDER_OPTIONS,
  TAGLINE_COLOR_OPTIONS,
  PADDING_OPTIONS,
  RADIUS_OPTIONS,
  SELF_ALIGN_OPTIONS,
  TEXT_ALIGN_OPTIONS,
  TEXT_COLOR_OPTIONS,
  TOKEN_SWATCHES,
} from './tokens'

const SwatchInput = createColorTokenInput(TOKEN_SWATCHES)

// Shared plumbing for every Freestyle block. The hierarchy the whole system
// hangs off: Content tab opens by default (all a client ever needs), Layout
// and Style hold the designer controls, and the rare/risky bits sit inside a
// collapsed "Advanced" fieldset within those tabs.

export const blockGroups = [
  {name: 'content', title: 'Content', default: true},
  {name: 'layout', title: 'Layout'},
  {name: 'style', title: 'Style'},
]

export const blockFieldsets = [
  {
    name: 'advanced',
    title: 'Advanced',
    options: {collapsible: true, collapsed: true},
  },
]

// A block is "boxed" (card-like) once it has a background OR a border —
// either unlocks the padding/corner/shadow controls.
const noBox = ({parent}) =>
  (parent?.background || 'none') === 'none' && (parent?.borderColor || 'none') === 'none'

// Layout tab — visual span picker up front, placement overrides under Advanced.
export const blockLayoutFields = [
  {
    name: 'span',
    title: 'Width (columns to span)',
    type: 'number',
    group: 'layout',
    components: {input: SpanPickerInput},
    initialValue: 1,
    validation: (Rule) => Rule.min(1).max(4).integer(),
  },
  {
    name: 'bleed',
    title: 'Bleed (escape the container)',
    description:
      'Stretch this block past the section content width to the browser edge. "Both edges" suits single-column banners; "Left/Right edge only" lets an image bleed out one side while the other column stays aligned. Use it on the block that touches that edge.',
    type: 'string',
    group: 'layout',
    fieldset: 'advanced',
    options: {list: BLEED_OPTIONS, layout: 'radio', direction: 'horizontal'},
    initialValue: 'none',
  },
  {
    name: 'alignSelf',
    title: 'Vertical position in the row',
    description:
      'Override the section’s vertical alignment for just this block, e.g. centre a boxed stat against taller neighbours.',
    type: 'string',
    group: 'layout',
    options: {list: SELF_ALIGN_OPTIONS, layout: 'radio', direction: 'horizontal'},
    initialValue: 'auto',
  },
  {
    name: 'mobileOrder',
    title: 'Order on mobile',
    type: 'string',
    group: 'layout',
    fieldset: 'advanced',
    options: {list: MOBILE_ORDER_OPTIONS, layout: 'radio', direction: 'horizontal'},
    initialValue: 'none',
  },
  {
    name: 'hideOnMobile',
    title: 'Hide on mobile',
    type: 'boolean',
    group: 'layout',
    fieldset: 'advanced',
    initialValue: false,
  },
  {
    name: 'hideOnDesktop',
    title: 'Hide on desktop',
    type: 'boolean',
    group: 'layout',
    fieldset: 'advanced',
    initialValue: false,
  },
]

// Style tab — background token first; the box controls only appear once a
// background is set (a padded transparent block is how pages go wonky).
export const blockStyleFields = [
  {
    name: 'background',
    title: 'Block background',
    description: 'Setting a background turns the block into a card.',
    type: 'string',
    group: 'style',
    options: {list: BLOCK_BACKGROUND_OPTIONS},
    components: {input: SwatchInput},
    initialValue: 'none',
  },
  {
    // Pulls a block up under the one above, e.g. a source note under a table
    // or a row of cards, instead of leaving the full section gap.
    name: 'closeAbove',
    title: 'Sit close to the block above',
    description: 'For small print and source notes that belong to the block above them.',
    type: 'boolean',
    group: 'layout',
    initialValue: false,
  },
  {
    name: 'closeAboveSpace',
    title: 'Space above',
    type: 'string',
    group: 'layout',
    options: {
      list: [
        {title: 'Close (12px)', value: 'close'},
        {title: 'A little more (24px)', value: 'more'},
      ],
      layout: 'radio',
      direction: 'horizontal',
    },
    initialValue: 'close',
    hidden: ({parent}) => !parent?.closeAbove,
  },
  {
    name: 'justifySelf',
    title: 'Push to the right',
    description: 'Sits the block against the right edge of its column (an intro beside a heading, buttons beside a call to action). Desktop only.',
    type: 'boolean',
    group: 'layout',
    initialValue: false,
  },
  {
    // ECT: a thick coloured rule across the top of a block (the platform
    // steps). Unlike a border it doesn't box the block into a card.
    name: 'topRule',
    title: 'Accent rule above',
    type: 'string',
    group: 'style',
    options: {
      list: [
        {title: 'None', value: 'none'},
        {title: 'Navy', value: 'primary'},
        {title: 'Teal (PFAS)', value: 'accentAlt'},
        {title: 'Hairline', value: 'grey'},
      ],
      layout: 'radio',
      direction: 'horizontal',
    },
    initialValue: 'none',
  },
  {
    name: 'borderColor',
    title: 'Border',
    description: 'A border also turns the block into a card, with or without a background.',
    type: 'string',
    group: 'style',
    options: {list: BORDER_COLOR_OPTIONS},
    components: {input: SwatchInput},
    initialValue: 'none',
  },
  {
    name: 'borderWidth',
    title: 'Border thickness',
    type: 'string',
    group: 'style',
    options: {list: BORDER_WIDTH_OPTIONS, layout: 'radio', direction: 'horizontal'},
    initialValue: '1',
    hidden: ({parent}) => (parent?.borderColor || 'none') === 'none',
  },
  {
    name: 'padding',
    title: 'Card padding',
    type: 'string',
    group: 'style',
    options: {list: PADDING_OPTIONS, layout: 'radio', direction: 'horizontal'},
    initialValue: 'md',
    hidden: noBox,
  },
  {
    name: 'corners',
    title: 'Card corners',
    type: 'string',
    group: 'style',
    options: {list: RADIUS_OPTIONS, layout: 'radio', direction: 'horizontal'},
    initialValue: 'none',
    hidden: noBox,
  },
  {
    name: 'shadow',
    title: 'Card shadow',
    type: 'boolean',
    group: 'style',
    initialValue: false,
    hidden: noBox,
  },
  {
    name: 'headingColor',
    title: 'Heading colour',
    description: '"Auto" picks white on dark surfaces, primary blue on light ones.',
    type: 'string',
    group: 'style',
    options: {list: HEADING_COLOR_OPTIONS},
    components: {input: SwatchInput},
    initialValue: 'auto',
  },
  {
    name: 'headingAccent',
    title: 'Heading accent colour',
    description:
      'Wrap words in *asterisks* in the heading to colour just those words, e.g. "Destroying *forever chemicals*, not moving them".',
    type: 'string',
    group: 'style',
    options: {list: HEADING_ACCENT_OPTIONS},
    components: {input: SwatchInput},
    initialValue: 'auto',
  },
  {
    name: 'textColor',
    title: 'Body text colour',
    type: 'string',
    group: 'style',
    options: {list: TEXT_COLOR_OPTIONS},
    components: {input: SwatchInput},
    initialValue: 'auto',
  },
  {
    name: 'textAlign',
    title: 'Text alignment',
    type: 'string',
    group: 'style',
    options: {list: TEXT_ALIGN_OPTIONS, layout: 'radio', direction: 'horizontal'},
    initialValue: 'left',
  },
  {
    name: 'animation',
    title: 'Entrance animation',
    type: 'string',
    group: 'style',
    fieldset: 'advanced',
    options: {list: ANIMATION_OPTIONS, layout: 'dropdown'},
    initialValue: 'inherit',
  },
]

// Small uppercase label above a block's heading ("Contact", "Offices"). It
// names the band; the heading says something. Accent on dark, primary on light.
export const eyebrowField = {
  name: 'eyebrow',
  title: 'Eyebrow',
  description: 'Optional small uppercase label above the heading, e.g. "Contact".',
  type: 'string',
  group: 'content',
}

// Eyebrow size and colour, shown once there's an eyebrow to style.
export const eyebrowStyleFields = [
  {
    name: 'eyebrowSize',
    title: 'Eyebrow size',
    type: 'string',
    group: 'style',
    options: {list: EYEBROW_SIZE_OPTIONS, layout: 'radio', direction: 'horizontal'},
    initialValue: 'base',
    hidden: ({parent}) => !parent?.eyebrow,
  },
  {
    name: 'eyebrowColor',
    title: 'Eyebrow colour',
    type: 'string',
    group: 'style',
    options: {list: EYEBROW_COLOR_OPTIONS},
    components: {input: SwatchInput},
    initialValue: 'auto',
    hidden: ({parent}) => !parent?.eyebrow,
  },
]

// Space under a Text block's heading.
export const headingSpacingField = {
  name: 'headingSpacing',
  title: 'Space below heading',
  type: 'string',
  group: 'style',
  options: {list: HEADING_SPACING_OPTIONS, layout: 'radio', direction: 'horizontal'},
  initialValue: 'auto',
  hidden: ({parent}) => !parent?.heading,
}

// Heading scale + semantic level. Shared by the blocks that carry a section
// heading (Text, Call to Action) so there's one definition of the type scale.
// Cards keep their own smaller heading and don't use these.
export const headingScaleFields = [
  {
    name: 'headingSize',
    title: 'Heading size',
    type: 'string',
    group: 'style',
    options: {list: HEADING_SIZE_OPTIONS, layout: 'radio', direction: 'horizontal'},
    initialValue: 'base',
  },
  {
    name: 'headingMeasure',
    title: 'Heading line length',
    description: 'Caps how wide a big heading runs, so it breaks into lines the way the design does.',
    type: 'string',
    group: 'style',
    options: {list: HEADING_MEASURE_OPTIONS, layout: 'radio', direction: 'horizontal'},
    initialValue: 'full',
  },
  {
    name: 'headingLevel',
    title: 'Heading level',
    description:
      'Use "Section heading" for the main heading of a section: it keeps the page readable for screen readers and search engines. Size is set separately above.',
    type: 'string',
    group: 'style',
    fieldset: 'advanced',
    options: {list: HEADING_LEVEL_OPTIONS, layout: 'radio', direction: 'horizontal'},
    initialValue: 'h3',
  },
]

// Button appearance, for the blocks that can carry buttons.
export const buttonStyleField = {
  name: 'buttonStyle',
  title: 'Button style',
  description:
    '"Auto" picks solid yellow on dark backgrounds and solid blue on light ones. Set it explicitly on a band that shades from dark to light.',
  type: 'string',
  group: 'style',
  options: {list: BUTTON_STYLE_OPTIONS, layout: 'radio', direction: 'horizontal'},
  initialValue: 'auto',
  hidden: ({parent}) => !parent?.buttons?.length,
}

// Convenience: everything a block needs besides its own content fields.
export const blockBase = () => [...blockLayoutFields, ...blockStyleFields]

// A short line straight under the heading ("Near-term focus: defence and
// advanced materials"). Smaller and coloured, so it reads as part of the title.
export const taglineField = {
  name: 'tagline',
  title: 'Tagline',
  description: 'Optional short line straight under the heading.',
  type: 'string',
  group: 'content',
}

export const taglineColorField = {
  name: 'taglineColor',
  title: 'Tagline colour',
  type: 'string',
  group: 'style',
  options: {list: TAGLINE_COLOR_OPTIONS, layout: 'radio', direction: 'horizontal'},
  initialValue: 'auto',
  hidden: ({parent}) => !parent?.tagline,
}

export const listStyleField = {
  name: 'listStyle',
  title: 'Bullet list style',
  description:
    '"Ruled" drops the bullets and puts a hairline above each item. "Flow" draws a numbered list as steps joined by a line.',
  type: 'string',
  group: 'style',
  options: {list: LIST_STYLE_OPTIONS, layout: 'radio', direction: 'horizontal'},
  initialValue: 'bullets',
}
