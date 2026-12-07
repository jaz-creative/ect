import {BiCalendarEvent, BiEnvelope, BiFile, BiGridAlt, BiLineChart, BiListUl, BiNews, BiPulse, BiTable} from 'react-icons/bi'
import {blockBase, blockFieldsets, blockGroups} from '../blockBase'
import {DOCUMENT_CATEGORIES} from '../../documents/investorDocument'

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
            {
              name: 'link',
              title: 'Link after the text',
              description: 'Optional, e.g. "MXenes for defence".',
              type: 'button',
            },
            {
              name: 'source',
              title: 'Source / last column',
              description: 'Leave empty on every row to drop the column.',
              type: 'string',
            },
            {
              name: 'status',
              title: 'Status',
              description: 'Only used when the last column is set to "Status" (Style tab).',
              type: 'string',
              options: {
                list: [
                  {title: 'None', value: 'none'},
                  {title: 'Done', value: 'done'},
                  {title: 'Under way', value: 'now'},
                ],
                layout: 'radio',
                direction: 'horizontal',
              },
              initialValue: 'none',
            },
          ],
          preview: {select: {title: 'value', subtitle: 'meaning'}},
        },
      ],
    },
    {name: 'note', title: 'Note under the table', type: 'content', group: 'content'},
    {
      name: 'showHeader',
      title: 'Show column headings',
      type: 'boolean',
      group: 'style',
      initialValue: true,
    },
    {
      name: 'valueSize',
      title: 'Figure size',
      description: '"Word" suits a short word (e.g. "Control") rather than a number.',
      type: 'string',
      group: 'style',
      options: {
        list: [
          {title: 'Figure (24–32px)', value: 'figure'},
          {title: 'Word (22px)', value: 'word'},
          {title: 'Word, larger (24px)', value: 'wordLarge'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'figure',
    },
    {
      name: 'lastColumn',
      title: 'Last column',
      type: 'string',
      group: 'style',
      options: {
        list: [
          {title: 'Source (small, grey)', value: 'source'},
          {title: 'Status (timing, with done / under way)', value: 'status'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'source',
    },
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

// A plain comparison table: column headings across the top, a label in the
// first column, and one column picked out (ECT's own process against the
// alternatives).
export const tableBlock = {
  name: 'fsTable',
  title: 'Comparison table',
  type: 'object',
  icon: BiGridAlt,
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    {
      name: 'columns',
      title: 'Column headings',
      description: 'Left to right. Leave the first one empty above a column of row labels.',
      type: 'array',
      of: [{type: 'string'}],
      group: 'content',
    },
    {
      name: 'rows',
      title: 'Rows',
      type: 'array',
      group: 'content',
      of: [
        {
          type: 'object',
          name: 'fsTableRow',
          fields: [
            {
              name: 'cells',
              title: 'Cells',
              description: 'One per column, left to right.',
              type: 'array',
              of: [{type: 'string'}],
            },
          ],
          preview: {
            select: {cells: 'cells'},
            prepare: ({cells}) => ({title: (cells || []).join(' · ') || 'Row'}),
          },
        },
      ],
    },
    {
      name: 'highlightColumn',
      title: 'Highlight column',
      description: 'The column number to pick out in bold (1 is the first). 0 for none.',
      type: 'number',
      group: 'style',
      initialValue: 0,
      validation: (Rule) => Rule.min(0).max(12).integer(),
    },
    {name: 'note', title: 'Note under the table', type: 'content', group: 'content'},
    ...blockBase(),
  ],
  preview: {
    select: {columns: 'columns'},
    prepare: ({columns}) => ({
      title: (columns || []).filter(Boolean).join(' · ') || 'Comparison table',
      subtitle: 'Comparison table',
    }),
  },
}

// A list of documents to download: governance policies, reports, meeting
// papers. Upload the file, or link to one held elsewhere.
export const documentsBlock = {
  name: 'fsDocuments',
  title: 'Document list',
  type: 'object',
  icon: BiFile,
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    {name: 'heading', title: 'Heading', type: 'string', group: 'content'},
    {
      name: 'items',
      title: 'Documents',
      type: 'array',
      group: 'content',
      of: [
        {
          type: 'object',
          name: 'fsDocument',
          fields: [
            {name: 'title', title: 'Title', type: 'string', validation: (Rule) => Rule.required()},
            {name: 'file', title: 'File', type: 'file', description: 'Upload the PDF.'},
            {
              name: 'href',
              title: 'Or link to',
              description: 'A page or a file held elsewhere. Used only when no file is uploaded.',
              type: 'string',
            },
          ],
          preview: {
            select: {title: 'title', file: 'file.asset.originalFilename', href: 'href'},
            prepare: ({title, file, href}) => ({title, subtitle: file || href || 'No file yet'}),
          },
        },
      ],
    },
    {
      name: 'columns',
      title: 'Columns',
      type: 'string',
      group: 'style',
      options: {
        list: [
          {title: 'One', value: '1'},
          {title: 'Two', value: '2'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: '2',
    },
    {
      name: 'headingLevel',
      title: 'Heading level',
      type: 'string',
      group: 'style',
      fieldset: 'advanced',
      options: {
        list: [
          {title: 'Sub-heading (H3)', value: 'h3'},
          {title: 'Section heading (H2)', value: 'h2'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'h3',
    },
    ...blockBase(),
  ],
  preview: {
    select: {title: 'heading', items: 'items'},
    prepare: ({title, items}) => ({
      title: title || 'Document list',
      subtitle: `Document list · ${items?.length || 0} documents`,
    }),
  },
}

// The latest ASX share price, live from WebLink.
export const sharePriceBlock = {
  name: 'fsSharePrice',
  title: 'Share price (live)',
  type: 'object',
  icon: BiLineChart,
  description: 'The latest ASX price and movement, pulled automatically from the WebLink feed.',
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    {name: 'heading', title: 'Heading', type: 'string', group: 'content', initialValue: 'ASX: ECT'},
    {
      name: 'subheading',
      title: 'Under the heading',
      type: 'string',
      group: 'content',
      initialValue: 'Australian Securities Exchange',
    },
    {
      name: 'label',
      title: 'Label above the price',
      type: 'string',
      group: 'content',
      initialValue: 'Share price',
    },
    {
      name: 'fallback',
      title: 'Shown if the feed is unavailable',
      type: 'string',
      group: 'content',
      initialValue: 'The share price is not available right now.',
    },
    ...blockBase(),
  ],
  preview: {
    select: {title: 'heading', label: 'label'},
    prepare: ({title, label}) => ({title: title || label || 'Share price', subtitle: 'Share price (live)'}),
  },
}

// An email sign-up: one field and a button. Addresses go to ECT's Mailchimp
// audience (MAILCHIMP_API_KEY / MAILCHIMP_LIST_ID) through /api/subscribe,
// checked by reCAPTCHA first. The words are editable; the sending is not.
export const subscribeBlock = {
  name: 'fsSubscribe',
  title: 'Email sign-up',
  type: 'object',
  icon: BiEnvelope,
  description: 'An email field and button that add the visitor to the Mailchimp mailing list.',
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    {name: 'heading', title: 'Heading', type: 'string', group: 'content'},
    {
      name: 'headingLevel',
      title: 'Heading level',
      type: 'string',
      group: 'content',
      options: {list: ['h2', 'h3'], layout: 'radio', direction: 'horizontal'},
      initialValue: 'h3',
      hidden: ({parent}) => !parent?.heading,
    },
    {name: 'intro', title: 'Intro', type: 'text', rows: 2, group: 'content'},
    {
      name: 'fieldLabel',
      title: 'Field label',
      type: 'string',
      group: 'content',
      initialValue: 'Email address',
      validation: (r) => r.required(),
    },
    {
      name: 'buttonLabel',
      title: 'Button',
      type: 'string',
      group: 'content',
      initialValue: 'Get announcements by email',
      validation: (r) => r.required(),
    },
    {
      name: 'successMessage',
      title: 'After signing up',
      type: 'string',
      group: 'content',
      initialValue: 'Thanks. Check your inbox for an email from ECT and click the link to confirm your subscription.',
    },
    {
      name: 'note',
      title: 'Small print',
      description: 'Under the field, e.g. how to unsubscribe and a link to the privacy policy.',
      type: 'content',
      group: 'content',
    },
    ...blockBase(),
  ],
  preview: {
    select: {title: 'heading', button: 'buttonLabel'},
    prepare: ({title, button}) => ({title: title || button || 'Email sign-up', subtitle: 'Email sign-up'}),
  },
}

// The reports archive: every Investor document in the chosen categories,
// grouped by category and then year, newest first. The documents themselves
// are added under Investor documents in the Studio menu, not here.
export const documentArchiveBlock = {
  name: 'fsDocumentArchive',
  title: 'Document archive',
  type: 'object',
  icon: BiFile,
  description: 'Lists Investor documents by category and year.',
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    {
      name: 'categories',
      title: 'Categories',
      description: 'Which categories to show, in this order. Each gets its own heading and a link target (e.g. /investors/reports#annual).',
      type: 'array',
      group: 'content',
      of: [{type: 'string'}],
      options: {list: DOCUMENT_CATEGORIES},
      validation: (Rule) => Rule.required().min(1).unique(),
    },
    {
      name: 'openYears',
      title: 'Years open by default',
      description: 'The most recent years show their documents straight away; older years are folded up until clicked.',
      type: 'number',
      group: 'content',
      initialValue: 2,
      validation: (Rule) => Rule.min(0).max(10).integer(),
    },
    ...blockBase(),
  ],
  preview: {
    select: {categories: 'categories'},
    prepare: ({categories}) => ({
      title: 'Document archive',
      subtitle: (categories || [])
        .map((v) => DOCUMENT_CATEGORIES.find((c) => c.value === v)?.title || v)
        .join(', '),
    }),
  },
}
