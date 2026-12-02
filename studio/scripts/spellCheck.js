/**
 * Sanity Content Spell Checker
 *
 * Fetches all text content from Sanity CMS and runs spell check.
 *
 * USAGE:
 *   cd studio
 *   npm install nspell dictionary-en
 *   node scripts/spellCheck.js
 *
 * OPTIONS:
 *   --verbose    Show all checked text
 *   --json       Output results as JSON
 */

/* eslint-env node */
import {createClient} from '@sanity/client'
import nspell from 'nspell'
import enDictionary from 'dictionary-en'

// Sanity config - hardcoded from sanity.config.js
const client = createClient({
  projectId: 'u6q4ob1e',
  dataset: 'production',
  apiVersion: '2025-10-01',
  useCdn: false,
})

// Custom dictionary - add project-specific words here
const customWords = [
  // Company/project names
  'Sanity',
  'ASX',
  'PNG',
  'CCP',
  'JORC',
  'Lance',
  'Dagger',
  'Karoo',

  // Technical terms
  'CMS',
  'API',
  'CDN',
  'URL',
  'PDF',
  'ESG',
  'EPC',

  // Mining/uranium industry terms
  'mineralisation',
  'mineralised',
  'mineralogy',
  'uranium',
  'ISR',
  'scalable',
  'decarbonisation',

  // British English spellings (Australian client)
  'recognised',
  'recognise',
  'recognising',
  'minimise',
  'minimised',
  'minimising',
  'stabilise',
  'stabilised',
  'stabilises',
  'stabilising',
  'stabiliser',
  'stabilisation',
  'optimise',
  'optimised',
  'optimising',
  'totalled',
  'totalling',
  'modelling',
  'modelled',
  'licence',
  'licences', // noun form
  'metres',
  'kilometres',
  'colour',
  'colours',
  'coloured',
  'favour',
  'favours',
  'favoured',
  'favourable',
  'honour',
  'honours',
  'honoured',
  'behaviour',
  'behaviours',
  'labour',
  'labours',
  'centre',
  'centres',
  'centred',
  'fibre',
  'fibres',
  'litre',
  'litres',
  'analyse',
  'analysed',
  'analysing',
  'catalyse',
  'catalysed',
  'catalysing',
  'paralyse',
  'paralysed',
  'paralysing',
  'programme',
  'programmes',
  'defence',
  'defences',
  'offence',
  'offences',
  'pretence',
  'cheque',
  'cheques',
  'grey',
  'ageing',
  'judgement',
  'acknowledgement',
  'enquire',
  'enquiry',
  'enquiries',
  'fulfil',
  'fulfilled',
  'fulfilling',
  'fulfilment',
  'skilful',
  'skilfully',
  'wilful',
  'wilfully',
  'instalment',
  'instalments',
  'enrol',
  'enrolled',
  'enrolling',
  'enrolment',
  'catalogue',
  'catalogued',
  'dialogue',
  'dialogues',
  'monologue',
  'monologues',
  'prologue',
  'prologues',
  'analogue',
  'analogues',
  'homologue',
  'homologues',
  'tonnes',
  'aluminium',
  'sulphur',
  'sulphate',
  'sulphates',
  'pyjamas',
  'aeroplane',
  'manoeuvre',
  'manoeuvres',
  'manoeuvred',
  'endeavour',
  'endeavours',
  'endeavoured',
  'harbour',
  'harbours',
  'rumour',
  'rumours',
  'vapour',
  'vapours',
  'savour',
  'savours',
  'savoury',
  'arbour',
  'arbours',
  'candour',
  'clamour',
  'demeanour',
  'enamour',
  'enamoured',
  'fervour',
  'glamour',
  'glamorous',
  'humour',
  'humours',
  'humorous',
  'neighbour',
  'neighbours',
  'neighbourhood',
  'odour',
  'odours',
  'parlour',
  'parlours',
  'rigour',
  'rigours',
  'rigorous',
  'rancour',
  'splendour',
  'succour',
  'tumour',
  'tumours',
  'valour',
  'vigour',
  'vigorous',
  'signaller',
  'councillor',
  'councillors',
  'counsellor',
  'counsellors',
  'traveller',
  'travellers',
  'jeweller',
  'jewellers',
  'jewellery',
  'marvellous',
  'cancelled',
  'cancelling',
  'labelled',
  'labelling',
  'levelled',
  'levelling',
  'modeller',
  'panelled',
  'panelling',
  'quarrelled',
  'quarrelling',
  'signalled',
  'signalling',
  'tunnelled',
  'tunnelling',
  'dialled',
  'dialling',
  'equalled',
  'equalling',
  'initialled',
  'initialling',
  'marshalled',
  'marshalling',
  'pedalled',
  'pedalling',
  'pencilled',
  'pencilling',
  'rivalled',
  'rivalling',
  'stencilled',
  'stencilling',
  'tasselled',
  'funnelled',
  'funnelling',
  'shovelled',
  'shovelling',
  'snorkelled',
  'snorkelling',
  'unrivalled',
  'tranquillity',
  'tranquilliser',
  'woollen',
  'woollens',
  'focussed',
  'focussing',
  'benefited',
  'benefiting',
  'biased',
  'biasing',
  'worshipped',
  'worshipping',
  'kidnapped',
  'kidnapping',
  'kidnapper',
  'handicapped',
  'handicapping',

  // Location names - Papua New Guinea
  'Papua',
  'Moresby',
  'Orokolo',
  'Kido',

  // People names
  'Musje',
  'Werror',

  // Industry terms
  'Handymax',
  'tpd',
  'workability',
  'capita',
  'whistleblower',
  'Whistleblower',
  'transformative',
  'homogenous',
  'mineable',
  'cashflow',
  'cashflows',
  'brownfields',
  'Mtpa',
  'reconfiguring',

  // British/Australian English
  'amongst',
  'whilst',
  'towards',
  'forwards',
  'backwards',
  'afterwards',
  'emphasising',
  'emphasised',
  'emphasise',

  // Company/brand names
  'PowerChina',
  'Mayur',
  'Billiton',
  'Graymont',
  "Graymont's",
  'Sibelco',
  'Macquarie',
  'Bennelong',
  'Aviva',
  'Centrex',
  'Alinta',
  'Rinehart',
  "Rinehart's",

  // People surnames (from team bios)
  'Charlton',
  'Crossley',
  'Pegum',
  'Zoller',
  'Indermaur',
  'Downham',
  'Lockyer',
  'Mulder',
  'McBride',
  'Shyan',

  // Place names
  'Tedi',
  'Wilpinjong',
  'Yabulu',
  'Curtin',
  'Rea',

  // Abbreviations
  'Pty',
  'Ltd',

  // Misc
  'Ok', // Ok Tedi mine
  "PNG's",
]

