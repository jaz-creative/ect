// Site-wide settings: the site name and description (used in page titles and
// search results), the menus, the header button and the footer. The logo and
// favicons are fixed brand files in the web app, not settings.
export default {
  name: 'settings',
  title: 'Site Settings',
  type: 'document',
  groups: [
    {name: 'general', title: 'General', default: true},
    {name: 'navigation', title: 'Navigation'},
    {name: 'footer', title: 'Footer'},
    {name: 'social', title: 'Social Media'},
    {name: 'notFound', title: 'Page not found'},
  ],
  fields: [
    {
      name: 'title',
      title: 'Site name',
      description: 'Added to every page title, e.g. "PFAS destruction | Environmental Clean Technologies".',
      type: 'string',
      group: 'general',
      initialValue: 'Environmental Clean Technologies',
    },
    {
      name: 'description',
      title: 'Site description',
      description: 'Shown in search results for any page without its own SEO description.',
      type: 'text',
      group: 'general',
      rows: 3,
    },

    // Navigation
    {
      name: 'mainNavigation',
      title: 'Main Navigation',
      type: 'reference',
      to: [{type: 'navigation'}],
      group: 'navigation',
    },
    {
      name: 'footerNavigation',
      title: 'Footer Navigation',
      type: 'reference',
      to: [{type: 'navigation'}],
      group: 'navigation',
      description: 'Each section is a footer column (heading plus links).',
    },
    {
      name: 'headerCta',
      title: 'Header button',
      type: 'button',
      group: 'navigation',
      description: 'The button at the end of the main menu.',
    },

    // Footer
    {
      name: 'footerText',
      title: 'Footer Text',
      type: 'text',
      group: 'footer',
      rows: 2,
    },
    {
      name: 'listings',
      title: 'Listings',
      type: 'array',
      of: [{type: 'string'}],
      group: 'footer',
      description: 'One per line under the footer text, e.g. "ASX: ECT".',
    },
    {
      name: 'footerNotice',
      title: 'Footer Notice',
      type: 'text',
      group: 'footer',
      rows: 3,
      description:
        'Small print above the copyright line, such as a licence or patent notice. Email addresses become links.',
    },
    {
      name: 'copyrightText',
      title: 'Copyright Text',
      type: 'string',
      group: 'footer',
      description: 'The year is added automatically in front, e.g. "Environmental Clean Technologies Limited. ACN 009 120 405".',
    },
    {
      name: 'legalLinks',
      title: 'Footer bottom-line links',
      type: 'array',
      of: [{type: 'button'}],
      group: 'footer',
      description: 'Small links on the copyright line, e.g. Privacy policy. Social links are added after these.',
    },

    {
      name: 'footerSignup',
      title: 'Email sign-up band',
      description: 'A band across the top of the footer that adds people to the Mailchimp list for ASX announcements.',
      type: 'object',
      group: 'footer',
      options: {collapsible: true, collapsed: false},
      fields: [
        {name: 'enabled', title: 'Show it', type: 'boolean', initialValue: true},
        {name: 'heading', title: 'Heading', type: 'string'},
        {name: 'text', title: 'Text', type: 'text', rows: 2},
        {name: 'fieldLabel', title: 'Field label', type: 'string', initialValue: 'Email address'},
        {name: 'buttonLabel', title: 'Button', type: 'string', initialValue: 'Subscribe'},
        {
          name: 'successMessage',
          title: 'Message after signing up',
          type: 'string',
          description: 'Leave empty for the default: "Thanks. Check your inbox for an email from ECT and click the link to confirm."',
        },
        {name: 'note', title: 'Small print', type: 'content'},
      ],
    },

    // Social Media
    {
      name: 'socialMedia',
      title: 'Social Media Links',
      type: 'array',
      group: 'social',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'platform',
              title: 'Platform',
              type: 'string',
              options: {
                list: [
                  {title: 'LinkedIn', value: 'linkedin'},
                  {title: 'X', value: 'x'},
                  {title: 'Facebook', value: 'facebook'},
                  {title: 'Instagram', value: 'instagram'},
                  {title: 'YouTube', value: 'youtube'},
                ],
              },
            },
            {
              name: 'url',
              title: 'URL',
              type: 'url',
            },
          ],
          preview: {
            select: {
              title: 'platform',
              subtitle: 'url',
            },
          },
        },
      ],
    },

    // Page not found (404)
    {
      name: 'notFoundHeading',
      title: 'Heading',
      type: 'string',
      group: 'notFound',
      description: 'Shown when someone follows a broken or out-of-date link.',
      initialValue: 'Page not found',
    },
    {
      name: 'notFoundText',
      title: 'Text',
      type: 'text',
      rows: 3,
      group: 'notFound',
    },
    {
      name: 'notFoundButtons',
      title: 'Buttons',
      type: 'array',
      of: [{type: 'button'}],
      group: 'notFound',
      validation: (Rule) => Rule.max(3),
    },
  ],
  preview: {
    prepare: () => ({
      title: 'Site Settings',
    }),
  },
}
