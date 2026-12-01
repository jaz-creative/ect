export default {
  name: 'settings',
  title: 'Site Settings',
  type: 'document',
  groups: [
    {name: 'general', title: 'General', default: true},
    {name: 'navigation', title: 'Navigation'},
    {name: 'footer', title: 'Footer'},
    {name: 'social', title: 'Social Media'},
    {name: 'contact', title: 'Contact Details'},
    {name: 'seo', title: 'SEO'},
    {name: 'investor', title: 'Investor Settings'},
  ],
  fields: [
    // General Settings
    {
      name: 'title',
      title: 'Site Title',
      type: 'string',
      group: 'general',
      initialValue: 'Peninsula Energy',
    },
    {
      name: 'description',
      title: 'Site Description',
      type: 'text',
      group: 'general',
      rows: 3,
    },
    {
      name: 'logo',
      title: 'Company Logo',
      type: 'image',
      group: 'general',
      options: {
        hotspot: true,
      },
    },
    {
      name: 'favicon',
      title: 'Favicon',
      type: 'image',
      group: 'general',
    },

    // Contact Information
    {
      name: 'contact',
      title: 'Contact Information',
      type: 'object',
      group: 'general',
      fields: [
        {
          name: 'phone',
          title: 'Phone',
          type: 'string',
        },
        {
          name: 'email',
          title: 'Email',
          type: 'email',
        },
        {
          name: 'fax',
          title: 'Fax',
          type: 'string',
        },
        // The share registry is a third party (MUFG), not Peninsula, and it
        // handles a different job: holdings, option conversions, address
        // changes. Shareholders arriving at a contact page are often looking
        // for exactly this and not for the company at all, so it gets its own
        // field rather than being buried in a paragraph.
        {
          name: 'registry',
          title: 'Share Registry',
          type: 'object',
          fields: [
            {name: 'name', title: 'Registry name', type: 'string'},
            {
              name: 'description',
              title: 'What they handle',
              type: 'string',
              description: 'e.g. "All shareholding queries and option conversions"',
            },
            {name: 'phone', title: 'Phone', type: 'string'},
            {name: 'fax', title: 'Fax', type: 'string'},
            {name: 'url', title: 'Holder login URL', type: 'url'},
            {
              name: 'linkLabel',
              title: 'Link label',
              type: 'string',
              description: 'Say where the link goes, e.g. "View your holding".',
            },
          ],
        },
        {
          name: 'address',
          title: 'Address',
          type: 'text',
          rows: 3,
        },
        // Offices are content, not code. The template shipped with hardcoded
        // addresses for a different company entirely (a PNG office), which is
        // exactly the failure mode this field exists to prevent: a listed
        // company's registered office has to be editable by the people who
        // know it, and wrong on a website is worse than absent.
        {
          name: 'offices',
          title: 'Offices',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                {
                  name: 'label',
                  title: 'Label',
                  type: 'string',
                  description: 'What this office is FOR, e.g. "Corporate enquiries" or "Operations".',
                  validation: (Rule) => Rule.required(),
                },
                {name: 'name', title: 'Office name', type: 'string', description: 'e.g. "Perth Office"'},
                {
                  name: 'address',
                  title: 'Address',
                  type: 'text',
                  rows: 3,
                  description: 'One line per line — rendered as written.',
                },
                {name: 'phone', title: 'Phone', type: 'string'},
                {name: 'email', title: 'Email', type: 'email'},
              ],
              preview: {select: {title: 'label', subtitle: 'name'}},
            },
          ],
        },
      ],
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
      type: 'ectLink',
      group: 'navigation',
      description: 'The button at the end of the main menu.',
    },
    {
      name: 'legalLinks',
      title: 'Footer bottom-line links',
      type: 'array',
      of: [{type: 'ectLink'}],
      group: 'footer',
      description: 'Small links on the copyright line, e.g. Privacy policy. Social links are added after these.',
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
      name: 'copyrightText',
      title: 'Copyright Text',
      type: 'string',
      group: 'footer',
      description: 'The year is added automatically in front, e.g. "Environmental Clean Technologies Limited. ACN 009 120 405".',
    },
    {
      name: 'footerLogo',
      title: 'Footer Logo',
      type: 'image',
      group: 'footer',
      options: {
        hotspot: true,
      },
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
                  {title: 'Twitter', value: 'twitter'},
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

    // Contact Details
    {
      name: 'companies',
      title: 'Company Offices',
      type: 'array',
      group: 'contact',
      description: 'Contact information for each company office',
      of: [
        {
          type: 'object',
          name: 'companyOffice',
          title: 'Company Office',
          fields: [
            {
              name: 'name',
              title: 'Company Name',
              type: 'string',
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'companyNumber',
              title: 'Company Number',
              type: 'string',
            },
            {
              name: 'jurisdiction',
              title: 'Jurisdiction',
              type: 'string',
              description: 'e.g., England, England and Wales, Canada',
            },
            {
              name: 'registeredOffice',
              title: 'Registered Office Address',
              type: 'text',
              rows: 3,
            },
            {
              name: 'principalPlaceOfBusiness',
              title: 'Principal Place of Business',
              type: 'text',
              rows: 3,
              description: 'Leave blank if same as registered office',
            },
            {
              name: 'companySecretary',
              title: 'Company Secretary',
              type: 'string',
            },
            {
              name: 'phone',
              title: 'Phone',
              type: 'string',
            },
            {
              name: 'fax',
              title: 'Fax',
              type: 'string',
            },
            {
              name: 'order',
              title: 'Display Order',
              type: 'number',
              description: 'Order in which this office appears (lower numbers first)',
              initialValue: 0,
            },
          ],
          preview: {
            select: {
              title: 'name',
              subtitle: 'jurisdiction',
            },
          },
        },
      ],
    },
    {
      name: 'enquiries',
      title: 'Enquiry Contacts',
      type: 'array',
      group: 'contact',
      description: 'Different contact points for enquiries',
      of: [
        {
          type: 'object',
          name: 'enquiryContact',
          title: 'Enquiry Contact',
          fields: [
            {
              name: 'title',
              title: 'Enquiry Title',
              type: 'string',
              validation: (Rule) => Rule.required(),
              description: 'e.g., Media Enquiries, General Enquiries',
            },
            {
              name: 'iconType',
              title: 'Icon',
              type: 'string',
              options: {
                list: [
                  {title: 'Mail', value: 'mail'},
                  {title: 'Briefcase', value: 'briefcase'},
                  {title: 'Users', value: 'users'},
                ],
              },
              initialValue: 'mail',
            },
            {
              name: 'contact',
              title: 'Contact Person Name',
              type: 'string',
            },
            {
              name: 'role',
              title: 'Contact Person Role',
              type: 'string',
            },
            {
              name: 'email',
              title: 'Email',
              type: 'email',
            },
            {
              name: 'info',
              title: 'Additional Information',
              type: 'text',
              rows: 2,
            },
            {
              name: 'website',
              title: 'Website',
              type: 'url',
            },
            {
              name: 'order',
              title: 'Display Order',
              type: 'number',
              description: 'Order in which this contact appears (lower numbers first)',
              initialValue: 0,
            },
          ],
          preview: {
            select: {
              title: 'title',
              subtitle: 'email',
            },
          },
        },
      ],
    },

    // SEO
    {
      name: 'defaultSeo',
      title: 'Default SEO Settings',
      type: 'seo',
      group: 'seo',
    },

    // Investor Settings
    {
      name: 'prospectusPdf',
      title: 'Prospectus PDF',
      type: 'file',
      group: 'investor',
      options: {
        accept: 'application/pdf',
      },
    },
    // No `sharePrice` group here. It offered an editor an "ASX API Key" field
    // and a refresh interval, and nothing ever read either: the provider is
    // configured by WEBLINK_BASE_URL on the server, and the refresh rate
    // follows the exchange's own hours (see web/src/lib/marketHours.js). A
    // credential field in the CMS is a place for a key to be pasted into a
    // publicly readable dataset, so it is better gone than dormant.
    {
      name: 'investorContacts',
      title: 'Investor Relations Contacts',
      type: 'array',
      group: 'investor',
      of: [
        {
          type: 'object',
          fields: [
            {name: 'name', title: 'Name', type: 'string'},
            {name: 'title', title: 'Title', type: 'string'},
            {name: 'email', title: 'Email', type: 'email'},
            {name: 'phone', title: 'Phone', type: 'string'},
          ],
        },
      ],
    },
  ],
  preview: {
    prepare: () => ({
      title: 'Site Settings',
    }),
  },
}
