import {BiEnvelope} from 'react-icons/bi'
import {blockBase, blockFieldsets, blockGroups} from '../blockBase'

// The enquiry form as a block, so a page that needs one is composed like any
// other page instead of being a hardcoded template. The fields themselves
// (name, email, optional phone, message) and the sending are fixed in code:
// they're wired to /api/mail and reCAPTCHA, and a field an editor could
// delete is a form that silently stops collecting replies. Everything a
// visitor READS is editable.
export default {
  name: 'fsForm',
  title: 'Enquiry form',
  type: 'object',
  icon: BiEnvelope,
  groups: blockGroups,
  fieldsets: [
    ...blockFieldsets,
    {name: 'labels', title: 'Field labels', options: {collapsible: true, collapsed: true}},
  ],
  fields: [
    {
      name: 'formName',
      title: 'Form name',
      description:
        'Internal. Shown in the enquiry email so whoever receives it knows which form it came from, e.g. "Contact Page".',
      type: 'string',
      group: 'content',
      initialValue: 'Contact Page',
    },
    {name: 'nameLabel', title: 'Name', type: 'string', group: 'content', fieldset: 'labels', initialValue: 'Your name'},
    {name: 'emailLabel', title: 'Email', type: 'string', group: 'content', fieldset: 'labels', initialValue: 'Email'},
    {name: 'phoneLabel', title: 'Phone', type: 'string', group: 'content', fieldset: 'labels', initialValue: 'Phone'},
    {name: 'messageLabel', title: 'Message', type: 'string', group: 'content', fieldset: 'labels', initialValue: 'Message'},
    {
      name: 'submitLabel',
      title: 'Button text',
      type: 'string',
      group: 'content',
      initialValue: 'Send message',
    },
    {
      name: 'successHeading',
      title: 'Sent: heading',
      type: 'string',
      group: 'content',
      initialValue: 'Message sent',
    },
    {
      name: 'successMessage',
      title: 'Sent: message',
      type: 'text',
      rows: 2,
      group: 'content',
      initialValue:
        'Your enquiry has been received and will be answered during Australian business hours.',
    },
    {
      name: 'errorMessage',
      title: 'Failed to send: message',
      description: 'Say what to do instead, e.g. give an email address.',
      type: 'text',
      rows: 2,
      group: 'content',
      initialValue: 'That didn’t send. Try again, or email us directly.',
    },
    ...blockBase(),
  ],
  preview: {
    select: {title: 'formName'},
    prepare: ({title}) => ({title: title || 'Enquiry form', subtitle: 'Enquiry form'}),
  },
}
