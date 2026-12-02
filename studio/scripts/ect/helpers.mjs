// Builders for the ECT seed (scripts/seedEct.mjs). They produce the same
// Freestyle documents an editor would make in the Studio: sections, Rows and
// blocks with their layout and style tokens, nothing bespoke.
import {createReadStream} from 'node:fs'
import {fileURLToPath} from 'node:url'

export const DESIGN = new URL('../../../design/approved-build/', import.meta.url)
export const GOVERNANCE = new URL('../../../design/governance/', import.meta.url)

let k = 0
export const key = () => `k${(++k).toString(36).padStart(4, '0')}`
export const keyed = (arr) => arr.map((x) => ({_key: key(), ...x}))
export const ref = (id) => ({_type: 'reference', _ref: id})

// Portable text. A paragraph is made of parts: plain strings, or
// [text, href] pairs for links. Page paths become internal links, anything
// else (https, mailto, #) an ordinary URL link.
const block = (style, parts, extra = {}) => {
  const markDefs = []
  const children = parts.map((p) => {
    if (typeof p === 'string') return {_type: 'span', _key: key(), text: p, marks: []}
    const [text, href] = p
    const mk = key()
    markDefs.push(
      href.startsWith('/')
        ? {_type: 'internalLink', _key: mk, current: href}
        : {_type: 'link', _key: mk, href, ...(/^https?:/.test(href) ? {blank: true} : {})},
    )
    return {_type: 'span', _key: key(), text, marks: [mk]}
  })
  return {_type: 'block', _key: key(), style, markDefs, children, ...extra}
}
export const para = (...parts) => block('normal', parts)
export const h2 = (text) => block('h2', [text])
export const h3 = (text) => block('h3', [text])
export const statement = (text) => block('statement', [text])
export const bullets = (items) =>
  items.map((it) => block('normal', Array.isArray(it) ? it : [it], {listItem: 'bullet', level: 1}))
export const numbered = (items) =>
  items.map((it) => block('normal', Array.isArray(it) ? it : [it], {listItem: 'number', level: 1}))

// A Sanity `button`: the href lives in slug.current.
export const btn = (text, href, variant = 'auto', extra = {}) => ({
  _type: 'button',
  _key: key(),
  text,
  slug: {_type: 'slug', current: href},
  internal: href.startsWith('/'),
  ...(/^https?:/.test(href) ? {newTab: true} : {}),
  variant,
  ...extra,
})

export const layout = (preset, extra = {}) => ({
  _type: 'freestyleLayout',
  preset: Array.isArray(preset) ? 'custom' : preset,
  ...(Array.isArray(preset) ? {customTracks: preset} : {}),
  gap: 'normal',
  alignY: 'stretch',
  ...extra,
})

export const section = (label, blocks, extra = {}) => ({
  _type: 'freestyleSection',
  _key: key(),
  label,
  background: 'white',
  width: 'contained',
  spacing: 'normal',
  layout: layout('1', {gap: 'roomy'}),
  blocks: keyed(blocks),
  ...extra,
})

export const text = (fields) => ({_type: 'fsRichText', ...fields})
export const row = (preset, blocks, extra = {}) => ({
  _type: 'fsSubgrid',
  layout: layout(preset, extra.layout),
  blocks: keyed(blocks),
  ...Object.fromEntries(Object.entries(extra).filter(([k]) => k !== 'layout')),
})

// The design's .head: the h2, then its intro paragraph (.lede, 52ch).
export const head = (heading, lede) =>
  text({
    heading,
    headingLevel: 'h2',
    headingSize: 'large',
    headingMeasure: 'section',
    ...(lede
      ? {body: [para(lede)], textSize: 'lead', measure: 'head', textColor: 'soft', beside: 'intro'}
      : {headingSpacing: 'none'}),
  })

// An h2 with an optional lede under it, for the left of a split (.split h2
// + .lede).
export const intro = (heading, lede, extra = {}) =>
  text({
    heading,
    headingLevel: 'h2',
    headingSize: 'large',
    ...(lede
      ? {body: [Array.isArray(lede) ? para(...lede) : para(lede)], textSize: 'lead', measure: 'narrow', textColor: 'soft'}
      : {headingSpacing: 'none'}),
    ...extra,
  })

// A heading only screen readers hear (h2.sr): it takes no room on the page.
export const srHeading = (heading) =>
  text({heading, headingLevel: 'h2', hideHeading: true, animation: 'none'})

// Small print (.small): 14px grey, pulled up under the block above.
export const note = (...paras) =>
  text({
    body: paras.map((p) => (Array.isArray(p) ? para(...p) : para(p))),
    textSize: 'note',
    textColor: 'muted',
    closeAbove: true,
  })

// Rich-text note for a table's own note field.
export const noteBody = (...paras) => paras.map((p) => (Array.isArray(p) ? para(...p) : para(p)))

// The design's .sheet of figures. rows: [value, meaning, extra] where extra
// can carry {source, link, status}.
export const figures = (rows, extra = {}) => ({
  _type: 'fsFigures',
  colour: 'primary',
  showHeader: false,
  rows: keyed(
    rows.map(([value, meaning, more = {}]) => ({
      _type: 'fsFigureRow',
      value,
      meaning,
      ...(more.source ? {source: more.source} : {}),
      ...(more.status ? {status: more.status} : {}),
      ...(more.link ? {link: more.link} : {}),
    })),
  ),
  ...extra,
})

// The title band at the top of an inner page (.page-head): a page label, the
// h1, a lede and any actions, with a hairline below.
export const pageHead = ({crumb, title, lede, buttons, pfas = false, smallPrint}) =>
  section(
    'Page title',
    [
      text({
        eyebrow: crumb,
        eyebrowSize: 'crumb',
        eyebrowColor: pfas ? 'accentAlt' : 'primary',
        heading: title,
        headingLevel: 'h1',
        headingSize: 'display',
        headingMeasure: 'page',
        body: [para(lede)],
        textSize: 'lead',
        measure: 'narrow',
        textColor: 'soft',
        ...(buttons ? {buttons} : {}),
        ...(smallPrint ? {buttonNote: [para(smallPrint)]} : {}),
        animation: 'none',
      }),
    ],
    {spacing: 'pageHead', rules: 'bottom', layout: layout('1', {gap: 'none'})},
  )

// A two-column split (.split 5:7, .split.even, .split.rev 7:5).
export const split = (label, left, right, {tracks = [5, 7], ...extra} = {}) =>
  section(label, [left, right], {
    layout: tracks === 'even' ? layout('2', {gap: 'wide', alignY: 'top'}) : layout(tracks, {gap: 'wide', alignY: 'top'}),
    ...extra,
  })

// A column holding several blocks in a stack.
export const stack = (blocks, gap = 'normal') => row('1', blocks, {layout: {gap}})

// Uploads, cached so a file used twice goes up once (Sanity also dedupes by
// content hash).
export const makeUploader = (client) => {
  const cache = new Map()
  return (kind, url, filename) => {
    const id = `${kind}:${url.href}`
    if (!cache.has(id)) {
      cache.set(
        id,
        client.assets.upload(kind, createReadStream(fileURLToPath(url)), {
          filename: filename || url.pathname.split('/').pop(),
        }),
      )
    }
    return cache.get(id)
  }
}

export const imageRef = (asset, alt) => ({_type: 'image', asset: ref(asset._id), ...(alt ? {alt} : {})})
export const fileRef = (asset) => ({_type: 'file', asset: ref(asset._id)})
