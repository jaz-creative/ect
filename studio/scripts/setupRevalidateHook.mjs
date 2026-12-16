// Creates (or updates) the Sanity webhook that triggers Next.js revalidation.
//
//   npx sanity exec scripts/setupRevalidateHook.mjs --with-user-token -- --apply
//
// `sanity hook create` is interactive-only with no flags, so this drives the
// management API instead — which also means the webhook's shape is in version
// control rather than being whatever someone typed at a prompt.
//
// The projection is the part that is easy to get wrong: the route reads
// `body._type` and `body.slug`, and Sanity sends the WHOLE document unless a
// projection narrows it. Without it the slug-scoped revalidation silently
// no-ops on every page publish.

import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {getCliClient} from 'sanity/cli'

const APPLY = process.argv.includes('--apply')
const PROJECT_ID = 'u6q4ob1e'
const DATASET = 'production'
const TARGET = process.argv.find((a) => a.startsWith('https://'))

if (!TARGET) {
  console.error('Pass the frontend origin, e.g. https://www.ectltd.com.au')
  process.exit(1)
}

// `sanity exec` bundles the script, so import.meta.url does not point at this
// file on disk. Resolve from the working directory (the studio root) instead.
const envPath = resolve(process.cwd(), '../web/.env.local')
const envRaw = readFileSync(envPath, 'utf8')
const secret = envRaw.match(/^SANITY_WEBHOOK_SECRET=(.*)$/m)?.[1]?.trim()

if (!secret) {
  console.error(`SANITY_WEBHOOK_SECRET not found in ${envPath}`)
  console.error(`  read ${envRaw.length} bytes, ${envRaw.split('\n').length} lines`)
  console.error(`  keys: ${envRaw.split('\n').map((l) => l.split('=')[0]).filter(Boolean).join(', ')}`)
  process.exit(1)
}

const token = getCliClient({apiVersion: '2024-01-01'}).config().token
const API = `https://api.sanity.io/v2021-10-04/hooks/projects/${PROJECT_ID}`

// Field names discovered by probing the management API — `sanity hook create`
// is interactive-only and the shape is not what the docs' curl examples imply.
// A GROQ-powered webhook is `type: 'document'`, and on/filter/projection live
// inside `rule`, not at the top level (top-level filter/projection exist but
// belong to the older transaction hooks and expect objects).
const hook = {
  name: 'Revalidate frontend',
  description: `Clears the Next.js cache for changed content. Target: ${TARGET}`,
  url: `${TARGET}/api/revalidate`,
  dataset: DATASET,
  type: 'document',
  apiVersion: 'v2021-03-25',
  httpMethod: 'POST',
  includeDrafts: false,
  secret,
  rule: {
    on: ['create', 'update', 'delete'],
    // Every type the site reads, directly or through a reference (patterns via
    // pattern->, assets via asset->altText/metadata). The site only refetches
    // on this webhook, so a type missing here never updates on the site.
    filter:
      '_type in ["home","settings","navigation","page","investorDocument","freestylePattern","sanity.imageAsset","sanity.fileAsset"]',
    // Load-bearing. The route reads these fields, and Sanity sends the WHOLE
    // document without a projection. `oldSlug` lets a renamed page's previous
    // URL drop out of the cache; `_id` finds who references a pattern/asset.
    projection: '{_id, _type, "slug": slug.current, "oldSlug": before().slug.current}',
  },
}

const call = async (method, path = '', body) => {
  const res = await fetch(API + path, {
    method,
    headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'},
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`${method} ${res.status}: ${text.slice(0, 300)}`)
  return text ? JSON.parse(text) : null
}

const existing = (await call('GET')).filter((h) => h.name === hook.name)

console.log(`target   ${hook.url}`)
console.log(`filter   ${hook.rule.filter}`)
console.log(`existing ${existing.length} hook(s) named "${hook.name}"`)

if (!APPLY) {
  console.log('\nDRY RUN — pass --apply to write.')
} else if (existing.length) {
  // PATCH updates in place but refuses `type`, which can't change anyway.
  const {type, ...update} = hook
  await call('PATCH', `/${existing[0].id}`, update)
  console.log(`\nUpdated hook ${existing[0].id}.`)
} else {
  const created = await call('POST', '', hook)
  console.log(`\nCreated hook ${created.id}.`)
}
