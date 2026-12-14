// The ECT inner pages, built from Freestyle sections to match
// design/approved-build/<page>.html band for band. Copy is the design's,
// word for word.
import {readFileSync} from 'node:fs'
import {
  DESIGN,
  GOVERNANCE,
  btn,
  bullets,
  figures,
  fileRef,
  h2,
  h3,
  head,
  imageRef,
  intro,
  keyed,
  ref,
  layout,
  note,
  noteBody,
  numbered,
  pageHead,
  para,
  row,
  section,
  split,
  srHeading,
  stack,
  statement,
  text,
} from './helpers.mjs'

export const SAMPLES =
  'mailto:info@ectltd.com.au?subject=MXene%20sample%20and%20data%20request&body=Name%3A%0ACompany%3A%0AApplication%20%28for%20example%20EMI%20shielding%2C%20infrared%20signature%2C%20composites%29%3A%0AQuantity%20and%20form%20needed%3A%0ATimeline%3A%0A'
export const PFAS_ENQUIRY =
  'mailto:info@ectltd.com.au?subject=PFAS%20destruction%20enquiry&body=Name%3A%0AOrganisation%3A%0ASite%20or%20waste%20stream%20%28soil%2C%20spent%20GAC%2C%20resin%2C%20other%29%3A%0ALocation%3A%0A'
const XCEND = 'https://investor.xcend.app/'
const WEBLINK = 'https://wcsecure.weblink.com.au/clients/environmentalclean/headline.aspx?headlineid='

// One row of the .grid4 / .steps / .uses pattern: a heading over a short
// line, separated from its neighbours by hairlines.
const cell = (heading, body, extra = {}) =>
  text({heading, headingSize: 'small', body: [para(body)], textSize: 'smallPlus', textColor: 'muted', ...extra})

const step = (n, heading, body) =>
  cell(heading, body, {eyebrow: String(n), eyebrowSize: 'number', eyebrowColor: 'primary'})

// .route: a bordered card with a coloured top edge and its action pinned to
// the foot.
const route = (heading, body, buttons, extra = {}) =>
  text({
    heading,
    headingSize: 'base',
    body: [para(body)],
    textSize: 'smallPlus',
    textColor: 'soft',
    buttons,
    pinButtons: true,
    buttonNoteSize: 'body',
    borderColor: 'grey',
    corners: 'soft',
    padding: 'md',
    ...extra,
  })

// .person in a ruled list.
const person = (name, role, bio) =>
  text({heading: name, headingSize: 'person', tagline: role, taglineColor: 'primary', body: [para(bio)], textSize: 'small', textColor: 'muted'})

// .chain cell (licences and partners).
const partner = (heading, tagline, body) =>
  text({heading, headingSize: 'medium', ...(tagline ? {tagline} : {}), body: [para(body)], textSize: 'smallPlus', textColor: 'soft'})

const ctaBand = (heading, buttons) =>
  section(
    'Call to action',
    [
      text({
        heading,
        headingLevel: 'h2',
        headingSize: 'large',
        headingMeasure: 'cta',
        headingSpacing: 'none',
        beside: 'buttons',
        buttons,
      }),
    ],
    {background: 'primary'},
  )

const loopVideo = (file, poster, description) =>
  section(
    'Video',
    [
      {
        _type: 'fsVideo',
        file: fileRef(file),
        poster: imageRef(poster),
        playback: 'loop',
        description,
        corners: 'soft',
        animation: 'none',
      },
    ],
    {spacing: 'topOnly', layout: layout('1', {gap: 'none'})},
  )

