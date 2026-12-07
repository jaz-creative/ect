import {BiGridAlt} from 'react-icons/bi'
import {blockBase, blockFieldsets, blockGroups} from '../blockBase'
import {presetByValue} from '../tokens'

// A nested mini-grid — one level deep only (a subgrid cannot contain another
// subgrid; two levels is where editors get lost). Reuses the exact same block
// types and layout object as the section itself, so there is one definition of
// everything rather than a duplicated parallel schema.
export const SUBGRID_BLOCK_TYPES = [
  {type: 'fsRichText'},
  {type: 'fsMedia'},
  {type: 'fsCard'},
  {type: 'fsCta'},
  {type: 'fsVideo'},
  {type: 'fsStat'},
  {type: 'fsDetails'},
  {type: 'fsQuote'},
  {type: 'fsForm'},
  {type: 'fsFigures'},
  {type: 'fsTimeline'},
  {type: 'fsNotice'},
  {type: 'fsAnnouncements'},
  {type: 'fsTable'},
  {type: 'fsDocuments'},
  {type: 'fsSharePrice'},
  {type: 'fsSubscribe'},
  {type: 'fsDocumentArchive'},
  {type: 'fsEmbed'},
]

export default {
  name: 'fsSubgrid',
  title: 'Row (nested grid)',
  type: 'object',
  icon: BiGridAlt,
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    {
      name: 'blocks',
      title: 'Blocks',
      type: 'array',
      of: SUBGRID_BLOCK_TYPES,
      group: 'content',
    },
    {name: 'layout', title: 'Layout', type: 'freestyleLayout', group: 'layout'},
    {
      // A decoration, not content: it is set into the bottom-left of the card
      // and multiplied into it, so it can overlap the blocks and run past the
      // card's padding — neither of which a block is allowed to do.
      name: 'watermark',
      title: 'Watermark image',
      description:
        'Optional decoration, blended into the bottom-left of the row’s card. Needs a card background to sit on. Keep it low-contrast: text sits over it.',
      type: 'appImage',
      group: 'style',
      fieldset: 'advanced',
    },
    ...blockBase(),
  ],
  preview: {
    // Indexed probes instead of selecting the array — see freestyleSection.
    select: {
      preset: 'layout.preset',
      ...Object.fromEntries(
        Array.from({length: 10}, (_, i) => [`b${i}`, `blocks.${i}._type`])
      ),
    },
    prepare: ({preset, ...probes}) => {
      const count = Object.values(probes).filter(Boolean).length
      return {
        title: `Row · ${presetByValue(preset).title}`,
        subtitle: count === 10 ? '10+ blocks' : `${count} block${count === 1 ? '' : 's'}`,
      }
    },
  },
}
