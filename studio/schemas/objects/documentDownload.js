import {defineType, defineField} from 'sanity'
import {BiFile} from 'react-icons/bi'

// A downloadable document inside body copy — technical reports, JORC tables,
// announcements, presentations. Mining sites lean on these heavily, and the
// file size and date matter to the reader before they click.
//
// File size and type are read from the uploaded asset at query time rather
// than typed by the editor, so they can never drift from the actual file.
export const documentDownloadType = defineType({
  name: 'documentDownload',
  title: 'Document Download',
  type: 'object',
  icon: BiFile,
  fields: [
    defineField({
      name: 'title',
      title: 'Document title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'file',
      title: 'File',
      type: 'file',
      description: 'PDF, XLSX or similar. Size and type are shown automatically.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'date',
      title: 'Document date',
      type: 'date',
      options: {dateFormat: 'D MMMM YYYY'},
      description: 'Shown beside the title — useful for dated announcements.',
    }),
    defineField({
      name: 'description',
      title: 'Short description',
      type: 'string',
    }),
  ],
  preview: {
    select: {title: 'title', date: 'date'},
    prepare: ({title, date}) => ({
      title: title || 'Document',
      subtitle: date ? `Document · ${date}` : 'Document download',
    }),
  },
})
