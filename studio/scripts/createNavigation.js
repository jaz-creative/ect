/**
 * Navigation & Page Creator — Peninsula Energy
 *
 * Creates the `page` documents and `navigation` (main + footer) documents for
 * the Peninsula Energy sitemap (Corporate / Projects / Investors /
 * Sustainability / Contact).
 *
 * USAGE:
 * 1. Create an Editor-role API token: `npx sanity tokens add "Seed Script Token" --role=editor`
 * 2. Put it in studio/.env.local as SANITY_API_TOKEN=<token>
 * 3. Run: node scripts/createNavigation.js
 */

/* eslint-env node */
import {createClient} from '@sanity/client'

try {
  process.loadEnvFile(new URL('../.env.local', import.meta.url))
} catch {
  // .env.local not present — token must already be in the environment
}

const projectId = 'u6q4ob1e'
const dataset = 'production'
const apiVersion = '2025-10-01'
const token = process.env.SANITY_API_TOKEN

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  token,
  useCdn: false,
})

// Sitemap structure, from Peninsula Energy site map (July 2026)
const navStructure = [
  {title: 'Home'},
  {
    title: 'Corporate',
    children: [
      {title: 'Company Overview'},
      {title: 'Board of Directors'},
      {title: 'Management'},
      {title: 'Corporate Governance'},
      {title: 'Corporate Directory'},
      {title: 'Privacy Policy'},
    ],
  },
  {
    title: 'Projects',
    children: [
      {title: 'Lance Project'},
      {title: 'Dagger Project'},
      {title: 'JORC Code Compliant Resources'},
      {title: 'Uranium In-Situ Recovery'},
      {title: 'Karoo Project South Africa'},
    ],
  },
  {
    title: 'Investors',
    children: [
      {title: 'Investor Dashboard'},
      {title: 'Announcements'},
      {title: 'Presentations'},
      {title: 'Target Market Determination'},
      {title: 'Reports'},
      {title: 'Analyst Research'},
      {title: 'Digital Media'},
      {title: 'Fact Sheets'},
    ],
  },
  {
    title: 'Sustainability',
    children: [{title: 'Sustainability Reports'}],
  },
  {
    title: 'Contact',
    children: [{title: 'Contact Information'}],
  },
]

// Footer only surfaces a handful of quick links
const footerStructure = [
  {
    title: 'Corporate',
    children: [{title: 'Privacy Policy'}],
  },
  {
    title: 'Contact',
    children: [{title: 'Contact Information'}],
  },
]

function extractPageHierarchy(structure, parentTitle = null, level = 0, hierarchy = []) {
  structure.forEach((item) => {
    if (item.title && item.title !== 'Home' && !hierarchy.some((h) => h.title === item.title)) {
      hierarchy.push({title: item.title, parentTitle, level})
    }
    if (item.children) {
      extractPageHierarchy(item.children, item.title, level + 1, hierarchy)
    }
  })
  return hierarchy
}

async function createMissingPages(navStructure) {
  console.log('Checking for missing pages...')

  const pageHierarchy = extractPageHierarchy(navStructure)
  const allTitles = pageHierarchy.map((page) => page.title)

  const existingPages = await client.fetch(`*[_type == "page" && title in $titles]{title, _id}`, {
    titles: allTitles,
  })
  const existingTitles = existingPages.map((page) => page.title)

  const missingPages = pageHierarchy.filter((page) => !existingTitles.includes(page.title))
  if (missingPages.length === 0) {
    console.log('All pages already exist')
    return
  }

  missingPages.sort((a, b) => a.level - b.level)
  console.log(`Creating ${missingPages.length} missing pages...`)

  const createdPageMap = new Map()
  existingPages.forEach((page) => createdPageMap.set(page.title, page._id))

  const {asyncSlugifier} = await import('../schemas/utils/asyncSlugifier.js')

  for (const pageInfo of missingPages) {
    console.log(
      `   Creating: ${pageInfo.title}${pageInfo.parentTitle ? ` (child of ${pageInfo.parentTitle})` : ' (top-level)'}`,
    )

    const pageDoc = {
      _type: 'page',
      title: pageInfo.title,
      hero: {title: pageInfo.title, mediaType: 'image'},
      sections: [],
      seo: {title: pageInfo.title},
    }

    if (pageInfo.parentTitle && createdPageMap.has(pageInfo.parentTitle)) {
      pageDoc.parent = {_type: 'reference', _ref: createdPageMap.get(pageInfo.parentTitle)}
    }

    const createdPage = await client.create(pageDoc)

    const generatedSlug = await asyncSlugifier({
      doc: {...createdPage, title: pageInfo.title},
      options: {},
    })

    await client
      .patch(createdPage._id)
      .set({slug: {_type: 'slug', current: generatedSlug}})
      .commit()

    createdPageMap.set(pageInfo.title, createdPage._id)
    console.log(`   Created: ${createdPage.title} -> ${generatedSlug} (${createdPage._id})`)
  }

  console.log(`Created ${missingPages.length} new pages`)
}

