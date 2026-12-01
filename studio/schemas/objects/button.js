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
      title: 'Link to',
      description:
        'A page path (/mxenes), an anchor (/investors#announcements), a web address (https://…) or an email (mailto:info@ectltd.com.au).',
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
      // white on dark bands, Navy on light ones. Only set this when one
      // button needs to differ from the rest of its block.
      name: 'variant',
      title: 'Style',
      type: 'string',
      options: {
        list: [
          { title: 'Follow the section (default)', value: 'auto' },
          { title: 'Solid Navy', value: 'primary' },
          { title: 'Outlined Navy', value: 'outlinePrimary' },
          { title: 'Solid white (on dark)', value: 'solidWhite' },
          { title: 'Outlined white (on dark)', value: 'white' },
          { title: 'Solid teal (PFAS)', value: 'accentAlt' },
          { title: 'Text link', value: 'link' },
          { title: 'Text link, teal (PFAS)', value: 'linkAccentAlt' },
        ],
      },
      initialValue: 'auto',
    },
  ],
}
