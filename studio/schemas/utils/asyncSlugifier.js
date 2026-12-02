import {createClient} from '@sanity/client'

export async function asyncSlugifier(input) {
  const client = createClient({
    projectId: 'u6q4ob1e',
    dataset: 'production',
    apiVersion: '2025-11-19',
    useCdn: false,
  })

  const parentQuery = '*[_id == $id][0]' // a GROQ query, feel free to change this up to match what you need
  const parentQueryParams = {
    id: input.doc.parent?._ref || '',
  }
  const parent = await client.fetch(parentQuery, parentQueryParams)
  const parentSlug = parent?.slug?.current ? `${parent.slug.current}` : '' // if there's no parent assign an empty string, it will make the function return the current slug as the root

  // Updated regex to strip out $ and unwanted characters, allowing only alphanumeric, hyphens, and underscores
  const pageSlug = `/${input.doc.title
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-') // Replace everything that is not a letter, number, hyphen, or underscore
    .replace(/-+/g, '-') // Replace multiple hyphens with a single one
    .slice(0, 200)}` // Ensure the slug is not longer than 200 characters

  return `${parentSlug}${pageSlug}`
}
