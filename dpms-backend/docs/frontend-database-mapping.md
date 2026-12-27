# Frontend/database mapping

Source: `dpms-frontend/src/data/mockDatabase.js` and `.d.ts`, plus current portal services. The frontend is unchanged and still uses its mock services. No backend call is wired yet. Mapping is a contract for the next integration phase, not an automatic importer.

| Frontend entity | Mock field | Prisma model / database field | Notes |
|---|---|---|---|
| adminSourceData | display arrays / report definitions | Derived projections; no direct table | Resolve individual rows to organizations, reviews, cases, invoices or audit events. Do not import display arrays as records. |
| adminSourceTables | display arrays / report definitions | Derived projections; no direct table | Resolve individual rows to organizations, reviews, cases, invoices or audit events. Do not import display arrays as records. |
| staffAccounts | id | User.id | Maintain an explicit import ID map if migrating demo records. |
| staffAccounts | name | User.name |  |
| staffAccounts | email | User.email |  |
| staffAccounts | password | Account.password; hash via Better Auth | Mock readable password is replaced; never returned from an API. |
| staffAccounts | role | UserRole.roleId → Role.name |  |
| staffAccounts | status | User.status |  |
| staffAccounts | twoFactorEnabled | User.twoFactorEnabled; requires actual plugin enrollment |  |
| staffAccounts | department | User.department |  |
| adminReports | display arrays / report definitions | Derived projections; no direct table | Resolve individual rows to organizations, reviews, cases, invoices or audit events. Do not import display arrays as records. |
| settings | demoVerificationCode | No production equivalent; not migrated |  |
| settings | demoPasswordResetCode | No production equivalent; not migrated |  |
| settings | codeLength | Future auth delivery/plugin configuration |  |
| settings | codeExpiryMinutes | Future auth delivery/plugin configuration |  |
| organizationAccounts | id | User.id | Maintain an explicit import ID map if migrating demo records. |
| organizationAccounts | name | User.name |  |
| organizationAccounts | email | User.email |  |
| organizationAccounts | password | Account.password; hash via Better Auth | Mock readable password is replaced; never returned from an API. |
| organizationAccounts | organizationId | OrganizationMembership.organizationId |  |
| organizationAccounts | role | OrganizationMembership.roleId → Role.name |  |
| organizationAccounts | verified | User.emailVerified |  |
| organizationAccounts | status | User.status |  |
| organizationPortal | registrationNumber | Organization.registrationNumber |  |
| organizationPortal | tradingName | Organization.tradingName |  |
| organizationPortal | licenseNumber | Organization.licenseNumber |  |
| organizationPortal | applicationId | RegistrationApplication.reference; application also has UUID |  |
| organizationPortal | applicationStatus | RegistrationApplication.status |  |
| organizationPortal | invoiceId | Invoice.reference |  |
| organizationPortal | invoiceAmount | Invoice.total; decimal string at API boundary |  |
| organizationPortal | requestId | DpaRequest.reference |  |
| organizationPortal | breachId | DataBreachReport.reference |  |
| organizationPortal | complaintId | Complaint.reference |  |
| organizationPortal | questionnaireVersion | QuestionnaireVersion.version; numeric with display prefix |  |
| users | id | User.id; old demo ID translated to auth text ID | Maintain an explicit import ID map if migrating demo records. |
| users | name | User.name |  |
| users | email | User.email |  |
| users | password | Account.password; hash via Better Auth | Mock readable password is replaced; never returned from an API. |
| users | phone | User.phoneNumber |  |
| users | role | UserRole → Role.name |  |
| users | status | User.status; enum translation |  |
| users | emailVerified | User.emailVerified |  |
| users | phoneVerified | User.phoneNumberVerified |  |
| organizations | id | Organization.id; UUID mapping required | Maintain an explicit import ID map if migrating demo records. |
| organizations | slug | Organization.slug |  |
| organizations | name | Organization.name |  |
| organizations | type | Organization.type |  |
| organizations | sector | Organization.sector |  |
| organizations | registrationNumber | Organization.registrationNumber |  |
| organizations | status | Organization.status; Registered → REGISTERED |  |
| organizations | hasPublishedPrivacyPolicy | Derived from published PrivacyPolicy rows |  |
| organizations | location | Organization.publicLocation; structured address fields stored separately |  |
| privacyPolicies | id | PrivacyPolicy.id | Maintain an explicit import ID map if migrating demo records. |
| privacyPolicies | organizationId | PrivacyPolicy.organizationId |  |
| privacyPolicies | title | PrivacyPolicy.title |  |
| privacyPolicies | publishedAt | PrivacyPolicy.publishedAt |  |
| privacyPolicies | version | PrivacyPolicy.version |  |
| privacyPolicies | status | PrivacyPolicy.status |  |
| complaints | id | Complaint.id; UUID replaces reference-shaped mock ID | Maintain an explicit import ID map if migrating demo records. |
| complaints | citizenId | Complaint.citizenId → User.id |  |
| complaints | organizationId | Complaint.organizationId; optional for not-found flow |  |
| complaints | category | Complaint.categoryId → ComplaintCategory.name |  |
| complaints | status | Complaint.status; explicit workflow enum mapping |  |
| complaints | submittedAt | Complaint.submittedAt |  |
| complaints | reference | Complaint.reference |  |
| complaints | details | Typed Complaint fields plus DocumentAttachment; positional steps must be named |  |
| complaints | response | ComplaintResponse.body; append a row, do not overwrite |  |
| notifications | id | Notification.id | Maintain an explicit import ID map if migrating demo records. |
| notifications | userId | NotificationRecipient.userId |  |
| notifications | title | Notification.title |  |
| notifications | complaintId | Notification.entityType/entityId; descriptive pointer only |  |
| notifications | read | NotificationRecipient.readAt; null means unread |  |
| certificates | id | Certificate.id; stable UUID for direct selected-record navigation | Maintain an explicit import ID map if migrating demo records. |
| certificates | certificateNumber | Certificate.certificateNumber; indexed public lookup |  |
| certificates | organizationName | Certificate.organizationId → Organization.name; resolve by ID, not name |  |
| certificates | issuedAt | Certificate.issuedAt |  |
| certificates | expiresAt | Certificate.expiresAt; exclusive expiry instant |  |
| certificates | status | Certificate.status; expired computed from date |  |
| certificates | verificationReference | Certificate.verificationReference |  |
| newsArticles | id | NewsArticle.id | Maintain an explicit import ID map if migrating demo records. |
| newsArticles | slug | NewsArticle.slug |  |
| newsArticles | title | NewsArticle.title |  |
| newsArticles | category | NewsArticle.category |  |
| newsArticles | date | NewsArticle.publishedAt |  |
| newsArticles | excerpt | NewsArticle.excerpt |  |
| newsArticles | body | NewsArticle.body |  |
| faqs | question | Static frontend content | No managed-content editing requirement yet. |
| faqs | answer | Static frontend content | No managed-content editing requirement yet. |
| services | id | Static frontend content | No managed-content editing requirement yet. |
| services | title | Static frontend content | No managed-content editing requirement yet. |
| services | description | Static frontend content | No managed-content editing requirement yet. |
| services | audience | Static frontend content | No managed-content editing requirement yet. |
| services | icon | Static frontend content | No managed-content editing requirement yet. |