// Words to ignore (common false positives)
const ignoredPatterns = [
  /^https?:\/\//i, // URLs
  /^[A-Z]{2,}$/, // All-caps acronyms
  /^\d+$/, // Numbers
  /^@/, // Mentions
  /^#/, // Hashtags
]

/**
 * Extract plain text from Portable Text blocks
 */
function extractTextFromPortableText(blocks) {
  if (!blocks || !Array.isArray(blocks)) return []

  const texts = []

  for (const block of blocks) {
    if (block._type === 'block' && block.children) {
      for (const child of block.children) {
        if (child.text) {
          texts.push({
            text: child.text,
            context: 'portableText',
          })
        }
      }
    }
  }

  return texts
}

/**
 * Recursively extract all text content from a document
 */
function extractAllText(obj, path = '', results = []) {
  if (!obj || typeof obj !== 'object') {
    if (typeof obj === 'string' && obj.trim().length > 0) {
      // Skip certain fields - Sanity system fields and technical fields
      const fieldName = path.split('.').pop()
      const skipFields = [
        '_type',
        '_key',
        '_ref',
        '_id',
        '_rev',
        '_createdAt',
        '_updatedAt',
        'slug',
        'asset',
        'hotspot',
        'crop',
        'hex',
        'rgb',
        'hsl',
        'hsv',
        'alpha',
        'current', // slug.current
        'animation',
        'itemType',
        'customClass',
        'gridLayout',
        'escapeTemplateColumns',
        'escapeTemplateRows',
        'customImageHeight',
        'subImageMaxHeight',
        // URL/link fields
        'externalLink',
        'url',
        'href',
        'link',
        'src',
        // Technical fields
        'platform',
        'level',
        'videoSource',
        'email',
      ]
      // Skip paths containing system/technical patterns
      const skipPathPatterns = [
        '_system',
        '_rev',
        'asset',
        'metadata',
        '.id',
        '.rev',
        'sanity.io',
        'cdn.',
        'https',
        'http',
        'flexGridContent.gridLayout',
      ]
      const shouldSkip =
        skipFields.includes(fieldName) ||
        skipPathPatterns.some((pattern) => path.includes(pattern)) ||
        /^[a-f0-9-]{20,}$/i.test(obj) || // UUIDs
        /^[a-zA-Z0-9]{20,}$/.test(obj) || // Long alphanumeric IDs
        /^[a-z]+[A-Z][a-zA-Z]*$/.test(obj) // camelCase identifiers (seniorManagement, etc)

      if (!shouldSkip) {
        results.push({
          text: obj,
          path: path,
        })
      }
    }
    return results
  }

  // Handle arrays (including Portable Text)
  if (Array.isArray(obj)) {
    // Check if this looks like Portable Text
    const isPortableText = obj.some((item) => item?._type === 'block' && item?.children)
    if (isPortableText) {
      const ptTexts = extractTextFromPortableText(obj)
      for (const pt of ptTexts) {
        results.push({
          text: pt.text,
          path: `${path}[portableText]`,
        })
      }
    } else {
      obj.forEach((item, index) => {
        extractAllText(item, `${path}[${index}]`, results)
      })
    }
    return results
  }

  // Handle objects
  for (const [key, value] of Object.entries(obj)) {
    extractAllText(value, path ? `${path}.${key}` : key, results)
  }

  return results
}

