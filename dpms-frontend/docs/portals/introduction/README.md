# Introduction Portal

## What was done

- Converted the supplied public website screens into React and Next.js, retaining their visual styles.
- Connected Portal Access to the citizen, organization and staff login screens.
- Connected certificate lookup to the shared demo certificate records, including certificate numbers and verification references.
- Added public information, services, resources, news and contact routes.

## Limitations

Contact submission shows a confirmation and does not deliver messages. News and certificates use fictional sample records. Public certificate results use the supplied sample designs.

## Recommendations

Connect contact to a protected delivery service, publish content through a CMS, and verify certificates against a server-side registry. Add accessibility and responsive testing across all pages.

## Start

Run `npm run dev` from `dpms-frontend` and open `/`. See [the screen mapping](../../introduction-portal.md).
