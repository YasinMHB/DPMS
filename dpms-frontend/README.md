# DPMS Frontend

The Introduction, Citizens, Organizations and DPA Admin portals have frontend demo screens.

See [Citizens Portal](docs/citizens-portal.md), [Organizations Portal](docs/organizations-portal.md) and [DPA Admin Portal](docs/admin-portal.md) for routes, demo credentials, workflows and limitations. The [screen inventory](docs/screen-inventory.md) maps the supplied designs to their routes.

## Portal readmes

- [Introduction](docs/portals/introduction/README.md)
- [Citizens](docs/portals/citizens/README.md)
- [Organizations](docs/portals/organizations/README.md)
- [DPA Admin](docs/portals/admin/README.md)

The public website links to each login. In the same browser tab, organization submissions can be reviewed by staff and citizen complaints can be viewed and answered by the associated organization. These connections use in-memory demo data. A full reload or a separate tab does not share changes.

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

## Portal sign-in and recovery

The Citizen, Organization, and DPA Admin portals each use their original supplied login design at `/citizens/login`, `/organizations/login`, and `/admin/login`. Admin accounts continue to two-factor verification after sign-in. Legacy `/login?portal=...` links redirect to the corresponding portal.

Forgot Password opens `/forgot-password`. After entering the registered email, verify the code before setting a new password. The demo code is `123456` and no email is sent. The reset form requires matching passwords of at least 12 characters with uppercase, lowercase, a number and a symbol. Recovery state and password changes are simulated in the browser and are not production authentication.

Admin navigation is shared across workspace pages and displays links permitted for the current role. Restricted destinations redirect to the dashboard in both the admin and organization workspaces.

## Demo data and limits

Certificate records shown by the source designs are in `src/data/mockDatabase.js`; the typed service functions are in `src/services/public-site.service.ts`. Their names, IDs, dates and references match the source HTML and are fictional demo data. The certificate form only simulates a registry lookup. Contact submission only displays the provided confirmation state and does not send or store a message.

The source designs use Google Fonts and Material Symbols. Portal typography and Material Symbols are hosted locally. DPA Admin interaction limitations are recorded in the [admin audit](docs/admin-interaction-audit.md).

## Future backend direction

The requested future baseline is Express.js, Bun, PostgreSQL, Prisma and Better Auth. This phase is frontend-only and uses a small mock data service that can later be replaced by API calls. No backend, production authentication or PostgreSQL database is initialized here.