## Optional fields from TypeScript/service writes

| Frontend entity | Mock field | Prisma destination | Notes |
|---|---|---|---|
| users | location | User.location | Profile service edits this even when absent in initial mock. |
| users | preferences.method | CommunicationPreference.channel | Email/Phone/SMS → enum values. |
| users | preferences.updates[] | CommunicationPreference.type/enabled | Map positional toggles to named event types. |
| complaints | details.steps | Named Complaint fields | Replace positional DOM fields with Zod request schemas. |
| complaints | details.evidenceNames | Document + DocumentAttachment | Actual uploads are required; filenames alone are not stored evidence. |
| complaints | response | ComplaintResponse.body | Author, timestamp and optional DPA request link added. |
| staffAccounts | department | User.department | Optional staff profile field. |

## Workflow data missing from mock arrays

The service's account-local `records` map contains wizard drafts, invitation rows, amendments and questionnaire edits. These map to RegistrationApplication + versions, OrganizationInvitation, OrganizationAmendment and ComplianceSubmission/QuestionResponse. The integrated workflow Map maps to RegistrationApplication and status history. Original source tables provide review, investigation, corrective-action, DPA request, breach and finance screens; these are modeled relationally rather than copying formatted table cells.

## Translation rules

- Application `Under Review`, `Approved`, `Returned` become UNDER_REVIEW, APPROVED, RETURNED; `APP-...` remains a human reference rather than a primary key.
- Complaint `Awaiting Information`, `Under Review`, `Outcome Communicated`, `Submitted` become AWAITING_INFORMATION, UNDER_REVIEW, OUTCOME_COMMUNICATED, SUBMITTED. Resolved decisions and closure remain distinct events.
- Certificate `active`/`suspended` map to stored enum values; `expired` maps to ACTIVE with an elapsed expiresAt. Suspended takes precedence over elapsed expiry, matching the mock.
- Frontend values like `Registered`/`Pending Approval` require explicit enum maps, not arbitrary string casting.
- `read` maps to a recipient-specific timestamp. Published privacy-policy existence and dashboard counts are derived queries.
- Never merge unrelated people by display name: the citizen and officer named Halima have separate emails/identities in the mock.
- The expired and suspended mock certificate organization names are missing from the mock organization array. A real import needs explicit organizations and approved application history; do not invent foreign keys by matching the first organization. The independent seed uses internally consistent fictional records.
- Dates become ISO timestamps/date-only fields; money and BigInt file sizes must be serialized as strings through JSON DTOs.
- Existing local sessions, demo code 123456 and plaintext mock credentials have no production migration path. Seed accounts use distinct example-domain emails and Better Auth hashes.
- Selected certificate links use the certificate UUID or encoded public number directly; keep number search for the public search form.

