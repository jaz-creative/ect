import {BiVideo} from 'react-icons/bi'
import {blockBase, blockFieldsets, blockGroups} from '../blockBase'

export default {
  name: 'fsVideo',
  title: 'Video',
  type: 'object',
  icon: BiVideo,
  groups: blockGroups,
  fieldsets: blockFieldsets,
  fields: [
    {
      name: 'url',
      title: 'Video URL',
      description: 'YouTube or Vimeo link, or a direct .mp4 URL.',
      type: 'url',
      group: 'content',
      validation: (Rule) => Rule.uri({scheme: ['http', 'https']}),
    },
    {
      // The block shows this still until someone presses play, so the embed
      // (and its third-party cookies) never load with the page. It also means
      // a section can be built and signed off before the final video exists —
      // add the URL later and the same still becomes the play control.
      name: 'poster',
      title: 'Poster image',
      description:
        'Shown in place of the video until it is played. With no Video URL yet, the poster still renders — so the section can be laid out before the video is ready.',
      type: 'appImage',
      group: 'content',
    },
    {name: 'caption', title: 'Caption', type: 'string', group: 'content'},
    // Corners shape the video frame itself, so the control is always visible.
    ...blockBase().map((f) =>
      f.name === 'corners' ? {...f, title: 'Corners', hidden: undefined} : f
    ),
  ],
  preview: {
    select: {title: 'caption', url: 'url', media: 'poster'},
    prepare: ({title, url, media}) => ({
      title: title || url || 'Video',
      subtitle: url ? 'Video' : 'Video · no URL yet',
      media,
    }),
  },
}
