import {BiShapePolygon} from 'react-icons/bi'
import {backgroundField} from '../objects/backgrounds'
import {presetByValue, SECTION_RULE_OPTIONS, SPACING_OPTIONS, WIDTH_OPTIONS} from './tokens'

// Freestyle — the open-ended section. A validated layout (visual preset
// picker) filled with typed blocks. Tabs enforce the hierarchy: Content is
// what clients see first; Layout and Style are the designer's tools.
export default {
  name: 'freestyleSection',
  title: 'Freestyle',
  type: 'object',
  icon: BiShapePolygon,
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'layout', title: 'Layout'},
    {name: 'style', title: 'Style'},
  ],
  fieldsets: [
    {name: 'advanced', title: 'Advanced', options: {collapsible: true, collapsed: true}},
  ],
  fields: [
    {
      name: 'label',
      title: 'Section name',
      description: 'Internal only: keeps the page list readable. Not shown on the site.',
      type: 'string',
      group: 'content',
    },
    {
      name: 'blocks',
      title: 'Blocks',
      type: 'array',
      group: 'content',
      of: [
        {type: 'fsRichText'},
        {type: 'fsMedia'},
        {type: 'fsCard'},
        {type: 'fsCta'},
        {type: 'fsVideo'},
        {type: 'fsStat'},
        {type: 'fsDetails'},
        {type: 'fsQuote'},
        {type: 'fsSubgrid'},
        {type: 'fsFigures'},
        {type: 'fsTimeline'},
        {type: 'fsNotice'},
        {type: 'fsAnnouncements'},
        {type: 'fsMxeneLayers'},
        {type: 'fsTable'},
        {type: 'fsDocuments'},
        {type: 'fsSharePrice'},
        {type: 'fsSubscribe'},
        {type: 'fsDocumentArchive'},
        {type: 'fsForm'},
        {type: 'fsEmbed'}, // escape hatch — deliberately last
      ],
    },
    {name: 'layout', title: 'Layout', type: 'freestyleLayout', group: 'layout'},
    {
      name: 'width',
      title: 'Content width',
      description: 'The background always runs full width; this sets the content area.',
      type: 'string',
      group: 'layout',
      options: {list: WIDTH_OPTIONS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'contained',
    },
    {...backgroundField(), group: 'style'},
    {
      // The band's colour then becomes a TINT over the photograph rather than
      // a flat fill: the photo drops to 70% and the brand gradient multiplies
      // over it. Doing it as a
      // token keeps white type legible on any photograph an editor picks.
      name: 'backgroundImage',
      title: 'Background photograph',
      description:
        'Runs the full width behind the section. The Background colour above tints it, so type stays readable over any photo.',
      type: 'appImage',
      group: 'style',
    },
    {
      name: 'spacing',
      title: 'Vertical spacing',
      description:
        'Space above and below the section. "Normal" follows the site rhythm (a white first section still tucks under the hero automatically).',
      type: 'string',
      group: 'style',
      options: {list: SPACING_OPTIONS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'normal',
    },
    {
      name: 'rules',
      title: 'Hairlines',
      description: 'Full-width rules at the top and/or bottom of the section.',
      type: 'string',
      group: 'style',
      options: {list: SECTION_RULE_OPTIONS, layout: 'radio', direction: 'horizontal'},
      initialValue: 'none',
    },
    {
      name: 'anchorId',
      title: 'Anchor ID',
      description:
        'Advanced. Lets links jump straight to this section, e.g. "announcements" → /investors#announcements.',
      type: 'string',
      group: 'style',
      fieldset: 'advanced',
      validation: (Rule) =>
        Rule.regex(/^[a-z0-9-]*$/, {name: 'lowercase letters, numbers and dashes'}),
    },
    {
      name: 'hiddenUntilLinked',
      title: 'Hidden until linked to',
      description:
        'Advanced. Needs an Anchor ID. The section stays hidden until a button or link on the page points at it (e.g. "#shaw-and-partners"), then opens and scrolls into view. Opening another such section closes this one.',
      type: 'boolean',
      group: 'style',
      fieldset: 'advanced',
      initialValue: false,
    },
  ],
  preview: {
    // Studio v6 doesn't return whole arrays through preview `select`, so the
    // block count is derived from indexed probes (shows "10+" past ten).
    select: {
      label: 'label',
      preset: 'layout.preset',
      firstHeading: 'blocks.0.heading',
      ...Object.fromEntries(
        Array.from({length: 10}, (_, i) => [`b${i}`, `blocks.${i}._type`])
      ),
    },
    prepare: ({label, preset, firstHeading, ...probes}) => {
      const count = Object.values(probes).filter(Boolean).length
      const blocks = count === 10 ? '10+ blocks' : `${count} block${count === 1 ? '' : 's'}`
      return {
        title: label || firstHeading || 'Freestyle',
        subtitle: `Freestyle · ${presetByValue(preset).title} · ${blocks}`,
      }
    },
  },
}
