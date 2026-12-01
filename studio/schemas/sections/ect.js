/**
 * ECT section types.
 *
 * Each one maps to a section of the approved design (design/approved-build)
 * and renders with the design's own CSS (web/src/app/styles/ect.css), so the
 * layout is fixed and the editor manages the words, links and images. General
 * pages can still use the Freestyle builder; these are for the bespoke bands.
 */

const band = {
  name: 'band',
  title: 'Background',
  type: 'string',
  options: {
    list: [
      {title: 'White', value: 'white'},
      {title: 'Paper (light grey)', value: 'paper'},
      {title: 'Sky (light blue)', value: 'sky'},
      {title: 'Navy (dark)', value: 'dark'},
    ],
    layout: 'radio',
    direction: 'horizontal',
  },
  initialValue: 'white',
}

const anchor = {
  name: 'anchor',
  title: 'Anchor',
  type: 'string',
  description: 'Optional. Lets other pages link straight to this section, e.g. "announcements" for /investors#announcements.',
  validation: (Rule) => Rule.regex(/^[a-z0-9-]+$/, {name: 'lowercase letters, numbers and dashes'}),
}

const heading = {name: 'heading', title: 'Heading', type: 'string', validation: (Rule) => Rule.required()}
const lede = {name: 'lede', title: 'Intro', type: 'text', rows: 3}

const variant = {
  name: 'variant',
  title: 'Colour',
  type: 'string',
  options: {
    list: [
      {title: 'MXene (navy)', value: 'mx'},
      {title: 'PFAS (teal)', value: 'pf'},
    ],
    layout: 'radio',
    direction: 'horizontal',
  },
  initialValue: 'mx',
}

const links = (title = 'Links') => ({
  name: 'links',
  title,
  type: 'array',
  of: [{type: 'ectLink'}],
})

const preview = (subtitle) => ({
  select: {title: 'heading'},
  prepare: ({title}) => ({title: title || '(no heading)', subtitle}),
})

export const ectLink = {
  name: 'ectLink',
  title: 'Link',
  type: 'object',
  fields: [
    {name: 'label', title: 'Label', type: 'string', validation: (Rule) => Rule.required()},
    {
      name: 'href',
      title: 'Link to',
      type: 'string',
      description:
        'A page path (/mxenes), an anchor (/investors#announcements), a full web address (https://...) or an email (mailto:info@ectltd.com.au).',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'style',
      title: 'Style',
      type: 'string',
      options: {
        list: [
          {title: 'Solid button', value: 'solid'},
          {title: 'Outline button', value: 'ghost'},
          {title: 'Text link', value: 'text'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'solid',
    },
  ],
  preview: {select: {title: 'label', subtitle: 'href'}},
}

export const ectHero = {
  name: 'ectHero',
  title: 'ECT: Home hero',
  type: 'object',
  fields: [
    heading,
    lede,
    links('Buttons'),
    {
      name: 'caption',
      title: 'Animation caption',
      type: 'string',
      description: 'Sits under the animated MXene layers.',
    },
    {
      name: 'pulse',
      title: 'Latest news strip',
      type: 'object',
      options: {collapsible: true},
      fields: [
        {name: 'date', title: 'Date', type: 'date'},
        {name: 'text', title: 'Text', type: 'string'},
        {name: 'link', title: 'Link', type: 'ectLink'},
      ],
    },
  ],
  preview: preview('Home hero'),
}

export const ectApps = {
  name: 'ectApps',
  title: 'ECT: Two applications',
  type: 'object',
  fields: [
    band,
    anchor,
    heading,
    lede,
    {
      name: 'apps',
      title: 'Applications',
      type: 'array',
      validation: (Rule) => Rule.max(2),
      of: [
        {
          type: 'object',
          name: 'ectApp',
          fields: [
            variant,
            {name: 'title', title: 'Title', type: 'string'},
            {name: 'tag', title: 'Tagline', type: 'string'},
            {name: 'body', title: 'Text', type: 'text', rows: 3},
            {name: 'points', title: 'Points', type: 'array', of: [{type: 'string'}]},
            links(),
          ],
          preview: {select: {title: 'title', subtitle: 'tag'}},
        },
      ],
    },
  ],
  preview: preview('Two applications'),
}

export const ectSteps = {
  name: 'ectSteps',
  title: 'ECT: Explainer steps',
  type: 'object',
  fields: [
    band,
    anchor,
    heading,
    lede,
    {
      name: 'steps',
      title: 'Steps',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'ectStep',
          fields: [
            variant,
            {name: 'title', title: 'Title', type: 'string'},
            {name: 'text', title: 'Text', type: 'text', rows: 3},
          ],
          preview: {select: {title: 'title', subtitle: 'text'}},
        },
      ],
    },
    links(),
  ],
  preview: preview('Explainer steps'),
}

export const ectFigures = {
  name: 'ectFigures',
  title: 'ECT: Text and figures table',
  type: 'object',
  fields: [
    band,
    anchor,
    heading,
    lede,
    links(),
    variant,
    {
      name: 'rows',
      title: 'Figures',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'ectFigure',
          fields: [
            {name: 'value', title: 'Figure', type: 'string', description: 'e.g. 92 dB'},
            {name: 'meaning', title: 'What it means', type: 'text', rows: 2},
            {name: 'source', title: 'Source', type: 'string'},
          ],
          preview: {select: {title: 'value', subtitle: 'meaning'}},
        },
      ],
    },
    {name: 'note', title: 'Note under the table', type: 'string'},
  ],
  preview: preview('Text and figures table'),
}

