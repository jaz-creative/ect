import {defineType, defineField} from 'sanity'
import {AiOutlineTable} from 'react-icons/ai'
import {CustomTableInput} from '../../components/CustomTableInput'

export const mineralTableType = defineType({
  name: 'mineralTable',
  type: 'object',
  title: 'Mineral Data Table',
  icon: AiOutlineTable,
  fields: [
    defineField({
      name: 'tableTitle',
      title: 'Table Title',
      type: 'string',
      description: 'Optional title for the table',
    }),
    defineField({
      name: 'tableData',
      title: 'Table Data',
      type: 'object',
      components: {
        input: CustomTableInput,
      },
      fields: [
        {
          name: 'rows',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                {
                  name: 'cells',
                  type: 'array',
                  of: [
                    {
                      type: 'object',
                      fields: [
                        {
                          name: 'value',
                          type: 'text',
                          rows: 3,
                          initialValue: '',
                          description:
                            'Cell content. Supports HTML for formatting (e.g., <ul><li>Bullet point</li></ul>, <strong>bold</strong>, <br> for line breaks)',
                        },
                        {name: 'colspan', type: 'number', initialValue: 1},
                        {name: 'rowspan', type: 'number', initialValue: 1},
                        {name: 'isHeader', type: 'boolean', initialValue: false},
                        {
                          name: 'align',
                          type: 'string',
                          options: {
                            list: [
                              {title: 'Left', value: 'left'},
                              {title: 'Center', value: 'center'},
                              {title: 'Right', value: 'right'},
                            ],
                          },
                          initialValue: 'left',
                        },
                        {name: 'bold', type: 'boolean', initialValue: false},
                        {name: 'bgColor', type: 'string', initialValue: ''},
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }),
    defineField({
      name: 'notes',
      title: 'Table Notes/Footnotes',
      description:
        'Optional notes beneath the table, set in italics. Use the x₂ / x² buttons for U₃O₈ and similar.',
      // Rich text rather than plain, so chemical formulae and footnote
      // markers can be subscripted or superscripted from the toolbar.
      type: 'array',
      of: [
        {
          type: 'block',
          styles: [{title: 'Normal', value: 'normal'}],
          lists: [],
          marks: {
            decorators: [
              {title: 'Strong', value: 'strong'},
              {title: 'Emphasis', value: 'em'},
              {title: 'Subscript', value: 'sub', icon: () => 'x₂'},
              {title: 'Superscript', value: 'sup', icon: () => 'x²'},
            ],
            annotations: [],
          },
        },
      ],
    }),
    defineField({
      name: 'styling',
      title: 'Table Styling',
      type: 'object',
      fields: [
        {
          name: 'stripedRows',
          title: 'Striped Rows',
          type: 'boolean',
          description: 'Alternate row background colors',
          initialValue: false,
        },
        {
          name: 'compactView',
          title: 'Compact View',
          type: 'boolean',
          description: 'Reduce padding for a more compact table',
          initialValue: false,
        },
        {
          name: 'stickyHeader',
          title: 'Sticky Header',
          type: 'boolean',
          description: 'Keep header row visible when scrolling',
          initialValue: false,
        },
      ],
    }),
  ],
  preview: {
    select: {
      title: 'tableTitle',
      rows: 'tableData.rows',
    },
    prepare({title, rows}) {
      return {
        title: title || 'Mineral Data Table',
        subtitle: `${rows?.length || 0} rows`,
      }
    },
  },
})
