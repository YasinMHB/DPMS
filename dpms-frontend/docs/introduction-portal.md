# Introduction Portal

## Implemented

The public-facing phase 1 portal has nine routes: Home, About DPA, Data Protection, Services, Resources & FAQs, News & Updates, News Article Detail, Contact and Verify Certificate. Original folder-to-route and state mapping is tracked in [screen-inventory.md](screen-inventory.md). Visual and interaction coverage is tracked in [interaction-audit.md](interaction-audit.md).

The global header and footer are shared across pages. The header provides desktop and mobile navigation plus an accessible portal-access dropdown. FAQs use disclosure interactions, news can be filtered and opens article routes, the contact form validates locally, and certificate references display matching demo states.

## Run locally

Prerequisites: Node.js 20.9+ and npm 10+.

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`. The production preview uses `npm run build` followed by `npm start`.

## Demo test flow

1. Open the Home page and expand Portal Access.
2. Follow Explore Services to inspect the service paths for organizations, citizens and staff.
3. Open Resources & FAQs and expand an answer; open News and filter by category.
4. Open Contact, submit an empty form to see validation, then enter fictional values to see the local confirmation state.
5. Open Verify Certificate and choose Active, Expired, Suspended or Invalid, or enter one of the four references in the root README.

## Data and limitations

Edit `src/data/mockDatabase.js` for fictional site content. UI components read content through the typed service at `src/services/public-site.service.ts`. Nothing is persisted or transmitted. Certificate results are local examples only, and the contact confirmation does not send a message.

The other three portal interfaces are not implemented in this phase. Official DPA contact details, leadership, legal wording, statistics and external links remain placeholders until approved information is supplied. Production authentication, authorization, database access and secure data handling are not part of this frontend-only phase.

## Verification performed

- `npm run typecheck`
- `npm run lint`
- `npm test` — 5 service tests
- `npm run build` — Next.js production build
- Browser smoke checks across all nine routes, the contact validation/confirmation flow, certificate result controls, portal dropdown and responsive viewport widths.