export async function innerPages(upload) {
  const img = (name) => upload('image', new URL(`img/${name}`, DESIGN))
  const media = (name, kind = 'file') => upload(kind, new URL(`media/${name}`, DESIGN))
  const gov = (name) => upload('file', new URL(name, GOVERNANCE))

  const [mxeneLayers, reactor, drone, pfasFlash, defenceVideo, defencePoster, pfasVideo, pfasPoster] =
    await Promise.all([
      img('mxene-layers.jpg'),
      img('reactor.jpg'),
      img('drone-sky.jpg'),
      img('pfas-flash.jpg'),
      media('ect-defence-25s.mp4'),
      media('ect-defence-poster.jpg', 'image'),
      media('ect-pfas-30s.mp4'),
      media('ect-pfas-poster.jpg', 'image'),
    ])

  const governance = await Promise.all(
    [
      ['Corporate Governance Statement', '260831-ECT-Corporate-Governance-Statement-FINAL.pdf'],
      ['Board Charter', '220919-policy-board-charter.pdf'],
      ['Audit and Risk Committee Charter', '220919-policy-audit-risk-committee-charter.pdf'],
      ['Code of Conduct', '220919-policy-code-of-conduct.pdf'],
      ['Securities Trading Policy', '220919-policy-securities-trading.pdf'],
      ['Continuous Disclosure Policy', '220919-policy-continuous-diclosure.pdf'],
      ['Whistleblower Policy', '220919-policy-whistleblower.pdf'],
      ['Constitution', 'ECT-Company-Constitution-30-November-2026.pdf'],
      ['Risk Appetite Statement', '180316-ECT-Risk-Appetite-Statement.pdf'],
      ['Gifts, Benefits, Bribery and Hospitality Policy', '220919-policy-gifts-benefits-bribery-hospitality.pdf'],
      ['Disciplinary Action Procedure', '220919-policy-disciplinary-action-procedure.pdf'],
    ].map(async ([title, name]) => ({_type: 'fsDocument', title, file: fileRef(await gov(name))})),
  )
  // Uploaded by scripts/seedDocuments.mjs (it also redirects the old address).
  const govAssets = JSON.parse(readFileSync(new URL('./governance-assets.json', import.meta.url), 'utf8'))
  for (const [title, assetId] of Object.entries(govAssets)) {
    governance.push({_type: 'fsDocument', title, file: {_type: 'file', asset: ref(assetId)}})
  }

  const media16x9 = (asset, alt, caption, extra = {}) => ({
    _type: 'fsMedia',
    image: imageRef(asset, alt),
    aspect: '16/9',
    corners: 'soft',
    caption,
    ...extra,
  })

  return {
    // ------------------------------------------------------------------ MXenes
    mxenes: {
      seo: {
        title: 'MXenes',
        description:
          'MXenes are metal carbides a few atoms thick. ECT makes them in Texas by flash Joule heating, for defence and advanced materials.',
      },
      sections: [
        pageHead({
          crumb: 'MXenes',
          title: 'A material a few atoms thick.',
          lede: 'MXenes are metal carbides discovered at Drexel University in 2011. Because almost every atom sits on a surface, the surface does the work, and it can be tuned for each application.',
          buttons: [btn('Request samples and data', SAMPLES, 'primary'), btn('How ECT makes it', '#production', 'outlinePrimary')],
        }),
        section(
          'Properties',
          [
            srHeading('Properties of MXene'),
            row(
              '4',
              [
                ['Conductive', 'Metallic conduction absorbs incoming electromagnetic energy.'],
                ['Mixes with water', 'Disperses into inks, coatings and membranes without harsh solvents.'],
                ['Tunable surface', 'Surface chemistry sets the properties for each use.'],
                ['Ultra-thin', 'Applied as an ink, film, powder or coating that drops into existing designs.'],
              ].map(([h, b]) => cell(h, b, {topRule: 'primary'})),
              {layout: {gap: 'divided', tabletTwoUp: true}},
            ),
          ],
          {layout: layout('1', {gap: 'none'})},
        ),
        split(
          'What the research shows',
          {
            _type: 'fsMedia',
            image: imageRef(mxeneLayers, 'Illustration of stacked MXene layers, each about one nanometre thick'),
            aspect: '4/3',
            corners: 'soft',
            caption: 'MXene layers, each about one nanometre thick. Illustration.',
          },
          stack([
            intro('What the research shows.', 'Metal-level shielding at a fraction of the thickness.'),
            figures(
              [
                ['92 dB', 'Shielding from a 45 µm film, less than a billionth of the signal getting through'],
                ['1/20', 'The thickness of copper for comparable shielding'],
                ['~15×', 'Dimmer than ordinary paint on a thermal camera at the same temperature'],
              ],
              {note: noteBody('Published MXene research: Shahzad et al., Science, 2016; Li et al., Research, 2022. Not tests of ECT material.')},
            ),
          ]),
          {background: 'sand'},
        ),
        section('Markets', [
          head(
            'Defence first, then three commercial markets.',
            "Each of these markets has been held back by consistent, affordable supply. ECT's process is built to remove that constraint.",
          ),
          figures(
            [
              ['Defence', 'Electromagnetic and radar shielding, infrared signature, thermal management.', {source: 'MXene Inc sublicence, military end use', link: btn('MXenes for defence', '/defence', 'link')}],
              ['Energy', 'Electrodes for supercapacitors and fast-charging batteries', {source: 'Drexel licence'}],
              ['Coatings', 'Industrial coatings and composites', {source: 'Drexel licence'}],
              ['Water', 'Filtration media that capture PFAS', {source: 'Drexel licence'}],
            ],
            {
              showHeader: true,
              columnLabels: {value: 'Market', meaning: 'Use', source: 'Licence'},
              note: noteBody(
                "The Drexel licence covers specified commercial uses and excludes EMI shielding, antennas and infrared shielding outside military end use. Refer to ECT's ASX announcement of 2 November 2026.",
              ),
            },
          ),
        ]),
        split(
          'How ECT makes MXene',
          intro('How ECT makes MXene.', ['Flash Joule heating, in 30 to 60 minute runs with no liquid acid. ', ['How the process works', '/platform']]),
          figures(
            [
              ['Up to ~74%', 'Lower processing costs than conventional chemical etching'],
              ['>90%', 'Purity, with yields of approximately 56% to 72%'],
              ['250 g', 'Batches in initial production test work, against typically under 100 g for the conventional acid route'],
            ],
            {
              note: noteBody(
                "Purity, yield and cost figures are from published research on flash Joule heating of MXenes, as reported in ECT's ASX announcement of 19 August 2026. Batch size from ECT's investor presentation of 5 August 2026, based on initial test work in Metallium's test reactor. Laboratory results may not be replicated at scale.",
              ),
            },
          ),
          {background: 'sand', anchorId: 'production'},
        ),
        section('Compared with other methods', [
          head('Compared with other methods.', 'For Ti₃C₂Tₓ, the most studied MXene.'),
          {
            _type: 'fsTable',
            columns: ['', 'Chemical vapour deposition', 'Hydrofluoric acid', 'Fluoride-free', 'Flash Joule heating'],
            highlightColumn: 5,
            rows: keyed(
              [
                ['Output per batch', '<0.1 g', '10–100 g', '1–10 g', '250 g'],
                ['Scalable', 'No', 'Partly', 'Partly', 'Yes'],
                ['Avoids hydrofluoric acid', 'Yes', 'No', 'Yes', 'Yes'],
                ['Cost-effective', 'No', 'No', 'Partly', 'Yes'],
                ['Purity', 'Yes', 'Yes', 'No', 'Yes'],
              ].map((cells) => ({_type: 'fsTableRow', cells})),
            ),
            note: noteBody('Sources: ECT investor presentation, 5 August 2026; ECT ASX announcement, 18 November 2026.'),
          },
        ]),
        split(
          'The reactor in Texas',
          stack([
            intro(
              'The reactor in Texas.',
              "Commissioned in November 2026 at Metallium's campus in Texas, for ECT's MXene production campaign.",
            ),
            {
              _type: 'fsMedia',
              image: imageRef(reactor, 'Two engineers in hard hats inspecting the flash Joule heating reactor'),
              aspect: '3/4',
              corners: 'soft',
              maxWidth: 'md',
              textAlign: 'left',
              caption: 'The upgraded flash Joule heating reactor in Texas. Image: Metallium Limited.',
            },
          ]),
          figures(
            [
              ['Control', 'Four temperature probes, with closed-loop control of reactor temperature and gas flow'],
              ['Analysis', 'X-ray diffraction on site, so samples are analysed where they are made'],
              ['Campaign', 'About 400 g of US-sourced titanium aluminium carbide precursor, focused on conversion and batch consistency'],
              ['Capacity', 'A second reactor is being upgraded alongside it'],
            ],
            {valueSize: 'word'},
          ),
          {background: 'primaryLight'},
        ),
        section('The path to commercial supply', [
          head(
            'The path to commercial supply.',
            'MXene formation is confirmed, and the first production campaign in the dedicated reactor is under way.',
          ),
          figures(
            [
              ['Formation', 'MXene made by flash Joule heating, confirmed by SEM and XRD, including third-party XRD', {source: 'Complete, October 2026', status: 'done'}],
              ['Production', 'MXene campaign in the upgraded reactor, with a campaign update on conversion and consistency', {source: 'Under way, update December 2026', status: 'now'}],
              ['Testing', 'Independent testing begins', {source: 'Early December 2026'}],
              ['Results', 'First EMI shielding and infrared results', {source: 'February 2027'}],
              ['Customers', 'First customer evaluations', {source: 'Q2 2027'}],
              ['Scale-up', 'Targeting approximately 1 kg of MXene per day once the process is optimised', {source: 'To follow'}],
            ],
            {
              showHeader: true,
              lastColumn: 'status',
              valueSize: 'word',
              columnLabels: {value: 'Stage', meaning: 'What it involves', source: 'Timing'},
              note: noteBody(
                "Timings from ECT's ASX announcement of 18 November 2026. Timings are indicative and subject to results.",
                [
                  'Flash Joule heating already runs at industrial scale: Universal Matter, a Rice University spin-out, uses it to make graphene. The same platform also destroys PFAS: ',
                  ['PFAS destruction', '/pfas'],
                  '. Production targets are forward-looking and subject to optimisation and repeatability testing.',
                ],
              ),
            },
          ),
        ]),
        ctaBand('Tell us what you need to test.', [btn('Request samples and data', SAMPLES)]),
      ],
    },

    // ----------------------------------------------------------------- Defence
    defence: {
      seo: {
        title: 'Defence',
        description:
          'MXene shields electronics and reduces heat signature in micron-thin layers, lighter than metal shielding, made in the United States.',
      },
      sections: [
        pageHead({
          crumb: 'Defence',
          title: 'Shielding and signature control, made in the United States.',
          lede: 'Uncrewed systems are found by their heat and attacked through their electronics. MXene can be applied as micron-thin layers that shield electronics and reduce heat signature, and are lighter than metal shielding.',
          buttons: [btn('Request samples and data', SAMPLES, 'primary')],
        }),
        loopVideo(
          defenceVideo,
          defencePoster,
          '25-second video: drones are found by their heat and signal; MXene shields electronics and reduces heat signature; made in Texas by flash Joule heating',
        ),
        section('Where it goes on a drone', [
          row(
            [7, 5],
            [
              media16x9(
                drone,
                'A small uncrewed aircraft in flight against a mountain ridge',
                'Drone footage: U.S. Army via DVIDS. The appearance of U.S. Department of Defense visual information does not imply or constitute DoD endorsement.',
              ),
              intro('Where it goes on a drone.', 'Weight saved on shielding goes back into range and payload.'),
            ],
            {layout: {gap: 'wide', alignY: 'top'}},
          ),
          row(
            '3',
            [
              ['Motors and battery', 'Reduce heat signature', 'A thin low-emissivity coating on the hottest parts of the aircraft.'],
              ['Electronics bays', 'Shield the electronics', 'A coating or lining that does the job of metal cans and nickel paint, and weighs less.'],
              ['Airframe', 'Build it into the part', 'Mixed into resins and composites, so shielding becomes part of the structure.'],
            ].map(([where, h, b]) =>
              text({
                eyebrow: where,
                eyebrowSize: 'label',
                eyebrowColor: 'primary',
                heading: h,
                headingSize: 'base',
                body: [para(b)],
                topRule: 'primary',
              }),
            ),
            {layout: {gap: 'divided'}},
          ),
        ], {layout: layout('1', {gap: 'loose'})}),
        split(
          'Applications under the defence sublicence',
          intro('Applications under the defence sublicence.', null, {
            headingSpacing: 'auto',
            body: [
              para(
                'Through its subsidiary Xenica, ECT holds a sublicence from MXene Inc to produce, use and sell MXenes for military end use. MXene Inc holds the exclusive licence from Drexel University for that field. The sublicence has a five-year initial term with automatic one-year renewals.',
              ),
            ],
          }),
          figures(
            [
              ['EMI', 'Electromagnetic interference shielding'],
              ['IR', 'Infrared camouflage'],
              ['Thermal', 'Thermal management'],
              ['Radar', 'Radar absorption'],
            ],
            {valueSize: 'word'},
          ),
          {tracks: 'even', background: 'sand'},
        ),
        split(
          'Why US supply matters now',
          stack([
            intro(
              'Why US supply matters now.',
              'From 1 January 2027, US Executive Order 14415 restricts sourcing waivers for non-compliant suppliers. ECT expects this to speed qualification of domestic supply.',
            ),
            note('ECT ASX announcement, 14 September 2026.'),
          ]),
          text({
            body: [
              para(
                "ECT's MXene is made in Texas from US-sourced precursor, by a process that avoids hydrofluoric acid, the hazardous etchant conventional production relies on.",
              ),
              para('Defence buys qualified material in kilogram quantities against specification, so revenue can begin well before mass-market volumes.'),
            ],
          }),
          {tracks: 'even'},
        ),
        section(
          'Working with ECT',
          [
            head('Working with ECT.', 'We start with your requirements, then test against them.'),
            row(
              '5',
              [
                [1, 'Sample', 'Material and published data for your application.'],
                [2, 'Specification testing', 'Testing against your performance requirements.'],
                [3, 'Qualification', 'Formal qualification for your platform.'],
                [4, 'Supply agreement', 'Volumes, form and delivery agreed.'],
                [5, 'Repeat orders', 'Ongoing supply from US production.'],
              ].map(([n, h, b]) => step(n, h, b)),
              {layout: {gap: 'steps'}},
            ),
            text({
              buttons: [btn('Request samples and data', SAMPLES, 'primary')],
              buttonNoteSpacing: 'apart',
              buttonNote: [
                para(
                  'The MXene Inc sublicence is not a customer contract, and ECT has no contracted defence sales. Defence enquiries may be subject to US export controls.',
                ),
              ],
            }),
          ],
          {background: 'primaryLight'},
        ),
      ],
    },

    // -------------------------------------------------------------------- PFAS
    pfas: {
      seo: {
        title: 'PFAS destruction',
        description:
          "ECT's flash Joule heating process, developed at Rice University, breaks PFAS down instead of moving it to a filter or a landfill.",
      },
      sections: [
        pageHead({
          crumb: 'PFAS destruction',
          pfas: true,
          title: 'Destroying forever chemicals, not moving them.',
          lede: "PFAS are chemicals that barely break down in nature. Most treatment today separates them from water or soil and leaves them in a filter or a landfill. ECT's process, developed at Rice University, breaks them down.",
          buttons: [btn('Talk to us about a PFAS site', PFAS_ENQUIRY, 'accentAlt')],
        }),
        loopVideo(
          pfasVideo,
          pfasPoster,
          '30-second video: PFAS are forever chemicals left in soil and water by decades of firefighting foam; most treatment captures PFAS and moves it; flash Joule heating breaks the carbon to fluorine bond, leaving stable inorganic fluoride',
        ),
        section('Moved, or destroyed', [
          head('Moved, or destroyed.'),
          row(
            '2',
            [
              text({
                heading: 'Treatment today',
                headingSize: 'base',
                tagline: 'Separation',
                taglineColor: 'grey',
                body: [
                  ...numbered([
                    'Contaminated water or soil',
                    'PFAS captured on carbon filters or resins, or the soil is dug up',
                    'Spent filters and soil go to landfill, incineration or storage',
                  ]),
                  statement('The PFAS is moved.'),
                ],
                listStyle: 'flow',
                background: 'sand',
                borderColor: 'grey',
                corners: 'soft',
                padding: 'panel',
              }),
              text({
                heading: "ECT's process",
                headingSize: 'base',
                tagline: 'Rapid Electrothermal Mineralisation',
                body: [
                  ...numbered([
                    'Contaminated soil or spent filter media',
                    'A burst of flash heating breaks the carbon to fluorine bond',
                    'The fluorine is left as stable inorganic fluoride',
                  ]),
                  statement('The PFAS is destroyed.'),
                ],
                listStyle: 'flow',
                background: 'accentAlt',
                corners: 'soft',
                padding: 'panel',
              }),
            ],
            {layout: {gap: 'tight'}},
          ),
        ]),
        split(
          'Results to date',
          intro('Results to date.', 'Laboratory results, now being taken to the field with a 22 kW pilot system.'),
          figures(
            [
              ['>99%', 'PFAS removed from contaminated soils (lab)'],
              ['>96%', 'Defluorination of PFAS captured on spent carbon, with 99.98% removal of PFOA (lab)'],
              ['22 kW', 'Pilot system, about 18 times the power of the lab prototype'],
            ],
            {colour: 'accentAlt', note: noteBody('Laboratory results were achieved under controlled conditions and may not be replicated in the field.')},
          ),
          {background: 'sand'},
        ),
        split(
          'Where it stands',
          stack([
            intro('Where it stands.'),
            media16x9(pfasFlash, 'Illustration of a flash of electrical heat breaking apart a PFAS molecule', 'Flash heating breaking the carbon to fluorine bond. Illustration.'),
          ]),
          {
            _type: 'fsTimeline',
            colour: 'accentAlt',
            items: keyed(
              [
                ['done', 'April 2026', 'Licence extended to PFAS-laden carbon', 'Covers the spent granular activated carbon that water treatment leaves behind.'],
                ['done', 'June 2026', '22 kW pilot system built', 'Runs without conductive additives.'],
                ['done', 'June 2026', 'Data submitted to the US EPA', "Public comment on the EPA's interim guidance on PFAS destruction and disposal."],
                ['next', 'Targeted Q1 2027', 'Field demonstration', 'Treating contaminated material on site.'],
              ].map(([status, when, title, txt]) => ({_type: 'fsMilestone', status, when, title, text: txt})),
            ),
          },
        ),
        split(
          'The people behind it',
          intro('The people behind it.'),
          text({
            body: [
              para(
                "The process comes from Prof. James Tour's laboratory at Rice University, which developed flash Joule heating. Rob Bilott, the environmental attorney and long-time PFAS advocate, sits on ECT's advisory board.",
              ),
            ],
            buttons: [btn('Talk to us about a PFAS site', PFAS_ENQUIRY, 'accentAlt'), btn('The platform', '/platform', 'outlinePrimary')],
            buttonNoteSpacing: 'apart',
            buttonNote: [
              para(
                "Field demonstration timing is indicative and subject to validation, as set out in ECT's investor presentation of October 2026. Refer also to ECT's ASX announcements of 7 April, 15 June and 29 June 2026.",
              ),
            ],
          }),
          {tracks: 'even', background: 'primaryLight'},
        ),
      ],
    },

    // ---------------------------------------------------------------- Platform
    platform: {
      seo: {
        title: 'Flash Joule heating',
        description:
          'Flash Joule heating passes a high-current electrical pulse through a material to heat it in seconds. ECT uses it to make MXenes and to destroy PFAS.',
      },
      sections: [
        pageHead({
          crumb: 'Platform',
          title: 'Flash Joule heating.',
          lede: "Flash Joule heating, developed in Professor James Tour's laboratory at Rice University, passes a high-current electrical pulse through a material to heat it in seconds. ECT uses the same process to make MXenes and to destroy PFAS.",
        }),
        section(
          'How it works',
          [
            srHeading('How flash Joule heating works'),
            row(
              '3',
              [
                [1, 'Electrical pulse', 'A high-current pulse passes through the material.'],
                [2, 'Heat in seconds', 'The material heats in seconds, under controlled gas.'],
                [3, 'A different result', 'For MXenes, a layer of atoms is stripped out without liquid acid. For PFAS, the heat breaks the carbon-fluorine bond.'],
              ].map(([n, h, b]) => step(n, h, b)),
              {layout: {gap: 'steps'}},
            ),
          ],
          {layout: layout('1', {gap: 'none'})},
        ),
        section(
          'One process, two applications',
          [
            head('One process, two applications.'),
            row(
              '2',
              [
                route('MXenes', 'Making MXene in Texas in minutes rather than days, for defence and advanced materials.', [btn('How ECT makes MXene', '/mxenes#production', 'primary')], {topRule: 'primary', background: 'white'}),
                route('PFAS', 'Breaking down PFAS in contaminated soil and spent filter media, rather than moving it to landfill.', [btn('PFAS destruction', '/pfas', 'outlinePrimary')], {topRule: 'accentAlt', background: 'white'}),
              ],
              {layout: {gap: 'tight'}},
            ),
            {...note('Flash Joule heating already runs at industrial scale: Universal Matter, a Rice University spin-out, uses it to make graphene.'), closeAboveSpace: 'more'},
          ],
          {background: 'sand'},
        ),
      ],
    },

    // ------------------------------------------------------------------- About
    about: {
      seo: {
        title: 'About ECT',
        description:
          'Environmental Clean Technologies Limited (ASX: ECT, OTCQB: ECTHF) is commercialising flash Joule heating from Rice University: its board, advisers, licences and partners.',
      },
      sections: [
        pageHead({
          crumb: 'About ECT',
          title: 'One platform, two high-value markets.',
          lede: 'Environmental Clean Technologies Limited (ASX: ECT, OTCQB: ECTHF) is commercialising flash Joule heating from Rice University. US-made MXenes for defence and advanced materials are the near-term focus, and PFAS destruction is the second application on the same platform.',
        }),
        section('Board and management', [
          head('Board of directors.'),
          row(
            '4',
            [
              person('Faldi Ismail', 'Executive Chair', 'Mr Ismail is a seasoned corporate adviser and entrepreneur with more than 20 years of experience in capital markets, specialising in identifying, structuring and financing emerging growth companies. He has been instrumental in establishing and listing numerous ASX entities, particularly across the resources, energy and technology sectors, and has a proven track record in corporate strategy, capital raising and M&A, with board and advisory roles across a range of successful ventures.'),
              person('Jefferson Harcourt', 'Non-Executive Director', 'Mr Harcourt is an electrical engineer with more than 25 years of experience in technology commercialisation. He established Grey Innovation Group in 1998, delivering engineering and production programs for Hewlett-Packard and Bosch and commercialising ventures including GreyScan and Eco Detection. In 2020 he led the notus Emergency Invasive Ventilator Program, a consortium of more than 30 Australian manufacturers that delivered TGA-approved ventilators to the National Medical Stockpile under a $31.3 million Federal contract. He is Executive Director of Eco Detection.'),
              person('Lewis Utting', 'Non-Executive Director', 'Mr Utting is an experienced commercial and strategy executive with a track record of building emerging technology businesses and driving shareholder value. He was previously Managing Director and CEO of SciDev Ltd (ASX: SDV), where the company delivered significant commercial growth and share price appreciation during his tenure. He joined Iondrive Ltd (ASX: ION) in October 2024 and has since held senior commercial, strategy and CEO roles, helping drive its US expansion, strategic partnerships and market rerating.'),
              person('Jon Gourlay', 'Non-Executive Director', 'Mr Gourlay is a chartered accountant with extensive experience in financial management, operational excellence, risk management and investor relations. He has served in senior roles at Newcrest Mining Limited and Glencore plc, including as Technology and Innovation Commercial Manager at Newcrest. He is also a Director and Chair of the Audit and Risk Committee of SciDev Ltd (ASX: SDV).'),
            ],
            {layout: {gap: 'ruled', tabletTwoUp: true}},
          ),
          head('Management.'),
          row(
            '4',
            [
              person('Justin Sharp', 'Chief Technology Officer', "Mr Sharp holds a Master's degree in Chemical Engineering from Rice University and a Bachelor of Science in Chemistry from James Madison University. He has served as Chief Technology Officer of ECT since November 2025, having formerly worked as a Research Assistant in the Department of Chemistry at Rice University and previously served as a USRA Graduate Researcher at NASA. Mr Sharp has helped develop several patents related to flash Joule heating technologies and materials synthesis, and has authored numerous publications on mineral separation techniques, environmental remediation and flash Joule heating."),
            ],
            {layout: {gap: 'ruled', tabletTwoUp: true}},
          ),
        ]),
        section(
          'Advisory board',
          [
            head('Advisory board.'),
            row(
              '4',
              [
                person('Professor James Tour', 'Rice University', "Professor Tour is Professor of Chemistry and Professor of Materials Science and NanoEngineering at Rice University, and a global authority in chemistry, nanotechnology and advanced materials. He invented the patented flash Joule heating process behind ECT's PFAS remediation work, and his honours include membership of the US National Academy of Engineering."),
                person('Robert Bilott', 'Environmental attorney', 'Mr Bilott is an American environmental attorney renowned for leading landmark litigation on behalf of people harmed by PFAS contamination, including cases against DuPont and 3M. Over a 35-year legal career he has secured billions of dollars in recoveries, and he is a recipient of the Right Livelihood Award.'),
                person('Hirokazu Minami', 'Advisory Board member', "Mr Minami has more than a decade of executive leadership across Japan's heavy industry, chemicals, energy, aerospace and defence sectors. He has served as a Representative Director across the Mainami Group, a Japanese aviation fuel and petroleum logistics group whose largest shareholder is his family, and he supports ECT's entry into the Japanese PFAS market."),
              ],
              {layout: {gap: 'ruled', tabletTwoUp: true}},
            ),
          ],
          {background: 'sand'},
        ),
        section('Licences and partners', [
          head('Licences and partners.'),
          row(
            '4',
            [
              partner('Rice University', 'Licences', 'An exclusive licence for flash Joule heating MXene synthesis, and a licence for PFAS destruction.'),
              partner('Drexel University', 'Commercial licence', 'Where MXenes were discovered. Worldwide licence for specified commercial uses.'),
              partner('Defence sublicence', null, 'To produce, use and sell MXenes for military end use.'),
              partner('Metallium', 'Production partner', 'Flash Joule heating reactors and engineering support in Texas.'),
            ],
            {layout: {gap: 'cells'}, borderColor: 'grey', corners: 'soft', padding: 'none'},
          ),
          {...note(["ECT's earlier technologies are listed on the ", ['legacy technologies', '/legacy'], ' page.']), closeAboveSpace: 'more'},
        ]),
      ],
    },

    // --------------------------------------------------------------- Investors
    investors: {
      seo: {
        title: 'Investor centre',
        description:
          'Announcements, presentations, reports and governance documents for shareholders of Environmental Clean Technologies Limited (ASX: ECT).',
      },
      sections: [
        pageHead({
          crumb: 'Investors',
          title: 'Investor centre.',
          lede: 'Announcements, presentations, reports and governance documents for shareholders of Environmental Clean Technologies Limited.',
        }),
        section(
          'Share price',
          [
            {
              _type: 'fsSharePrice',
              heading: 'ASX: ECT',
              subheading: 'Australian Securities Exchange',
              label: 'Share price',
              fallback: 'The share price is not available right now.',
              borderColor: 'grey',
              corners: 'soft',
              padding: 'md',
            },
            text({
              heading: 'OTCQB: ECTHF',
              headingSize: 'panel',
              headingColor: 'primary',
              tagline: 'OTCQB Venture Market, United States',
              taglineColor: 'grey',
              body: [para('US investors can trade ECT shares on the OTCQB.')],
              borderColor: 'grey',
              corners: 'soft',
              padding: 'md',
            }),
          ],
          {layout: layout('2', {gap: 'tight'})},
        ),
        section(
          'ASX announcements',
          [
            {
              _type: 'fsAnnouncements',
              heading: 'ASX announcements.',
              count: 10,
              link: btn('All announcements on the ASX', 'https://www.asx.com.au/markets/trade-our-cash-market/announcements.ect', 'link'),
            },
            {
              _type: 'fsSubscribe',
              fieldLabel: 'Email address',
              buttonLabel: 'Get announcements by email',
              successMessage: 'Thanks. Check your inbox for an email from ECT and click the link to confirm your subscription.',
              note: [
                para(
                  "We'll email you ECT's ASX announcements and news. Every email has an unsubscribe link. See our ",
                  ['privacy policy', '/privacy'],
                  '.',
                ),
              ],
            },
          ],
          {background: 'sand', anchorId: 'announcements'},
        ),
        split(
          'Latest presentation',
          intro(
            'Latest presentation.',
            'Commercialising US-Made MXenes for Defence & Advanced Materials. Investor presentation, October 2026.',
            {buttons: [btn('Download PDF', `${WEBLINK}61348247`, 'primary')]},
          ),
          stack([
            text({heading: 'Next steps', headingSize: 'base', headingSpacing: 'none'}),
            {
              _type: 'fsTimeline',
              colour: 'primary',
              items: keyed(
                [
                  ['December 2026', 'Campaign update: conversion and consistency', 'From the MXene campaign in the upgraded reactor in Texas.'],
                  ['Early December 2026', 'Independent testing begins', 'Independent coating evaluation for EM and IR performance.'],
                  ['February 2027', 'First EMI shielding and infrared results', 'Performance results for the defence applications.'],
                  ['Targeted Q1 2027', 'PFAS field demonstration', 'The 22 kW pilot system on contaminated material.'],
                  ['Q2 2027', 'First customer evaluations', 'Customers evaluate ECT material against their own requirements.'],
                ].map(([when, title, txt]) => ({_type: 'fsMilestone', status: 'next', when, title, text: txt})),
              ),
            },
            note("Timings from ECT's ASX announcements. Targets are indicative and subject to results."),
          ]),
        ),
        split(
          'Reports and governance',
          intro('Reports and governance.'),
          stack(
            [
              {
                _type: 'fsDocuments',
                heading: 'Reports',
                items: keyed(
                  [
                    ['Annual reports', '/investors/reports#annual'],
                    ['Half-year reports', '/investors/reports#halfYear'],
                    ['Quarterly reports', '/investors/reports#quarterly'],
                    ['Presentations', '/investors/reports#presentation'],
                    ['ESG and climate reports', '/investors/reports#esg'],
                  ].map(([title, href]) => ({_type: 'fsDocument', title, href})),
                ),
              },
              {_type: 'fsDocuments', heading: 'Corporate governance', items: keyed(governance)},
              note(['How ECT approaches environmental, social and governance matters is set out on the ', ['ESG page', '/esg'], '.']),
              {
                _type: 'fsDocuments',
                heading: 'Meetings',
                items: keyed(
                  [
                    ['2026 Annual General Meeting: Notice of Meeting', `${WEBLINK}61352723`],
                    ['2026 Annual General Meeting: results', `${WEBLINK}61358014`],
                    ['Past meetings and results', '/investors/reports#meeting'],
                  ].map(([title, href]) => ({_type: 'fsDocument', title, href})),
                ),
              },
            ],
            'roomy',
          ),
          {background: 'sand', anchorId: 'governance'},
        ),
        split(
          'Shareholder services',
          intro('Shareholder services.'),
          stack(
            [
              text({
                heading: 'Your holding',
                headingSize: 'base',
                body: [para("ECT's share registry is Xcend. Update your details, payment instructions and communication preferences online.")],
                buttons: [btn('View all your holdings at Xcend', XCEND, 'primary')],
                buttonNoteSpacing: 'normal',
                buttonNote: [
                  para(
                    'Xcend Pty Ltd\nPO Box R1905, Royal Exchange NSW 1225\nPhone: +61 2 8591 8509\nEmail: ',
                    ['support@xcend.co', 'mailto:support@xcend.co'],
                  ),
                ],
              }),
              text({
                heading: 'Right to receive documents',
                headingSize: 'base',
                body: [
                  para(
                    'Shareholders can choose to receive documents such as notices of meeting and annual reports electronically or in hard copy, or choose not to receive the annual report. Set your preference through Xcend.',
                  ),
                ],
              }),
              text({
                heading: 'Investor enquiries',
                headingSize: 'base',
                body: [para(['info@ectltd.com.au', 'mailto:info@ectltd.com.au'])],
              }),
            ],
            'roomy',
          ),
        ),
      ],
    },

    // ----------------------------------------------------------------- Contact
    contact: {
      seo: {
        title: 'Contact',
        description: 'Contact Environmental Clean Technologies about MXene samples and data, PFAS projects, or your shareholding.',
      },
      sections: [
        pageHead({
          crumb: 'Contact',
          title: 'Contact ECT.',
          lede: 'Each button opens an email set out with the details we need, ready to fill in.',
        }),
        section('Ways to contact ECT', [
          srHeading('Ways to contact ECT'),
          row(
            '3',
            [
              route(
                'MXene samples and data',
                'For defence, electronics and materials teams evaluating MXene. Tell us the application, quantity and timeline.',
                [btn('Request samples and data', SAMPLES, 'primary')],
                {topRule: 'primary', buttonNote: [para('Opens an email to info@ectltd.com.au')]},
              ),
              route(
                'PFAS projects',
                'For site owners, consultants and operators with contaminated soil or spent filter media.',
                [btn('Talk to us about a PFAS site', PFAS_ENQUIRY, 'accentAlt')],
                {topRule: 'accentAlt', buttonNote: [para('Opens an email to info@ectltd.com.au')]},
              ),
              route(
                'Shareholders and investors',
                'For holdings, use the share registry. For anything else, email us.',
                [btn('Xcend share registry', XCEND, 'outlinePrimary')],
                {buttonNote: [para(['info@ectltd.com.au', 'mailto:info@ectltd.com.au'])]},
              ),
            ],
            {layout: {gap: 'tight'}},
          ),
          {...note('Defence enquiries may be subject to US export controls. Supply for military end use is made under ECT\'s sublicence arrangements.'), closeAboveSpace: 'more'},
        ]),
        section(
          'Addresses',
          [
            row(
              '2',
              [
                text({heading: 'Registered office', headingSize: 'small', body: [para('C/- JM Corporate Services\nLevel 21, 459 Collins Street\nMelbourne VIC 3000\nAustralia')], textSize: 'smallPlus', textColor: 'muted', topRule: 'primary'}),
                text({heading: 'Postal address', headingSize: 'small', body: [para('Same as the registered office')], textSize: 'smallPlus', textColor: 'muted', topRule: 'primary'}),
                // Third cell: wraps onto a second line, under the registered office.
                text({heading: 'Principal place of business', headingSize: 'small', body: [para('25 Rowsley Station Road\nBacchus Marsh VIC 3340\nAustralia')], textSize: 'smallPlus', textColor: 'muted', topRule: 'primary'}),
              ],
              {layout: {gap: 'divided', phoneTwoUp: true}},
            ),
          ],
          {background: 'sand'},
        ),
      ],
    },

    // --------------------------------------------------------------------- ESG
    esg: {
      seo: {
        title: 'ESG',
        description: 'How Environmental Clean Technologies approaches environmental, social and governance matters as a listed company.',
      },
      sections: [
        pageHead({
          crumb: 'ESG',
          title: 'Environment, social and governance.',
          lede: "ECT's work is environmental by design: destroying PFAS rather than moving it, and making MXenes without hydrofluoric acid. This page sets out how ECT approaches environmental, social and governance matters as a listed company.",
        }),
        split(
          'Environment',
          intro('Environment.'),
          figures(
            [
              ['PFAS', 'Flash Joule heating breaks down PFAS in contaminated soil and spent filter media, rather than moving it to landfill or storage.', {link: btn('PFAS destruction', '/pfas', 'link')}],
              ['MXenes', "ECT's production route avoids hydrofluoric acid and the long acid etch used to make MXenes conventionally.", {link: btn('MXenes', '/mxenes', 'link')}],
              ['Operations', "ECT does not run its own production plant. MXene production campaigns run in Metallium's upgraded reactor in Texas."],
            ],
            {valueSize: 'word'},
          ),
        ),
        split(
          'Social',
          intro('Social.'),
          figures(
            [
              ['Communities', "ECT's PFAS work is aimed at sites where firefighting foam has been used, such as airports and defence bases, where contamination affects soil and water used by surrounding communities."],
              ['Research', "ECT's technologies are licensed from Rice University, and ECT works with university and independent laboratories to test and validate them."],
            ],
            {valueSize: 'word'},
          ),
          {background: 'sand'},
        ),
        split(
          'Governance',
          intro('Governance.'),
          figures(
            [
              ['Board', 'An Executive Chair and three non-executive directors, supported by an advisory board.', {link: btn('Board and advisory board', '/about', 'link')}],
              ['Policies', "ECT's Corporate Governance Statement, board and committee charters, and policies including continuous disclosure, securities trading, code of conduct and whistleblower protection.", {link: btn('Corporate governance', '/investors#governance', 'link')}],
              ['Reporting', 'ECT reports to shareholders through its ASX announcements, quarterly activities reports and annual report. Earlier ESG and climate reports from FY22 remain available in the reports archive.', {link: btn('Reports archive', '/investors/reports#esg', 'link')}],
            ],
            {valueSize: 'word'},
          ),
        ),
      ],
    },

    // ------------------------------------------------------------------ Legacy
    legacy: {
      seo: {
        title: 'Legacy technologies',
        description: 'Technologies ECT developed before flash Joule heating, for upgrading low-rank coal and processing waste.',
      },
      sections: [
        pageHead({
          crumb: 'Legacy technologies',
          title: 'Earlier technologies.',
          lede: 'Before flash Joule heating, ECT developed technologies for upgrading low-rank coal and processing waste. They remain with ECT and are not a current development focus.',
        }),
        section('Technologies', [
          figures(
            [
              ['COLDry', 'Low-temperature drying and densifying of low-rank coal'],
              ['HydroMOR', 'Primary iron production using low-rank coal'],
              ['COHgen', 'Hydrogen production from low-rank coal'],
              ['CDP-WTE', 'Catalytic depolymerisation for waste to energy'],
              ['Zero Quest', 'Fertiliser project'],
            ],
            {valueSize: 'wordLarge'},
          ),
          {...note(["ECT's current focus is the ", ['flash Joule heating platform', '/platform'], '.']), closeAboveSpace: 'more'},
        ]),
      ],
    },

    // ---------------------------------------------------------------- Reports
    'investors/reports': {
      seo: {
        title: 'Reports and documents',
        description:
          "Environmental Clean Technologies' annual, half-year and quarterly reports, presentations, meeting papers and ESG reports, back to 2006.",
      },
      sections: [
        pageHead({
          crumb: 'Investors',
          title: 'Reports and documents.',
          lede: "ECT's annual, half-year and quarterly reports, presentations, meeting papers and ESG reports. Every ASX announcement is on the Investors page.",
          buttons: [btn('All ASX announcements', '/investors#announcements', 'outlinePrimary')],
        }),
        section('Archive', [{_type: 'fsDocumentArchive', categories: ['annual', 'halfYear', 'quarterly', 'presentation', 'meeting', 'esg'], openYears: 2}]),
      ],
    },

    // ----------------------------------------------------------------- Privacy
    privacy: {
      seo: {
        title: 'Privacy policy',
        description: 'How Environmental Clean Technologies Limited collects, uses, holds and discloses personal information.',
      },
      sections: [
        pageHead({
          crumb: 'Privacy policy',
          title: 'Privacy policy.',
          lede: 'How Environmental Clean Technologies Limited (ACN 009 120 405) collects, uses, holds and discloses personal information.',
          smallPrint: 'Last updated: November 2026',
        }),
        section('Policy', [
          text({
            measure: 'prose',
            body: [
              h2('Our commitment'),
              para('Environmental Clean Technologies Limited and its subsidiaries (ECT, we, us) respect your privacy. We handle personal information in line with the Privacy Act 1988 (Cth) and the Australian Privacy Principles. This policy explains what personal information we collect, why we collect it, how we hold and protect it, who we share it with, and how you can access or correct it or make a complaint.'),
              h2('The information we collect'),
              para('We only collect personal information that is reasonably necessary for our business. Depending on how you deal with us, this may include:'),
              ...bullets([
                'your name, job title, organisation, email address, phone number and postal address;',
                'the content of enquiries you send us, including the application, quantities and timing of a sample or data request;',
                'details you provide when you subscribe to ASX announcement alerts;',
                'information about your shareholding, which is held on our share register;',
                'information about suppliers, contractors, advisers and job applicants, and the people who work for them; and',
                'technical information about how you use our website, such as your browser type, the pages you visit and the time of your visit.',
              ]),
              para('We do not seek to collect sensitive information, such as health information or information about racial or ethnic origin. If we need it for a particular purpose, we will only collect it with your consent or where the law allows.'),
              h2('How we collect it'),
              para('We usually collect personal information directly from you, for example when you email us, request samples or data, subscribe to announcements, attend a meeting or deal with us as a supplier. We may also collect it from third parties, including our share registry, service providers, publicly available sources, and the organisation you work for. You can deal with us anonymously or under a pseudonym where that is practical, but we may not be able to respond to an enquiry or supply material without your contact details.'),
              h2('Why we collect it'),
              para('We collect, hold and use personal information to:'),
              ...bullets([
                'respond to enquiries and supply samples, data and information about our technologies;',
                'manage our relationships with customers, partners, suppliers and advisers;',
                'maintain our share register, communicate with shareholders and hold shareholder meetings;',
                'send ASX announcements and company news to people who have asked to receive them;',
                'meet our obligations under the Corporations Act 2001 (Cth), the ASX Listing Rules and other laws, including export control and sanctions laws that apply to our products; and',
                'operate, secure and improve our website.',
              ]),
              para('We will not use your personal information for another purpose unless you would reasonably expect it, you have consented, or the law requires or allows it.'),
              h2('Shareholder information'),
              para("Our share register is maintained by our share registry, Xcend. The Corporations Act 2001 (Cth) requires us to keep a register of members that includes shareholders' names, addresses and holdings, and allows the register to be inspected or copied in the circumstances that Act sets out. Information on the register is used to administer shareholdings, pay any dividends, send meeting documents and other communications, and meet our legal obligations. You can update your details and communication preferences through Xcend."),
              h2('Who we share it with'),
              para('We may disclose personal information to:'),
              ...bullets([
                'our related companies;',
                'our share registry, website and email providers, IT and cloud service providers and other contractors who help us run our business;',
                'our professional advisers, including lawyers, auditors and accountants;',
                'research, testing and production partners, where needed to respond to a sample or data request you have made; and',
                'regulators and government bodies, including ASX and ASIC, and others where the law requires or allows it.',
              ]),
              para('We require our service providers to handle personal information securely and only for the purpose we provide it. We do not sell personal information.'),
              h2('Overseas disclosure'),
              para('ECT operates in Australia and the United States, and some of our subsidiaries, partners and service providers are located in, or store information in, the United States and other countries. Where we disclose personal information overseas, we take reasonable steps to make sure it is handled in line with the Australian Privacy Principles.'),
              h2('Email and direct communications'),
              para('If you subscribe to our announcements or news, we will send you those communications until you unsubscribe. Every email includes a way to unsubscribe, or you can contact us using the details below.'),
              h2('Cookies and analytics'),
              para('Our website may use cookies and analytics tools to understand how the site is used and to improve it. This information is generally collected in a form that does not identify you. You can set your browser to refuse cookies, although some parts of the site may not then work as intended. Our website may link to other sites, such as our share registry and social media pages, which have their own privacy policies.'),
              h2('How we hold and protect it'),
              para('We hold personal information electronically and in hard copy, and take reasonable steps to protect it from misuse, interference, loss and unauthorised access, change or disclosure. These include access controls, secure systems and requiring our service providers to do the same. When we no longer need personal information for any purpose allowed by law, we take reasonable steps to destroy it or remove anything that identifies you.'),
              h2('Data breaches'),
              para('If a data breach involving personal information we hold is likely to result in serious harm, we will notify the people affected and the Office of the Australian Information Commissioner, as the Notifiable Data Breaches scheme requires.'),
              h2('Access and correction'),
              para('You can ask for access to the personal information we hold about you, and ask us to correct it if it is inaccurate, out of date, incomplete, irrelevant or misleading. We will respond within a reasonable time, usually 30 days. If we refuse a request, we will tell you why in writing, unless that would be unreasonable. Shareholders can update their registered details directly through Xcend.'),
              h2('Complaints'),
              para('If you believe we have breached the Australian Privacy Principles, please contact our Privacy Officer using the details below. We will acknowledge your complaint, look into it and respond in writing, usually within 30 days. If you are not satisfied with our response, you can complain to the Office of the Australian Information Commissioner at ', ['www.oaic.gov.au', 'https://www.oaic.gov.au'], '.'),
              h2('Contact our Privacy Officer'),
              para('Privacy Officer, care of the Company Secretary\nEnvironmental Clean Technologies Limited\nC/- JM Corporate Services, Level 21, 459 Collins Street, Melbourne VIC 3000\nEmail: ', ['info@ectltd.com.au', 'mailto:info@ectltd.com.au']),
              h2('Changes to this policy'),
              para('We may update this policy from time to time, and will publish the current version on this website.'),
            ],
          }),
        ]),
      ],
    },
  }
}
