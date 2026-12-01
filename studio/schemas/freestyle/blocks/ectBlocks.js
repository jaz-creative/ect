import {BiCalendarEvent, BiListUl, BiNews, BiPulse, BiTable} from 'react-icons/bi'
import {blockBase, blockFieldsets, blockGroups} from '../blockBase'

// Freestyle blocks added for the ECT design (design/approved-build). Same
// shape as the core blocks: Content tab first, then the shared Layout and
// Style controls from blockBase, so they sit in any section or Row and take
// span, background, border and alignment like everything else.

const colourField = {
  name: 'colour',
  title: 'Colour',
  description: 'Navy for MXene content, teal for PFAS.',
  type: 'string',
  group: 'style',
  options: {
    list: [
      {title: 'Navy (MXene)', value: 'primary'},
      {title: 'Teal (PFAS)', value: 'accentAlt'},
    ],
    layout: 'radio',
    direction: 'horizontal',
  },
  initialValue: 'primary',
}

export const figuresBlock = {
  name: 'fsFigures',
  title: 'Figures table',
  type: 'object',
  icon: BiTable,
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    {
      name: 'rows',
      title: 'Figures',
      type: 'array',
      group: 'content',
      of: [
        {
          type: 'object',
          name: 'fsFigureRow',
          fields: [
            {name: 'value', title: 'Figure', type: 'string', description: 'e.g. "92 dB"'},
            {name: 'meaning', title: 'What it means', type: 'text', rows: 2},
            {name: 'source', title: 'Source', type: 'string'},
          ],
          preview: {select: {title: 'value', subtitle: 'meaning'}},
        },
      ],
    },
    {name: 'note', title: 'Note under the table', type: 'string', group: 'content'},
    {
      name: 'columnLabels',
      title: 'Column headings',
      type: 'object',
      group: 'content',
      options: {collapsible: true, collapsed: true},
      fields: [
        {name: 'value', title: 'Figure column', type: 'string', initialValue: 'Figure'},
        {name: 'meaning', title: 'Meaning column', type: 'string', initialValue: 'What it means'},
        {name: 'source', title: 'Source column', type: 'string', initialValue: 'Source'},
      ],
    },
    colourField,
    ...blockBase(),
  ],
  preview: {
    select: {first: 'rows.0.value'},
    prepare: ({first}) => ({title: first ? `Figures: ${first}…` : 'Figures table', subtitle: 'Figures table'}),
  },
}

export const timelineBlock = {
  name: 'fsTimeline',
  title: 'Timeline',
  type: 'object',
  icon: BiCalendarEvent,
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    {
      name: 'items',
      title: 'Milestones',
      type: 'array',
      group: 'content',
      of: [
        {
          type: 'object',
          name: 'fsMilestone',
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
              description: 'As it should read, e.g. "August 2026". Leave empty on a "Next" item to show "Next".',
            },
            {name: 'title', title: 'Title', type: 'string'},
            {name: 'text', title: 'Text', type: 'text', rows: 2},
          ],
          preview: {select: {title: 'title', subtitle: 'when'}},
        },
      ],
    },
    colourField,
    ...blockBase(),
  ],
  preview: {
    select: {first: 'items.0.title'},
    prepare: ({first}) => ({title: first || 'Timeline', subtitle: 'Timeline'}),
  },
}

export const noticeBlock = {
  name: 'fsNotice',
  title: 'News line',
  type: 'object',
  icon: BiNews,
  description: 'A single line: date, short statement, link. Under the home hero.',
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    {name: 'date', title: 'Date', type: 'date', group: 'content'},
    {name: 'text', title: 'Text', type: 'string', group: 'content'},
    {name: 'link', title: 'Link', type: 'button', group: 'content'},
    ...blockBase(),
  ],
  preview: {
    select: {title: 'text', subtitle: 'date'},
    prepare: ({title, subtitle}) => ({title: title || 'News line', subtitle: subtitle || 'News line'}),
  },
}

export const announcementsBlock = {
  name: 'fsAnnouncements',
  title: 'ASX announcements (live)',
  type: 'object',
  icon: BiListUl,
  description: 'The latest announcements, pulled automatically from the ASX feed (WebLink).',
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    {name: 'heading', title: 'Heading', type: 'string', group: 'content'},
    {
      name: 'link',
      title: 'Link beside the heading',
      description: 'e.g. "All announcements" to the investor centre.',
      type: 'button',
      group: 'content',
    },
    {
      name: 'count',
      title: 'How many',
      type: 'number',
      group: 'content',
      initialValue: 3,
      validation: (Rule) => Rule.min(1).max(50).integer(),
    },
    {
      name: 'headingLevel',
      title: 'Heading level',
      type: 'string',
      group: 'style',
      fieldset: 'advanced',
      options: {
        list: [
          {title: 'Section heading (H2)', value: 'h2'},
          {title: 'Sub-heading (H3)', value: 'h3'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'h2',
    },
    ...blockBase(),
  ],
  preview: {
    select: {title: 'heading', count: 'count'},
    prepare: ({title, count}) => ({
      title: title || 'ASX announcements',
      subtitle: `Live ASX feed · latest ${count || 3}`,
    }),
  },
}

export const mxeneLayersBlock = {
  name: 'fsMxeneLayers',
  title: 'MXene layers animation',
  type: 'object',
  icon: BiPulse,
  description: 'The animated stack of MXene sheets from the home hero.',
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [{name: 'caption', title: 'Caption', type: 'string', group: 'content'}, ...blockBase()],
  preview: {
    select: {title: 'caption'},
    prepare: ({title}) => ({title: title || 'MXene layers animation', subtitle: 'MXene layers animation'}),
  },
}
