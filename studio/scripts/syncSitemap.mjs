// Brings the dataset in line with the agreed sitemap.
//
// Run a dry run first (default), then apply:
//   node scripts/syncSitemap.mjs
//   node scripts/syncSitemap.mjs --apply
//
// Order matters: navigation holds HARD references to pages (navigation.link
// `target` has no _weak flag), so a referenced page cannot be deleted until
// the navigation link pointing at it is removed first.

import {createClient} from '@sanity/client'
import {readFileSync} from 'node:fs'

// studio/.env.local is not auto-loaded outside the Studio runtime.
const env = Object.fromEntries(
  readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => l.trim() && !l.trim().startsWith('#') && l.includes('='))
    .map((l) => {
      const i = l.indexOf('=')
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()]
    })
)

const APPLY = process.argv.includes('--apply')

const client = createClient({
  projectId: '2emyaj7h',
  dataset: 'production',
  apiVersion: '2024-01-01',
  token: env.SANITY_API_TOKEN,
  useCdn: false,
})

// Pages that should NOT exist (present in the dataset, absent from the sitemap).
const REMOVE_SLUGS = ['/projects/karoo-project-south-africa']

const log = (...a) => console.log(...a)

async function main() {
  log(APPLY ? '── APPLYING ──\n' : '── DRY RUN (pass --apply to commit) ──\n')

  /* 1. Home document -------------------------------------------------- */
  const home = await client.fetch('*[_id == "home"][0]{_id, title}')
  if (home) {
    log('· home document already exists — leaving alone')
  } else {
    log('+ CREATE  home document (_id: "home", slug "/")')
    if (APPLY) {
      await client.createIfNotExists({
        _id: 'home',
        _type: 'home',
        title: 'Home',
        slug: {_type: 'slug', current: '/'},
        seo: {title: 'Peninsula Energy'},
        sections: [],
      })
    }
  }

  /* 2. Pages to remove ------------------------------------------------ */
  const doomed = await client.fetch(
    '*[_type == "page" && slug.current in $slugs]{_id, title, "slug": slug.current, "sections": count(sections)}',
    {slugs: REMOVE_SLUGS}
  )

  for (const p of doomed) {
    // Guard: never silently destroy a page that has authored content.
    if (p.sections > 0) {
      log(`! SKIP    ${p.slug} — has ${p.sections} section(s); refusing to delete authored content`)
      continue
    }
    const refs = await client.fetch('*[references($id)]{_id, _type, title}', {id: p._id})
    log(`- DELETE  ${p.slug} ("${p.title}", empty) — referenced by ${refs.length} doc(s)`)
    refs.forEach((r) => log(`            ↳ ${r._type} "${r.title}" needs its link removed first`))
  }

  /* 3. Navigation ----------------------------------------------------- */
  const navs = await client.fetch('*[_type == "navigation"]{_id, name, title, sections}')
  const doomedIds = new Set(doomed.filter((p) => p.sections === 0).map((p) => p._id))

  for (const nav of navs) {
    let changed = false
    const sections = (nav.sections || []).map((section) => {
      const next = {...section}

      // Point the "Home" nav item at the home document.
      if (section.title === 'Home' && !section.target) {
        next.target = {_type: 'reference', _ref: 'home'}
        changed = true
        log(`~ NAV     ${nav.title}: "Home" → target home document`)
      }

      // Drop links aimed at pages being removed.
      const links = (section.links || []).filter((link) => {
        const hit = link?.target?._ref && doomedIds.has(link.target._ref)
        if (hit) {
          changed = true
          log(`~ NAV     ${nav.title}: remove link "${link.title}" from ${section.title}`)
        }
        return !hit
      })
      next.links = links
      return next
    })

    if (!changed) {
      log(`· NAV     ${nav.title}: already matches the sitemap`)
      continue
    }
    if (APPLY) {
      await client.patch(nav._id).set({sections}).commit()
    }
  }

  /* 4. Delete the pages (after navigation no longer references them) --- */
  if (APPLY) {
    for (const id of doomedIds) {
      await client.delete(id)
    }
  }

  /* 5. Report the resulting tree -------------------------------------- */
  if (APPLY) {
    const pages = await client.fetch(
      '*[_type == "page"] | order(slug.current){"slug": slug.current}'
    )
    log(`\n── Result: ${pages.length} pages + home ──`)
  }
  log('\nDone.')
}

main().catch((e) => {
  console.error('FAILED:', e.message)
  process.exit(1)
})
