/**
 * Seeds the reports archive: one Investor document per entry in
 * ./ect/documents.json (built from the old WordPress site), and writes
 * web/redirects/wp-uploads.json so each old PDF address redirects to its new
 * home.
 *
 *   cd studio && PDF_DIR=/path/to/uploads npx sanity exec scripts/seedDocuments.mjs --with-user-token
 *
 * PDF_DIR holds the old wp-content/uploads files at their original relative
 * paths (2016/10/foo.pdf). Entries with a WebLink URL need no file. Safe to
 * re-run: ids are fixed and Sanity reuses an identical upload.
 */
import {createHash} from 'node:crypto'
import {createReadStream, existsSync, readFileSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2025-10-01'})
const PDF_DIR = process.env.PDF_DIR
const manifest = JSON.parse(readFileSync(new URL('./ect/documents.json', import.meta.url), 'utf8'))
const UPLOADS = '/wp-content/uploads/'

const id = (entry) =>
  `doc-${createHash('sha1').update(entry.url || entry.file).digest('hex').slice(0, 16)}`

const docs = []
const redirects = {}
for (const entry of manifest) {
  const doc = {_id: id(entry), _type: 'investorDocument', title: entry.title, category: entry.category, date: entry.date}
  let target = entry.url
  if (entry.url) doc.url = entry.url
  if (entry.file) {
    if (!PDF_DIR) throw new Error('Set PDF_DIR to the folder holding the old uploads')
    const path = join(PDF_DIR, entry.file.slice(UPLOADS.length))
    if (!existsSync(path)) throw new Error(`Missing ${path}`)
    const asset = await client.assets.upload('file', createReadStream(path), {
      filename: path.split('/').pop(),
    })
    doc.file = {_type: 'file', asset: {_type: 'reference', _ref: asset._id}}
    target = asset.url
    redirects[entry.file] = target
  }
  for (const old of entry.replaces || []) redirects[old] = target
  docs.push(doc)
}

// Governance documents that live in the Investors page's document list
// rather than the archive. Uploaded here so their old address redirects too.
const governance = [['Modern Slavery Policy', '2022/05/220328-policy-modern-slavery.pdf']]
const governanceAssets = {}
for (const [title, rel] of governance) {
  const asset = await client.assets.upload('file', createReadStream(join(PDF_DIR, rel)), {
    filename: rel.split('/').pop(),
  })
  governanceAssets[title] = asset._id
  redirects[UPLOADS + rel] = asset.url
}

const tx = client.transaction()
docs.forEach((d) => tx.createOrReplace(d))
await tx.commit()

writeFileSync(
  new URL('../../web/redirects/wp-uploads.json', import.meta.url),
  JSON.stringify(redirects, null, 1) + '\n',
)
writeFileSync(
  new URL('./ect/governance-assets.json', import.meta.url),
  JSON.stringify(governanceAssets, null, 1) + '\n',
)
console.log(`Seeded ${docs.length} investor documents; ${Object.keys(redirects).length} old PDF addresses mapped.`)
