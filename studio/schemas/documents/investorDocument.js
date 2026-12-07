import {BiFile} from 'react-icons/bi'

// One report, presentation or meeting paper in the reports archive
// (/investors/reports). The Freestyle "Document archive" block lists these by
// category and year, newest first.
export const DOCUMENT_CATEGORIES = [
  {title: 'Annual reports', value: 'annual'},
  {title: 'Half-year reports', value: 'halfYear'},
  {title: 'Quarterly reports', value: 'quarterly'},
  {title: 'Presentations', value: 'presentation'},
  {title: 'Meetings', value: 'meeting'},
  {title: 'ESG and climate reports', value: 'esg'},
]

const label = (value) => DOCUMENT_CATEGORIES.find((c) => c.value === value)?.title || value

export default {
  name: 'investorDocument',
  title: 'Investor document',
  type: 'document',
  icon: BiFile,
  fields: [
    {
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'As lodged with the ASX, e.g. "Quarterly Activities/Appendix 4C Cash Flow Report".',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {list: DOCUMENT_CATEGORIES, layout: 'radio'},
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'date',
      title: 'Date',
      type: 'date',
      description: 'The date it was released. The archive groups by this year.',
      options: {dateFormat: 'D MMMM YYYY'},
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'url',
      title: 'Link',
      type: 'url',
      description:
        'For an ASX announcement, the WebLink link (wcsecure.weblink.com.au/…headlineid=…). Leave empty if you upload the PDF instead.',
    },
    {
      name: 'file',
      title: 'Or upload the PDF',
      type: 'file',
      options: {accept: 'application/pdf'},
      validation: (Rule) =>
        Rule.custom((file, {document}) =>
          file?.asset || document?.url ? true : 'Add a link or upload the PDF',
        ),
    },
  ],
  orderings: [
    {title: 'Newest first', name: 'dateDesc', by: [{field: 'date', direction: 'desc'}]},
  ],
  preview: {
    select: {title: 'title', category: 'category', date: 'date'},
    prepare: ({title, category, date}) => ({
      title,
      subtitle: [label(category), date].filter(Boolean).join(' · '),
    }),
  },
}
