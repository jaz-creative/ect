import {
  BiColorFill,
  BiLinkExternal,
  BiImage,
  BiLink,
  BiAlignLeft,
  BiAlignMiddle,
  BiAlignRight,
  BiListOl,
  BiHelpCircle,
} from 'react-icons/bi'
import {AiTwotoneAudio} from 'react-icons/ai'
import createImageUrlBuilder from '@sanity/image-url'
import {defineType, defineArrayMember} from 'sanity'
import {colourList} from '../utils/colourList'

// Used only to build thumbnail URLs for the inline-image previews inside the
// editor. Must match sanity.config.js or the previews silently 404.
const config = {
  dataset: 'production',
  projectId: 'u6q4ob1e',
  apiVersion: '2022-01-31',
}

export const urlFor = (source) => createImageUrlBuilder(config).image(source)

// Custom render functions for text marks
const highlightIcon = () => <span style={{fontWeight: 'bold'}}>H</span>
const highlightRender = (props) => <span style={{backgroundColor: 'yellow'}}>{props.children}</span>
const colorRender = (props) => <span style={{color: props.value.hex}}>{props.children}</span>
const superscriptRender = (props) => (
  <sup style={{fontSize: 'smaller', verticalAlign: 'super'}}>{props.children}</sup>
)
const subscriptRender = (props) => (
  <sub style={{fontSize: 'smaller', verticalAlign: 'sub'}}>{props.children}</sub>
)
const nowrapRender = (props) => (
  <span style={{whiteSpace: 'nowrap', borderBottom: '1px dotted #999'}}>{props.children}</span>
)

// Custom preview component for inline image block
const BlockImagePreview = (props) => {
  const {value} = props
  const alignment = value?.alignment
  const imageAsset = value?.inlineImage
  const url = imageAsset ? urlFor(imageAsset).url() : ''
  return (
    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem'}}>
      <img
        alt={value?.alt || 'Inline image'}
        style={
          alignment === 'right'
            ? {width: '100%', height: '100%', order: 2}
            : {width: '100%', height: '100%'}
        }
        src={url}
      />
      <div>{/* Additional content can be rendered here if needed */}</div>
    </div>
  )
}

