import {baseSectionFields} from './baseSectionFields'

export default {
  name: 'subscriptionBlock',
  title: 'Subscription Block',
  type: 'object',
  fields: [
    ...baseSectionFields,
    {
      name: 'subscriptionBlockTitle',
      title: 'Title',
      type: 'string',
      description: 'The heading text for the subscription form',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'subscriptionFormSuccessMessage',
      title: 'Form Success Message',
      type: 'string',
      description: 'Message to display after successful form submission',
      initialValue: 'Thank you for subscribing! You will receive our latest announcements.',
    },
  ],
  preview: {
    select: {
      title: 'subscriptionBlockTitle',
      media: 'subscriptionBlockBackgroundImage',
    },
    prepare({title, media}) {
      return {
        title: title || 'Subscription Block',
        subtitle: 'Subscription form component',
        media,
      }
    },
  },
}
