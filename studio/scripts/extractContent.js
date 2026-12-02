/* eslint-env node */
import {createClient} from '@sanity/client'

const client = createClient({
  projectId: 'u6q4ob1e',
  dataset: 'production',
  apiVersion: '2025-10-01',
  useCdn: false,
})

// Config values to ignore (not actual content)
const configValues = new Set([
  'image', 'video', 'center', 'cover', 'default', 'visible', 'start', 'none',
  'auto', 'left', 'right', 'top', 'bottom', 'list', 'grid', '4', '0', '1', '2', '3',
  'small', 'medium', 'large', 'true', 'false', 'block', 'inline', 'fixed', 'absolute',
  'relative', 'static', 'flex', 'scroll', 'hidden', 'normal', 'bold', 'italic',
])

// Fields that contain actual content to check
const contentFields = [
  'title', 'name', 'description', 'text', 'body', 'bio', 'content', 'contentBlock',
  'featureTitle', 'featureDescription', 'subtitle', 'heading', 'subheading',
  'caption', 'alt', 'label', 'placeholder', 'summary', 'excerpt', 'quote',
  'position', 'qualifications', 'portableText',
]

function extractText(obj, path = '', results = []) {
  if (!obj || typeof obj !== 'object') {
    if (typeof obj === 'string' && obj.trim().length > 0) {
      const fieldName = path.split('.').pop()
      const skipFields = ['_type','_key','_ref','_id','_rev','_createdAt','_updatedAt','asset','hotspot','crop','hex','rgb','hsl','hsv','alpha','current','animation','itemType','customClass','escapeTemplateColumns','escapeTemplateRows','customImageHeight','subImageMaxHeight','externalLink','url','href','link','src','platform','level','videoSource','email','orderRank','mediaType','backgroundPosition','backgroundSize','maxWidth','overflow','horizontal','vertical','borderRadius','imageAlignment','imageHeight','imagePosition','objectFit','objectPosition','padding','pdfListLayout','shadow','verticalAlignment']
      const skipPatterns = ['_system','_rev','asset','metadata','.id','.rev','sanity.io','cdn.','gridLayout','alignment','containerSettings','backgroundSettings']
      const isSystemValue = /^[a-f0-9-]{20,}$/i.test(obj) || /^[a-zA-Z0-9]{20,}$/.test(obj) || /^[a-z]+[A-Z][a-zA-Z]*$/.test(obj)
      const isConfigValue = configValues.has(obj.toLowerCase()) || /^0\|[0-9a-z]+:$/.test(obj)

      // Only include if it's in a content field OR contains actual sentence-like text
      const isContentField = contentFields.some(f => path.toLowerCase().includes(f.toLowerCase()))
      const isActualContent = obj.length > 10 && /[a-zA-Z]{3,}/.test(obj) && !/^[a-z]+[A-Z]/.test(obj)

      if (!skipFields.includes(fieldName) && !skipPatterns.some(p => path.includes(p)) && !isSystemValue && !isConfigValue && (isContentField || isActualContent)) {
        results.push({ text: obj, field: path })
      }
    }
    return results
  }

  if (Array.isArray(obj)) {
    const isPortableText = obj.some(item => item?._type === 'block' && item?.children)
    if (isPortableText) {
      for (const block of obj) {
        if (block._type === 'block' && block.children) {
          for (const child of block.children) {
            if (child.text) {
              results.push({ text: child.text, field: `${path}[portableText]` })
            }
          }
        }
      }
    } else {
      obj.forEach((item, index) => extractText(item, `${path}[${index}]`, results))
    }
    return results
  }

  for (const [key, value] of Object.entries(obj)) {
    extractText(value, path ? `${path}.${key}` : key, results)
  }
  return results
}

async function main() {
  const query = `{
    "pages": *[_type == "page"]{...},
    "blogs": *[_type == "blog"]{...},
    "team": *[_type == "team"]{...},
    "home": *[_type == "home"]{...},
    "settings": *[_type == "settings"]{...},
    "projects": *[_type == "projects"]{...}
  }`

  const content = await client.fetch(query)
  const allDocs = [
    ...content.pages,
    ...content.blogs,
    ...content.team,
    ...content.home,
    ...content.settings,
    ...content.projects,
  ]

  const output = []
  for (const doc of allDocs) {
    const docInfo = {
      type: doc._type,
      id: doc._id,
      title: doc.title || doc.name || 'Untitled',
      slug: doc.slug?.current,
    }
    const texts = extractText(doc)
    for (const t of texts) {
      output.push({
        ...docInfo,
        ...t,
      })
    }
  }

  console.log(JSON.stringify(output, null, 2))
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
