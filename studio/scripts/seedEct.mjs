/**
 * Seeds the ECT dataset from the approved design (design/approved-build):
 * page shells for the sitemap, main and footer navigation, site settings, and
 * the home page sections with the design's copy.
 *
 * Every document has a fixed _id and is written with createOrReplace, so it
 * is safe to re-run, but a re-run OVERWRITES those documents, including any
 * edits made in the Studio. Run it to set up a fresh dataset, not on content
 * editors have started working on.
 *
 *   npx sanity exec scripts/seedEct.mjs --with-user-token
 */
import {createReadStream} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2025-10-01'})
const DESIGN = new URL('../../design/approved-build/', import.meta.url)

let k = 0
const key = () => `k${(++k).toString(36).padStart(4, '0')}`
const keyed = (arr) => arr.map((x) => ({_key: key(), ...x}))
const link = (label, href, style = 'solid') => ({_type: 'ectLink', label, href, style})
const ref = (id) => ({_type: 'reference', _ref: id})

const SAMPLES =
  'mailto:info@ectltd.com.au?subject=MXene%20sample%20and%20data%20request&body=Name%3A%0ACompany%3A%0AApplication%20%28for%20example%20EMI%20shielding%2C%20infrared%20signature%2C%20composites%29%3A%0AQuantity%20and%20form%20needed%3A%0ATimeline%3A%0A'

// Sitemap = the approved build's eleven pages. Only Home has sections so far;
// the rest are shells to build next.
const PAGES = [
  ['mxenes', 'MXenes'],
  ['defence', 'Defence'],
  ['pfas', 'PFAS'],
  ['platform', 'Platform'],
  ['about', 'About'],
  ['investors', 'Investors'],
  ['contact', 'Contact'],
  ['esg', 'ESG'],
  ['legacy', 'Legacy technologies'],
  ['privacy', 'Privacy policy'],
]
const pageId = (slug) => `page-${slug}`

const pages = PAGES.map(([slug, title]) => ({
  _id: pageId(slug),
  _type: 'page',
  title,
  slug: {_type: 'slug', current: `/${slug}`},
  hero: {title, mediaType: 'image'},
  sections: [],
  seo: {title},
}))

const navSection = (title, slug, extra = {}) => ({
  _type: 'navigation.section',
  title,
  ...(slug ? {target: ref(pageId(slug))} : {}),
  ...extra,
})
const navLink = (title, slugOrHref) =>
  slugOrHref.includes(':') || slugOrHref.includes('#')
    ? {_type: 'navigation.link', title, href: slugOrHref}
    : {_type: 'navigation.link', title, target: ref(pageId(slugOrHref))}

const mainNav = {
  _id: 'nav-main',
  _type: 'navigation',
  name: 'Main Navigation',
  title: 'Main Navigation',
  sections: keyed(
    ['mxenes', 'defence', 'pfas', 'platform', 'about', 'investors', 'contact'].map((s) =>
      navSection(PAGES.find(([slug]) => slug === s)[1], s),
    ),
  ),
}

const footerNav = {
  _id: 'nav-footer',
  _type: 'navigation',
  name: 'Footer Navigation',
  title: 'Footer Navigation',
  sections: keyed([
    navSection('Technology', null, {
      links: keyed([
        navLink('MXenes', 'mxenes'),
        navLink('Defence', 'defence'),
        navLink('PFAS destruction', 'pfas'),
        navLink('Flash Joule heating', 'platform'),
      ]),
    }),
    navSection('Investors', null, {
      links: keyed([
        navLink('Investor centre', 'investors'),
        navLink('ASX announcements', '/investors#announcements'),
        navLink('Corporate governance', '/investors#governance'),
        navLink('Share registry (Xcend)', 'https://investor.xcend.app/'),
      ]),
    }),
    navSection('Company', null, {
      links: keyed([
        navLink('About', 'about'),
        navLink('ESG', 'esg'),
        navLink('Legacy technologies', 'legacy'),
        navLink('Contact', 'contact'),
        navLink('info@ectltd.com.au', 'mailto:info@ectltd.com.au'),
      ]),
    }),
  ]),
}

