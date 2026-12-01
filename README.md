# ECT website

New site for Environmental Clean Technologies Limited (ASX: ECT), replacing the
WordPress site at ectltd.com.au. Next.js + Sanity, scaffolded from the Peninsula
Energy build (`../pen`, commit 9788fb4) with the Freestyle page builder.

```
design/approved-build/   Approved static build from Erik Tyler (26 Nov 2026). The visual reference.
studio/                  Sanity Studio
web/                     Next.js site
proposal/                Jaz proposal for this build
```

## Run it

```
cp studio/.env.example studio/.env.local   # set SANITY_STUDIO_PROJECT_ID
cp web/.env.example web/.env.local         # set NEXT_PUBLIC_SANITY_PROJECT_ID
cd studio && npm run dev    # http://localhost:3333
cd web    && npm run dev    # http://localhost:3000
```

## Brand tokens

Taken from `design/approved-build/styles.css` and mapped onto the template's
role-based tokens. Keep these three files in sync:
`web/src/app/globals.css`, `studio/schemas/freestyle/tokens.js`,
`web/src/components/organisims/Sections/Freestyle/tokens.js`.

| Token | Hex | Design name |
|---|---|---|
| brand-primary | #295569 | Navy |
| brand-primary-dark | #0e2232 | Navy deep (footer, dark bands) |
| brand-primary-light | #d8eff8 | Sky |
| brand-accent | #2fa4da | Flash |
| brand-accent-alt | #17766a | Teal (PFAS) |
| brand-grey | #556a78 | Muted |
| brand-sand | #f6f8f9 | Paper |
| brand-stone | #d3dde3 | Rule |
| brand-text | #10283a | Ink |

Fonts: Archivo (variable, headings) and IBM Plex Sans (body), self-hosted from
the design export via `next/font/local`.

## Go-live checklist (from the approved build's README)

- [ ] WebLink feed: share price (Investors) and announcements (Home, Investors)
- [ ] Carry over reports, governance documents, AGM papers, FY22 ESG and TCFD reports
- [ ] Mailchimp: "Get announcements by email" and footer sign-up
- [ ] Email buttons to info@ectltd.com.au
- [ ] Contact: registered office C/- JM Corporate Services, Level 21, 459 Collins Street, Melbourne VIC 3000
- [ ] Redirects from current WordPress URLs (`web/next.config.mjs`)
- [ ] Drop the design's preview-only mailto/"#" handler when porting site.js
