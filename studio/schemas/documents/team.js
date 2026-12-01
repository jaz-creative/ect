// The groups a person can appear in. A Team section on a page lists everyone
// in one group, in the order set in the Team list, so someone on both the
// Board and Management (the Managing Director) is one document in two groups.
export const TEAM_GROUPS = [
  {title: 'Board of Directors', value: 'board'},
  {title: 'Management', value: 'management'},
  {title: 'Wyoming USA', value: 'wyoming'},
]

export default {
  name: 'team',
  title: 'Team',
  type: 'document',
  fields: [
    {
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'name',
      },
    },
    {
      name: 'level',
      title: 'Groups',
      description: 'Which Team sections this person appears in.',
      type: 'array',
      of: [{type: 'string'}],
      options: {list: TEAM_GROUPS},
      validation: (Rule) => Rule.required().min(1),
    },
    {
      name: 'position',
      title: 'Position',
      type: 'string',
    },
    {
      name: 'qualifications',
      title: 'Qualifications',
      type: 'string',
      description: 'Professional qualifications (e.g., BCom, CA, MAICD)',
    },
    {
      name: 'image',
      title: 'Image',
      type: 'appImage',
    },
    {
      name: 'bio',
      title: 'Bio',
      type: 'content',
    },
    {
      name: 'linkedin',
      title: 'LinkedIn Profile URL',
      type: 'url',
      description: "Link to the team member's LinkedIn profile",
    },
    {
      name: 'orderRank',
      title: 'Order rank',
      type: 'string',
      hidden: true,
    },
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'position',
      media: 'image',
    },
    prepare(selection) {
      return {
        title: selection.title,
        subtitle: selection.subtitle,
        media: selection.media,
      }
    },
  },
}