const settings = {
  _id: 'settings',
  _type: 'settings',
  title: 'Environmental Clean Technologies',
  description:
    'ECT uses flash Joule heating, developed at Rice University, to make MXenes in Texas and to break down the forever chemicals other treatments only move.',
  mainNavigation: ref('nav-main'),
  footerNavigation: ref('nav-footer'),
  headerCta: link('Request samples and data', SAMPLES),
  footerText:
    'Environmental Clean Technologies Limited commercialises flash Joule heating, making MXenes in the United States and destroying PFAS.',
  listings: ['ASX: ECT', 'OTCQB: ECTHF'],
  copyrightText: 'Environmental Clean Technologies Limited. ACN 009 120 405',
  legalLinks: keyed([link('Privacy policy', '/privacy', 'text')]),
  socialMedia: keyed([
    {platform: 'linkedin', url: 'https://www.linkedin.com/company/environmental-clean-technologies-limited'},
    {platform: 'x', url: 'https://x.com/ectltd'},
  ]),
  contact: {email: 'info@ectltd.com.au'},
}

async function homeDoc() {
  const photo = await client.assets.upload(
    'image',
    createReadStream(fileURLToPath(new URL('img/texas-campus.jpg', DESIGN))),
    {filename: 'texas-campus.jpg'},
  )

  return {
    _id: 'home',
    _type: 'home',
    title: 'Home',
    slug: {_type: 'slug', current: '/'},
    seo: {title: 'ECT: US-made MXenes and PFAS destruction'},
    sections: keyed([
      {
        _type: 'ectHero',
        heading: 'US-made MXenes for defence, and a way to destroy PFAS, not just move it.',
        lede: 'ECT uses flash Joule heating, developed at Rice University, to make MXenes in Texas and to break down the forever chemicals other treatments only move.',
        links: keyed([
          link('Request samples and data', SAMPLES),
          link('Investor centre', '/investors', 'ghost'),
        ]),
        caption: 'MXene, drawn from electron microscope images: stacked sheets, each a few atoms thick.',
        pulse: {
          date: '2026-11-18',
          text: 'Dedicated MXene production reactor commissioned in Texas.',
          link: link('Read the announcement', '/investors#announcements', 'text'),
        },
      },
      {
        _type: 'ectApps',
        band: 'white',
        heading: 'Two applications, one platform.',
        lede: "MXenes are ECT's near-term focus. PFAS destruction runs on the same flash Joule heating platform and remains a core part of the business.",
        apps: keyed([
          {
            _type: 'ectApp',
            variant: 'mx',
            title: 'MXenes',
            tag: 'Near-term focus: defence and advanced materials',
            body: 'A conductive material a few atoms thick. Thin coatings shield electronics from interference and reduce heat signature, and are lighter than metal shielding.',
            points: [
              'Made in Texas from US-sourced precursor',
              'Licences from Rice University and Drexel University, and a sublicence for military end use',
              'First production campaign under way in a dedicated reactor',
            ],
            links: keyed([
              link('About MXenes', '/mxenes', 'text'),
              link('MXenes for defence', '/defence', 'text'),
            ]),
          },
          {
            _type: 'ectApp',
            variant: 'pf',
            title: 'PFAS destruction',
            tag: 'Second application on the same platform',
            body: "Today most PFAS is filtered out and sent to landfill or incineration. ECT's process breaks it down instead, in contaminated soil and in used filter media.",
            points: [
              'More than 99% of PFAS removed from contaminated soil in the lab',
              '22 kW pilot system built',
              'Field demonstration targeted for Q1 2027',
            ],
            links: keyed([link('How PFAS destruction works', '/pfas', 'text')]),
          },
        ]),
      },
      {
        _type: 'ectSteps',
        band: 'paper',
        heading: 'How flash Joule heating works.',
        lede: 'A short, intense electrical pulse heats material to high temperature in seconds. What goes in decides what comes out.',
        steps: keyed([
          {
            _type: 'ectStep',
            variant: 'mx',
            title: 'The pulse',
            text: 'An electrical discharge passes through the material and heats it in seconds, with no bulk acid and no long furnace cycle.',
          },
          {
            _type: 'ectStep',
            variant: 'mx',
            title: 'Making MXene',
            text: 'Applied to a ceramic precursor, it strips out one layer of atoms and leaves MXene in 30 to 60 minute runs, against the 48 to 72 hours the conventional hydrofluoric acid process takes.',
          },
          {
            _type: 'ectStep',
            variant: 'pf',
            title: 'Destroying PFAS',
            text: 'Applied to contaminated soil or spent filters, it breaks the carbon to fluorine bond and leaves the fluorine as stable inorganic fluoride.',
          },
        ]),
        links: keyed([link('More on the platform', '/platform', 'text')]),
      },
      {
        _type: 'ectFigures',
        band: 'white',
        heading: 'Why defence wants MXene.',
        lede: 'Drones and soldier systems are found by their heat and their electronics. MXene coatings shield electronics and reduce heat signature at a fraction of the thickness of metal, and are lighter than metal shielding.',
        links: keyed([link('MXenes for defence', '/defence')]),
        variant: 'mx',
        rows: keyed([
          {
            _type: 'ectFigure',
            value: '92 dB',
            meaning:
              'Electromagnetic shielding from a 45 µm MXene film: less than a billionth of the signal gets through',
            source: 'Shahzad et al., Science, 2016',
          },
          {
            _type: 'ectFigure',
            value: '1/20',
            meaning: 'The thickness of copper needed for comparable shielding',
            source: 'Shahzad et al., Science, 2016',
          },
          {
            _type: 'ectFigure',
            value: '~15×',
            meaning: 'Dimmer than ordinary paint on a thermal camera at the same temperature',
            source: 'Li et al., Research, 2022',
          },
        ]),
        note: 'Published research on MXene films. Not test results for ECT material.',
      },
      {
        _type: 'ectTimeline',
        band: 'sky',
        heading: 'From licence to production in Texas.',
        lede: "ECT makes MXene at Metallium's flash Joule heating campus in Texas, under an engineering services agreement. ECT owns the MXene it produces.",
        image: {
          _type: 'image',
          asset: ref(photo._id),
          alt: "Aerial view at dusk of Metallium's flash Joule heating campus in Texas",
        },
        caption:
          "Metallium's flash Joule heating campus in Texas, where ECT's MXene is made. Image: Metallium Limited.",
        variant: 'mx',
        items: keyed(
          [
            ['done', 'August 2026', 'Engineering services agreement with Metallium', 'Access to flash Joule heating reactors and engineering support in Texas.'],
            ['done', 'October 2026', 'MXene formation confirmed', 'Initial flash runs produced MXene, confirmed by SEM and XRD, including third-party XRD.'],
            ['done', '2 November 2026', 'Drexel University licence', 'Worldwide licence for specified commercial MXene uses.'],
            ['done', '16 November 2026', 'Xenica acquisition completed', 'Through its subsidiary Xenica, ECT now holds the Rice licence, the Drexel licence and the MXene Inc sublicence for military end use.'],
            ['done', '18 November 2026', 'Dedicated reactor commissioned', 'Closed-loop control of temperature and gas flow. The first campaign processes about 400 g of US-sourced precursor, focused on conversion and batch-to-batch consistency.'],
            ['next', 'Next', 'Repeatable production and customer qualification', 'Production at commercially relevant scale, then customer evaluation against application requirements.'],
          ].map(([status, when, title, text]) => ({_type: 'ectMilestone', status, when, title, text})),
        ),
      },
      {
        _type: 'ectChain',
        band: 'white',
        heading: 'Built on the institutions that invented the science.',
        items: keyed(
          [
            ['Rice University', 'Exclusive licence', "Flash Joule heating for MXene synthesis, developed in Prof. James Tour's laboratory. Separate licence for PFAS destruction."],
            ['Drexel University', 'Commercial licence', 'Where MXenes were discovered in 2011. Worldwide licence for specified commercial uses.'],
            ['MXene Inc', 'Defence sublicence', 'To produce, use and sell MXenes for military end use.'],
            ['Metallium', 'Production partner', 'Flash Joule heating reactors and engineering support in Texas.'],
          ].map(([who, what, text]) => ({_type: 'ectPartner', who, what, text})),
        ),
      },
      {
        _type: 'ectAnnouncements',
        band: 'white',
        heading: 'Latest announcements.',
        count: 3,
        link: link('All announcements', '/investors#announcements', 'text'),
      },
      {
        _type: 'ectCta',
        band: 'dark',
        heading: 'Testing MXene for a programme or product?',
        links: keyed([link('Request samples and data', SAMPLES), link('Other enquiries', '/contact', 'ghost')]),
      },
    ]),
  }
}

const docs = [...pages, mainNav, footerNav, settings, await homeDoc()]
const tx = client.transaction()
docs.forEach((d) => tx.createOrReplace(d))
await tx.commit()
console.log(`Seeded ${docs.length} documents: ${docs.map((d) => d._id).join(', ')}`)