async function getPageIdByTitle(title) {
  if (title === 'Home') {
    const home = await client.fetch(`*[_type == "home"][0]{_id}`)
    return home ? home._id : null
  }
  const page = await client.fetch(`*[_type == "page" && title == $title][0]{_id}`, {title})
  return page ? page._id : null
}

async function buildLinks(items) {
  if (!items) return []
  const links = []
  for (const item of items) {
    const targetId = await getPageIdByTitle(item.title)
    const link = {
      _type: 'navigation.link',
      title: item.title,
      target: targetId ? {_type: 'reference', _ref: targetId} : undefined,
      children: item.children ? await buildLinks(item.children) : undefined,
    }
    Object.keys(link).forEach((k) => link[k] === undefined && delete link[k])
    links.push(link)
  }
  return links
}

async function buildSections(structure) {
  const sections = []
  for (const section of structure) {
    const targetId = await getPageIdByTitle(section.title)
    const sectionObj = {
      _type: 'navigation.section',
      title: section.title,
      target: targetId ? {_type: 'reference', _ref: targetId} : undefined,
      links: section.children ? await buildLinks(section.children) : [],
    }
    Object.keys(sectionObj).forEach((k) => sectionObj[k] === undefined && delete sectionObj[k])
    sections.push(sectionObj)
  }
  return sections
}

async function upsertNavigation(name, title, structure) {
  const navDoc = {
    _type: 'navigation',
    name,
    title,
    sections: await buildSections(structure),
  }

  const existing = await client.fetch(`*[_type == "navigation" && name == $name][0]{_id}`, {name})
  if (existing) {
    await client.delete(existing._id)
    console.log(`Deleted existing ${name} document.`)
  }
  const result = await client.create(navDoc)
  console.log(`Created navigation "${name}":`, result._id)
  return result._id
}

async function linkSettingsNavigation(mainNavId, footerNavId) {
  const settings = await client.fetch(`*[_type == "settings"][0]{_id}`)
  const patch = {
    mainNavigation: {_type: 'reference', _ref: mainNavId},
    footerNavigation: {_type: 'reference', _ref: footerNavId},
  }
  if (settings) {
    await client.patch(settings._id).set(patch).commit()
    console.log('Linked navigation on existing settings document')
  } else {
    await client.create({_type: 'settings', title: 'Peninsula Energy', ...patch})
    console.log('Created settings document with navigation linked')
  }
}

async function run() {
  if (!token) {
    throw new Error(
      'Missing SANITY_API_TOKEN. Add it to studio/.env.local (see script header for how to generate one).',
    )
  }

  await createMissingPages(navStructure)

  console.log('Building main navigation...')
  const mainNavId = await upsertNavigation('mainNavigation', 'Main Navigation', navStructure)

  console.log('Building footer navigation...')
  const footerNavId = await upsertNavigation('footerNavigation', 'Footer Navigation', footerStructure)

  await linkSettingsNavigation(mainNavId, footerNavId)

  console.log('Navigation and page creation completed successfully.')
}

run().catch((error) => {
  console.error('Error creating navigation:', error.message)
  process.exit(1)
})
