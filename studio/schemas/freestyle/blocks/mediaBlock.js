import {BiImageAlt} from 'react-icons/bi'
import {blockBase, blockFieldsets, blockGroups} from '../blockBase'
import {
  MEDIA_ASPECT_OPTIONS,
  MEDIA_FRAME_OPTIONS,
  MEDIA_HEIGHT_OPTIONS,
  MEDIA_MAX_WIDTH_OPTIONS,
} from '../tokens'

export default {
  name: 'fsMedia',
  title: 'Image',
  type: 'object',
  icon: BiImageAlt,
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    {name: 'image', title: 'Image', type: 'appImage', group: 'content'},
    {name: 'caption', title: 'Caption', type: 'string', group: 'content'},
    {
      name: 'frame',
      title: 'Frame',
      type: 'string',
      description: 'A rule drawn tight around the image. Pair with Corners for the rounded, outlined maps.',
      options: {list: MEDIA_FRAME_OPTIONS},
      initialValue: 'none',
      group: 'style',
    },
    {
      name: 'overlayImage',
      title: 'Logo over the image',
      description:
        'Centred over the image — use a reversed (white) logo with a dark tint below, or a full-colour one with a light tint.',
      type: 'appImage',
      group: 'content',
    },
    {
      name: 'overlay',
      title: 'Tint',
      description:
        'Darkens or lightens the image so an overlaid logo stays readable whatever the photo behind it.',
      type: 'string',
      group: 'style',
      options: {
        list: [
          {title: 'None', value: 'none'},
          {title: 'Dark', value: 'dark'},
          {title: 'Light', value: 'light'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'none',
    },
    {
      name: 'aspect',
      title: 'Shape',
      description:
        'Crops the image to a fixed shape that scales with the column — use it to keep a row of images even. A fixed Height below overrides this.',
      type: 'string',
      group: 'layout',
      options: {list: MEDIA_ASPECT_OPTIONS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'auto',
    },
    {
      name: 'height',
      title: 'Height',
      description:
        'A fixed height turns the image into a cropped banner: the width fills the block and the image crops in to fit (keeps the middle in view).',
      type: 'string',
      group: 'layout',
      options: {list: MEDIA_HEIGHT_OPTIONS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'auto',
    },
    {
      name: 'heightCustom',
      title: 'Custom height (px)',
      description:
        'Desktop height in pixels; scales down proportionally on small screens. 120–1200.',
      type: 'number',
      group: 'layout',
      hidden: ({parent}) => parent?.height !== 'custom',
      validation: (Rule) =>
        Rule.custom((v, context) => {
          if (context.parent?.height !== 'custom') return true
          if (typeof v !== 'number') return 'Enter a height in pixels'
          return (v >= 120 && v <= 1200) || 'Between 120 and 1200'
        }),
    },
    {
      name: 'fit',
      title: 'Image fit',
      description:
        '"Natural" keeps the image’s own shape; "Fill" crops it to match the height of blocks beside it. Ignored when a fixed Height is set above.',
      type: 'string',
      group: 'layout',
      options: {
        list: [
          {title: 'Natural', value: 'natural'},
          {title: 'Fill the block', value: 'cover'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'natural',
      hidden: ({parent}) => (parent?.height || 'auto') !== 'auto',
    },
    {
      name: 'maxWidth',
      title: 'Maximum width',
      description:
        'Stops a logo or illustration stretching to the full column width. Align it with the block’s Text alignment (Style tab).',
      type: 'string',
      group: 'layout',
      options: {list: MEDIA_MAX_WIDTH_OPTIONS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'none',
      hidden: ({parent}) => (parent?.height || 'auto') !== 'auto',
    },
    // Corners apply to the image itself, so unlike other blocks the control
    // is always visible (not only when the block is boxed by a background).
    ...blockBase().map((f) =>
      f.name === 'corners' ? {...f, title: 'Corners', hidden: undefined} : f
    ),
  ],
  preview: {
    select: {media: 'image', title: 'caption'},
    prepare: ({media, title}) => ({title: title || 'Image', subtitle: 'Image', media}),
  },
}