export const ectTimeline = {
  name: 'ectTimeline',
  title: 'ECT: Text and timeline',
  type: 'object',
  fields: [
    band,
    anchor,
    heading,
    lede,
    {
      name: 'image',
      title: 'Image',
      type: 'image',
      options: {hotspot: true},
      fields: [{name: 'alt', title: 'Alt text', type: 'string'}],
    },
    {name: 'caption', title: 'Image caption', type: 'string'},
    variant,
    {
      name: 'items',
      title: 'Milestones',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'ectMilestone',
          fields: [
            {
              name: 'status',
              title: 'Status',
              type: 'string',
              options: {
                list: [
                  {title: 'Done', value: 'done'},
                  {title: 'Next', value: 'next'},
                ],
                layout: 'radio',
                direction: 'horizontal',
              },
              initialValue: 'done',
            },
            {
              name: 'when',
              title: 'When',
              type: 'string',
              description: 'As it should read, e.g. "August 2026" or "2 November 2026". Leave empty on a "Next" item.',
            },
            {name: 'title', title: 'Title', type: 'string'},
            {name: 'text', title: 'Text', type: 'text', rows: 2},
          ],
          preview: {select: {title: 'title', subtitle: 'when'}},
        },
      ],
    },
  ],
  preview: preview('Text and timeline'),
}

export const ectChain = {
  name: 'ectChain',
  title: 'ECT: Partner row',
  type: 'object',
  fields: [
    band,
    anchor,
    heading,
    {
      name: 'items',
      title: 'Partners',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'ectPartner',
          fields: [
            {name: 'who', title: 'Name', type: 'string'},
            {name: 'what', title: 'Relationship', type: 'string'},
            {name: 'text', title: 'Text', type: 'text', rows: 2},
          ],
          preview: {select: {title: 'who', subtitle: 'what'}},
        },
      ],
    },
  ],
  preview: preview('Partner row'),
}

export const ectAnnouncements = {
  name: 'ectAnnouncements',
  title: 'ECT: Latest announcements',
  type: 'object',
  description: 'Pulled automatically from the ASX feed (WebLink).',
  fields: [
    band,
    anchor,
    heading,
    {name: 'count', title: 'How many', type: 'number', initialValue: 3},
    {name: 'link', title: 'Link beside the heading', type: 'ectLink'},
  ],
  preview: preview('Latest announcements (ASX feed)'),
}

export const ectCta = {
  name: 'ectCta',
  title: 'ECT: Closing call to action',
  type: 'object',
  fields: [{...band, initialValue: 'dark'}, anchor, heading, links('Buttons')],
  preview: preview('Closing call to action'),
}

export const ectSectionTypes = [
  ectHero,
  ectApps,
  ectSteps,
  ectFigures,
  ectTimeline,
  ectChain,
  ectAnnouncements,
  ectCta,
]