/**
 * Check if a word should be ignored
 */
function shouldIgnoreWord(word) {
  // Check against patterns
  for (const pattern of ignoredPatterns) {
    if (pattern.test(word)) return true
  }

  // Ignore very short words (likely abbreviations)
  if (word.length <= 1) return true

  // Ignore words with numbers
  if (/\d/.test(word)) return true

  return false
}

/**
 * Spell check a text string
 */
function checkSpelling(spell, text, path, docInfo) {
  const errors = []

  // Split into words, handling punctuation
  const words = text.match(/[a-zA-Z']+/g) || []

  for (const word of words) {
    if (shouldIgnoreWord(word)) continue

    const cleanWord = word.replace(/^'+|'+$/g, '') // Remove leading/trailing apostrophes
    if (cleanWord.length <= 1) continue

    if (!spell.correct(cleanWord) && !spell.correct(cleanWord.toLowerCase())) {
      // Get suggestions
      const suggestions = spell.suggest(cleanWord).slice(0, 3)

      errors.push({
        word: cleanWord,
        suggestions,
        text: text.substring(0, 100) + (text.length > 100 ? '...' : ''),
        path,
        document: docInfo,
      })
    }
  }

  return errors
}

/**
 * Main spell check function
 */
async function runSpellCheck() {
  const args = process.argv.slice(2)
  const verbose = args.includes('--verbose')
  const jsonOutput = args.includes('--json')

  if (!jsonOutput) {
    console.log('🔍 Sanity Content Spell Checker\n')
    console.log('Loading dictionary...')
  }

  // Load dictionary - enDictionary exports {aff, dic} buffers directly
  const spell = nspell(enDictionary.aff, enDictionary.dic)

  // Add custom words
  for (const word of customWords) {
    spell.add(word)
  }

  if (!jsonOutput) {
    console.log('Fetching content from Sanity...\n')
  }

  // Fetch all content documents
  const query = `{
    "pages": *[_type == "page"]{_id, _type, title, slug, ...},
    "blogs": *[_type == "blog"]{_id, _type, title, slug, ...},
    "team": *[_type == "team"]{_id, _type, name, position, ...},
    "home": *[_type == "home"]{_id, _type, title, ...},
    "settings": *[_type == "settings"]{_id, _type, ...},
    "projects": *[_type == "projects"]{_id, _type, title, slug, ...}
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

  if (!jsonOutput) {
    console.log(`Found ${allDocs.length} documents to check\n`)
  }

  const allErrors = []
  const checkedDocs = []

  for (const doc of allDocs) {
    const docInfo = {
      id: doc._id,
      type: doc._type,
      title: doc.title || doc.name || 'Untitled',
      slug: doc.slug?.current || null,
    }

    const texts = extractAllText(doc)
    const docErrors = []

    for (const {text, path} of texts) {
      if (verbose && !jsonOutput) {
        console.log(`  Checking: ${path} = "${text.substring(0, 50)}..."`)
      }

      const errors = checkSpelling(spell, text, path, docInfo)
      docErrors.push(...errors)
    }

    if (docErrors.length > 0) {
      allErrors.push(...docErrors)
      checkedDocs.push({
        ...docInfo,
        errorCount: docErrors.length,
      })
    }
  }

  // Output results
  if (jsonOutput) {
    console.log(
      JSON.stringify(
        {
          summary: {
            totalDocuments: allDocs.length,
            documentsWithErrors: checkedDocs.length,
            totalErrors: allErrors.length,
          },
          errors: allErrors,
        },
        null,
        2,
      ),
    )
    return
  }

  // Console output
  console.log('='.repeat(60))
  console.log('SPELL CHECK RESULTS')
  console.log('='.repeat(60))
  console.log(`\nDocuments checked: ${allDocs.length}`)
  console.log(`Documents with errors: ${checkedDocs.length}`)
  console.log(`Total spelling issues: ${allErrors.length}\n`)

  if (allErrors.length === 0) {
    console.log('✅ No spelling errors found!')
    return
  }

  // Group errors by document
  const errorsByDoc = {}
  for (const error of allErrors) {
    const key = error.document.id
    if (!errorsByDoc[key]) {
      errorsByDoc[key] = {
        document: error.document,
        errors: [],
      }
    }
    errorsByDoc[key].errors.push(error)
  }

  // Output grouped errors
  for (const {document, errors} of Object.values(errorsByDoc)) {
    console.log('-'.repeat(60))
    console.log(`📄 ${document.type}: ${document.title}`)
    if (document.slug) {
      console.log(`   Slug: ${document.slug}`)
    }
    console.log(`   ID: ${document.id}`)
    console.log(
      `   Studio URL: https://u6q4ob1e.sanity.studio/structure/${document.type};${document.id}`,
    )
    console.log('')

    // Deduplicate errors by word
    const uniqueErrors = {}
    for (const error of errors) {
      if (!uniqueErrors[error.word]) {
        uniqueErrors[error.word] = error
      }
    }

    for (const error of Object.values(uniqueErrors)) {
      console.log(`   ❌ "${error.word}"`)
      if (error.suggestions.length > 0) {
        console.log(`      Suggestions: ${error.suggestions.join(', ')}`)
      }
      console.log(`      Context: "${error.text}"`)
      console.log(`      Field: ${error.path}`)
      console.log('')
    }
  }

  console.log('='.repeat(60))
  console.log('\nTo add words to the custom dictionary, edit the customWords array')
  console.log('at the top of this script.\n')
}

// Run the spell checker
runSpellCheck().catch((error) => {
  console.error('❌ Error running spell check:', error.message)
  process.exit(1)
})
