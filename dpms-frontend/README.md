# DPMS Frontend

The Introduction and Citizens portals are implemented. The Organizations and DPA Admin portals remain deferred.

See [Citizens Portal](docs/citizens-portal.md) for routes, demo credentials, workflows and limitations. The [screen inventory](docs/screen-inventory.md) maps the supplied designs to their routes.

## Introduction Portal

Phase 1 converts the supplied Introduction Portal HTML screens into Next.js and React components. The original ZIP was only read from a temporary extraction; the ZIP and original files were not changed. Source HTML remains the visual baseline: layouts, Tailwind classes, typography, colors, spacing, icons, forms, navigation and footer markup are retained.

## Implemented source screens

| Original screen | Route / state |
|---|---|
| `01_home_1` / `01_home_2` | `/` (portal dropdown open/closed) |
| `02_about_dpa` | `/about` |
| `03_data_protection` | `/data-protection` |
| `04_services` | `/services` |
| `05_resources_faqs` | `/resources` |
| `06_news_updates` | `/news` |
| `07_news_article_detail` | `/news/preparing-your-organization-for-registration` |
| `08_contact` / `08b_contact_enquiry_submitted` | `/contact` and `?state=submitted` |
| `09_verify_certificate` / `09b` / `09c` / `09d` / `09e` | `/verify-certificate?state=active|expired|suspended|invalid|loading` |

The complete archive screen inventory is [docs/screen-inventory.md](docs/screen-inventory.md). Interaction mapping and known blockers are in [docs/interaction-audit.md](docs/interaction-audit.md).

## Run and check

Requires Node.js 20.9+ and npm 10+.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Check with `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.

## Demo data and limits

Certificate records shown by the source designs are in `src/data/mockDatabase.js`; the typed service functions are in `src/services/public-site.service.ts`. Their names, IDs, dates and references match the source HTML and are fictional demo data. The certificate form only simulates a registry lookup. Contact submission only displays the provided confirmation state and does not send or store a message.

The source designs use Google Fonts and Material Symbols. Citizens typography and Material Symbols are hosted locally. The Organizations and DPA Admin portals are inventoried and remain unimplemented. Introduction portal access links currently lead to public service information.

## Future backend direction

The requested future baseline is Express.js, Bun, PostgreSQL, Prisma and Better Auth. This phase is frontend-only and uses a small mock data service that can later be replaced by API calls. No backend, production authentication or PostgreSQL database is initialized here.
