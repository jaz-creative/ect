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
      name: 'file',
      title: 'Video file',
      description: 'Upload an .mp4 (keep it short and under about 10 MB). Used instead of the URL below.',
      type: 'file',
      options: {accept: 'video/mp4,video/webm'},
      group: 'content',
    },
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
    {
      name: 'playback',
      title: 'Playback',
      description:
        '"Loop" plays an uploaded or .mp4 video silently on repeat as soon as it is on screen, with no controls (paused for visitors who ask for reduced motion).',
      type: 'string',
      group: 'content',
      options: {
        list: [
          {title: 'Click to play', value: 'click'},
          {title: 'Loop silently', value: 'loop'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'click',
    },
    {
      name: 'description',
      title: 'What the video shows',
      description: 'Read out by screen readers in place of the video, e.g. "25-second video: drones are found by their heat…".',
      type: 'text',
      rows: 2,
      group: 'content',
      hidden: ({parent}) => parent?.playback !== 'loop',
    },
    // Corners shape the video frame itself, so the control is always visible.
    ...blockBase().map((f) =>
      f.name === 'corners' ? {...f, title: 'Corners', hidden: undefined} : f
    ),
  ],
  preview: {
    select: {title: 'caption', url: 'url', file: 'file.asset', media: 'poster'},
    prepare: ({title, url, file, media}) => ({
      title: title || url || 'Video',
      subtitle: url || file ? 'Video' : 'Video · no video yet',
      media,
    }),
  },
}