## Implemented Stage 4 contracts

Organization setup/memberships/invitations/contacts and registration drafts/reviews/requests/amendments now have real APIs, documented in [organizations-registration.md](organizations-registration.md). The frontend still uses its existing mocks until Stage 9. Map mock `Administrator` to backend `Organization Administrator`. Wizard draft data now maps to `RegistrationApplication.draft`; submissions create typed immutable versions. Carry the returned revision as expectedRevision rather than using a mock counter. Replace filename-only evidence with real uploaded IDs; uploaded files must belong to the application. Registration approval does not issue certificates or invoices.

## Implemented Stage 5 contracts

See [certificate APIs](certificates.md). Private selection opens /api/certificates/:id or /api/certificates/by-number/:number directly; public number/VER lookup uses /api/public/certificates/:reference. Use frozen identity and effective status including SUPERSEDED. Renewal creates a new application with fresh evidence and fees. Carry revision on status decisions. Frontend remains on mocks until Stage 9. Official signing and provider reconciliation await setup/later stages.

## Implemented Stage 6 contracts

See [complaint APIs](complaints.md). Citizen wizard fields map to the strict draft/full intake schema; uploads replace evidence filenames with case-scoped documentIds. POST /api/complaints creates the UUID/reference and PATCH draft uses expectedRevision. Submission freezes the form; follow-ups append targeted request replies. Staff selections open /api/complaints/:id directly. Organization views contain only explicitly disclosed consent-gated summaries, targeted requests and organization responses; internal notes and citizen contact/evidence never populate those screens. Resolved outcomes require explicit communication before external display. Categories use IDs from /api/complaint-categories and retain frontend codes. Frontend remains on mocks until Stage 9.

## Implemented Stage 7 contracts

See [compliance/breach APIs](compliance-breaches.md). Questionnaire arrays map to published version/question IDs and stable option values; numbers and scores are decimal strings. Date in the admin builder is SHORT_TEXT with format DATE; explanatory text is LONG_TEXT. Draft saves replace the compliance answers array and use expectedRevision. Submitted answers are immutable; changes create a new previousId-linked attempt with fresh evidence. Corrective evidence attaches to revision-ordered events rather than overwriting old filenames. Breach drafts freeze on submit; staff internal findings/recommendations never populate organization views without an explicit organization-facing summary. Shared request/file URLs retain typed parent scope. Frontend remains on its existing service layer until Stage 9.

## Implemented Stage 8 contracts

See [finance/notifications/public APIs](finance-notifications-public.md). Invoice totals and receipts are server decimal strings; the frontend must honor /api/finance/capabilities and keep payments unavailable until a real provider/fees are confirmed. Never use mock paid/succeeded flags. Inbox rows use recipient IDs, current scope and readAt, with named EMAIL/SMS preferences. Private workflow outbox is selected; SMS is unavailable. News/policies are explicit immutable publications, directory rows require an active valid certificate, contacts retain assigned replies, and fixed audited exports/dashboard keys follow actual permissions. Report categories map to organizations/registrations, complaints, compliance, breaches, certificates, finance and workload. Stage 9 replaces mock services with these real contracts.

## Stage 9 live mapping

The source inventory remains the historical design baseline. Live renderers in frontend src/features/live now map the same domain records to the implemented APIs, using cookie sessions, exact organization grants and selected UUIDs. Typed transport is under src/services/api; mocks are explicit development-only mode. No model/schema changes are needed. See [the integration contract](frontend-integration.md) and [validation](stage-9-validation.md).