export default defineType({
  title: 'Content',
  name: 'content',
  type: 'array',
  of: [
    defineType({
      type: 'block',
      styles: [
        {title: 'Normal', value: 'normal'},
        {title: 'H1', value: 'h1'},
        {title: 'H2', value: 'h2'},
        {title: 'H3', value: 'h3'},
        {title: 'H4', value: 'h4'},
        {title: 'Quote', value: 'blockquote'},
        // A short closing line in the heading face, e.g. "The PFAS is moved."
        {title: 'Statement', value: 'statement'},
        {title: 'Button', value: 'button'},
      ],
      lists: [
        {title: 'Bullet', value: 'bullet'},
        {title: 'Numbered', value: 'number'},
      ],
      marks: {
        decorators: [
          {title: 'Strong', value: 'strong'},
          {title: 'Emphasis', value: 'em'},
          {title: 'Underline', value: 'underline'},
          {title: 'Strikethrough', value: 'strike-through'},
          {
            title: 'Highlight',
            value: 'highlight',
            component: highlightRender,
            icon: highlightIcon,
          },
          {
            title: 'Superscript',
            value: 'sup',
            component: superscriptRender,
            icon: () => 'x²',
          },
          {
            title: 'Subscript',
            value: 'sub',
            component: subscriptRender,
            icon: () => 'x₂',
          },
          {
            title: 'Hide on Desktop',
            value: 'desktop',
          },
          {
            // Keeps a figure and its unit on one line: "58.0 Mlb" never wraps
            // mid-measurement, and neither does "ASX: PEN".
            title: 'Keep together (no line break)',
            value: 'nowrap',
            component: nowrapRender,
            icon: () => '⇥',
          },
        ],
        annotations: [
          {
            // Numbered reference for JORC / resource disclosures. The marker
            // is numbered automatically in document order and the note is
            // collected into a list at the end of the field, so inserting or
            // reordering figures can't leave the numbering stale.
            title: 'Footnote / reference',
            name: 'footnote',
            type: 'object',
            icon: BiListOl,
            fields: [
              {
                title: 'Note text',
                name: 'text',
                type: 'text',
                rows: 3,
                description:
                  'e.g. "Refer to the Mineral Resource Statement in the Company\'s announcement of 10 February 2026."',
                validation: (Rule) => Rule.required(),
              },
            ],
          },
          {
            // Spells out the acronyms these sites are full of (JORC, ISR,
            // U₃O₈, ppm, Mlb) on hover and for screen readers, without
            // cluttering the sentence.
            title: 'Abbreviation',
            name: 'abbr',
            type: 'object',
            icon: BiHelpCircle,
            fields: [
              {
                title: 'Expansion',
                name: 'title',
                type: 'string',
                description:
                  'What the abbreviation stands for, e.g. "In-Situ Recovery" or "parts per million".',
                validation: (Rule) => Rule.required(),
              },
            ],
          },
          {
            title: 'URL',
            name: 'link',
            type: 'object',
            icon: BiLinkExternal,
            fields: [
              {
                title: 'URL',
                name: 'href',
                type: 'url',
                validation: (Rule) =>
                  Rule.uri({
                    scheme: ['http', 'https', 'mailto', 'tel'],
                  }),
              },
              {
                title: 'Open in new tab',
                name: 'blank',
                type: 'boolean',
              },
            ],
          },
          {
            name: 'internalLink',
            type: 'slug',
            title: 'Internal link',
            icon: BiLink,
          },
          {
            name: 'color',
            title: 'Text Colour',
            type: 'color',
            icon: BiColorFill,
            description: 'Choose a colour for the text',
            component: colorRender,
            options: {
              colorList: colourList,
            },
          },
          {
            name: 'textAlign',
            title: 'Text Alignment',
            type: 'object',
            icon: BiAlignMiddle,
            fields: [
              {
                name: 'align',
                title: 'Alignment',
                type: 'string',
                options: {
                  list: [
                    {title: 'Left', value: 'left'},
                    {title: 'Center', value: 'center'},
                    {title: 'Right', value: 'right'},
                  ],
                  layout: 'radio',
                  direction: 'horizontal',
                },
                initialValue: 'left',
              },
            ],
          },
        ],
      },
    }),
    // Data and disclosure blocks a mining company needs inside body copy.
    // `mineralTable` handles JORC resource/reserve tables (merged header
    // cells, units rows, per-cell alignment); `tableBlock` stays for simple
    // grids where that machinery would be overkill.
    defineArrayMember({type: 'mineralTable'}),
    defineArrayMember({type: 'tableBlock'}),
    defineArrayMember({type: 'dataFigure'}),
    defineArrayMember({type: 'keyFigures'}),
    // Label/value rows with no header — project specs and life-of-mine plans.
    defineArrayMember({type: 'specTable'}),
    defineArrayMember({type: 'calloutBox'}),
    defineArrayMember({type: 'documentDownload'}),
    defineArrayMember({type: 'contentDivider'}),
    defineArrayMember({type: 'youTube'}),
    defineType({
      name: 'image',
      type: 'image',
      title: 'Image',
      fields: [
        {name: 'alt', title: 'Alt Text', type: 'string'},
        {name: 'caption', title: 'Caption', type: 'string'},
        {
          name: 'dimensions',
          title: 'Dimensions',
          type: 'object',
          fields: [
            {name: 'width', title: 'Width', type: 'number'},
            {name: 'height', title: 'Height', type: 'number'},
          ],
        },
      ],
      options: {hotspot: true},
    }),
    defineType({
      name: 'inlineAudio',
      title: 'Audio',
      type: 'object',
      icon: AiTwotoneAudio,
      fields: [
        {name: 'title', title: 'Title', type: 'string'},
        {name: 'audio', title: 'Audio', type: 'file'},
      ],
      options: {accept: 'audio/*'},
    }),
    defineType({
      name: 'inlineImage',
      title: 'Inline Image',
      type: 'object',
      icon: BiImage,
      fields: [
        {
          name: 'content',
          title: 'Content',
          type: 'content', // Ensure this type is defined elsewhere in your project
        },
        defineType({
          type: 'object',
          title: 'Image',
          name: 'blockImage',
          icon: BiImage,
          components: {
            preview: BlockImagePreview,
          },
          fields: [
            {type: 'image', name: 'inlineImage'},
            {
              type: 'string',
              name: 'alignment',
              title: 'Alignment',
              options: {
                list: [
                  {title: 'Left', value: 'left'},
                  {title: 'Right', value: 'right'},
                ],
                layout: 'radio',
                direction: 'horizontal',
              },
            },
            {name: 'alt', title: 'Alt Text', type: 'string'},
            {name: 'caption', title: 'Caption', type: 'string'},
            {
              name: 'dimensions',
              title: 'Dimensions',
              type: 'object',
              fields: [
                {name: 'width', title: 'Width', type: 'number'},
                {name: 'height', title: 'Height', type: 'number'},
              ],
            },
          ],
        }),
      ],
    }),
  ],
})
