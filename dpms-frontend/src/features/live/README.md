> Retired replacement UI: no default app route renders this feature. The original screens now use ../connected. Historical checks below do not validate the restored screens.

# Live portal features

`portal.tsx` dispatches live sessions/MFA, exact organization scope and permission-aware navigation. `routes.ts` maps old bookmarks. `public.tsx` owns news, directory, policies, enquiries and certificate verification. `auth.tsx` owns signup/signin, verification/recovery and authenticator/password controls.

`workflow.tsx` provides registration/complaint drafts, submitted information, requests/replies, staff reviews, compliance answers, breaches and corrective actions. `forms.ts` defines the actual domain fields. `files.tsx` handles genuine evidence uploads/downloads and scan status. `organization.tsx` owns setup/profile/team/contacts/publications. `staff.tsx` owns questionnaire definitions, users/roles, amendments and enquiries. `support.tsx` owns dashboards/notifications/certificates/invoices/reports/audit. `records.tsx` supplies real paginated collections; `ui.tsx` supplies accessible forms/errors and serialization; `live.module.css` supplies responsive DPA styles with local fonts.

These files use [API services](../../services/api/README.md), not mocks. See the backend [integration contract](../../../../dpms-backend/docs/frontend-integration.md) for model relationships and read bridges. Backend authority decides permissions, assignments, transitions and record scope.

Review backend Zod schemas before changing forms. Preserve decimals as strings, false booleans, revision checks and clearing optional draft fields. Add a validator/renderer for any new question type. `forms.test.ts` and the API unit tests cover serialization/transport. The browser driver in `scripts/stage9-browser.mjs` runs only through the isolated backend harness. See [commands and limitations](../../../docs/live-integration.md).

