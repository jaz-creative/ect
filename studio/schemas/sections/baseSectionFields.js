import {colourList} from '../utils/colourList'

/**
 * Base fields that all section types will inherit
 */
export const baseSectionFields = [
  // Basic fields
  {
    name: 'title',
    title: 'Title',
    type: 'string',
  },
  {
    name: 'renderTitle',
    title: 'Render title',
    type: 'boolean',
    initialValue: true,
  },
  // Spacing
  {
    name: 'spacing',
    title: 'Section Padding',
    type: 'object',
    description: 'Control padding for the section (in pixels or rem units)',
    fields: [
      {
        name: 'top',
        title: 'Desktop Top Padding',
        type: 'number',
        description: 'Enter padding value in pixels (default: 80)',
        initialValue: 80,
      },
      {
        name: 'bottom',
        title: 'Desktop Bottom Padding',
        type: 'number',
        description: 'Enter padding value in pixels (default: 80)',
        initialValue: 80,
      },
      {
        name: 'mobileTop',
        title: 'Mobile Top Padding',
        type: 'number',
        description: 'Enter padding value for mobile devices in pixels (default: 40)',
        initialValue: 40,
      },
      {
        name: 'mobileBottom',
        title: 'Mobile Bottom Padding',
        type: 'number',
        description: 'Enter padding value for mobile devices in pixels (default: 40)',
        initialValue: 40,
      },
    ],
    options: {
      columns: 2,
    },
  },
  // Custom styling
  {
    name: 'customClass',
    title: 'Custom CSS Class',
    type: 'string',
    description:
      "Add a custom CSS class for specific styling (e.g., 'minim-martap-section', 'container-query-section')",
  },
  // Background and styling
  {
    name: 'backgroundImage',
    title: 'Background Image',
    type: 'image',
    options: {
      hotspot: true,
    },
    description: 'Add a background image to the section',
  },
  {
    name: 'backgroundColor',
    title: 'Background Colour',
    type: 'color',
    options: {
      colorList: colourList,
    },
  },
  {
    name: 'textColor',
    title: 'Section Text Colour',
    type: 'color',
    description:
      'Set default text color for all content in this section (overrides individual text styles)',
    options: {
      colorList: colourList,
    },
  },
  // Dividers
  {
    name: 'dividers',
    title: 'Section Dividers',
    type: 'object',
    fields: [
      {
        name: 'topDivider',
        title: 'Top Divider',
        type: 'object',
        fields: [
          {
            name: 'enabled',
            title: 'Enable Top Divider',
            type: 'boolean',
            initialValue: false,
          },
          {
            name: 'style',
            title: 'Divider Style',
            type: 'string',
            options: {
              list: [
                {title: 'Wave', value: 'wave'},
                {title: 'Curve', value: 'curve'},
                {title: 'Triangle', value: 'triangle'},
                {title: 'Straight', value: 'straight'},
              ],
            },
            hidden: ({parent}) => !parent?.enabled,
          },
          {
            name: 'color',
            title: 'Divider Colour',
            type: 'color',
            options: {
              colorList: colourList,
            },
            hidden: ({parent}) => !parent?.enabled,
          },
        ],
      },
      {
        name: 'bottomDivider',
        title: 'Bottom Divider',
        type: 'object',
        fields: [
          {
            name: 'enabled',
            title: 'Enable Bottom Divider',
            type: 'boolean',
            initialValue: false,
          },
          {
            name: 'style',
            title: 'Divider Style',
            type: 'string',
            options: {
              list: [
                {title: 'Wave', value: 'wave'},
                {title: 'Curve', value: 'curve'},
                {title: 'Triangle', value: 'triangle'},
                {title: 'Straight', value: 'straight'},
              ],
            },
            hidden: ({parent}) => !parent?.enabled,
          },
          {
            name: 'color',
            title: 'Divider Colour',
            type: 'color',
            options: {
              colorList: colourList,
            },
            hidden: ({parent}) => !parent?.enabled,
          },
        ],
      },
    ],
  },
]
