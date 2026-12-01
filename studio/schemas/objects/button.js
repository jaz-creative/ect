export default {
  name: 'button',
  title: 'Button',
  type: 'object',
  fields: [
    {
      name: 'text',
      title: 'Button text',
      type: 'string',
    },
    {
      name: 'slug',
      title: 'Button slug',
      type: 'slug',
    },
    {
      name: 'internal',
      title: 'Internal',
      type: 'boolean',
      initialValue: false,
    },
    {
      name: 'newTab',
      title: 'Open in New Tab?',
      type: 'boolean',
      initialValue: false,
    },
    {
      // Leave as "Follow the section" and the surrounding block decides:
      // solid yellow on dark bands, solid blue on light ones. Only set this
      // when one button needs to differ from the rest of its block.
      name: 'variant',
      title: 'Style',
      type: 'string',
      options: {
        list: [
          { title: 'Follow the section (default)', value: 'auto' },
          { title: 'Solid yellow', value: 'accent' },
          { title: 'Outlined white', value: 'white' },
          { title: 'Solid blue', value: 'primary' },
          { title: 'Outlined blue', value: 'outlinePrimary' },
        ],
      },
      initialValue: 'auto',
    },
  ],
}
