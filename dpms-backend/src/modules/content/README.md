# Public content and directory

**Purpose:** Publish immutable news/privacy-policy versions and expose a minimal verified organization directory.

**Files:** content-service.ts validates and scopes drafts/publication/archive, safe public projections and active-certificate directory queries. content-routes.ts mounts authenticated management/public APIs, direct-IP limits and trusted-origin public contact submission. Shared public-limiter.ts is bounded and ignores spoofed proxy headers.

**Workflow/models:** NewsArticle uses staff news.manage/MFA; PrivacyPolicy uses organization organizations.manage and registered status. Draft edits need current revision. Publication freezes body/identity/publication time; archive removes public availability while retaining history. New versions use new records. Directory derives registered/unarchived Organization plus current ACTIVE/unexpired Certificate.

**Views/screens:** Public news/library/directory screens receive only published text and approved public organization/certificate fields, excluding contacts/members/storage/internal decisions. Organization policy management stays scoped. Treat bodies as plain text, not trusted HTML. Policies remain readable for registered organizations independently of directory certificate eligibility.

**Example/use:** POST /api/staff/news a draft, publish with expectedRevision, read /api/public/news/:slug. Organization policy routes and public directory/contracts are in [Stage 8 guide](../../../docs/finance-notifications-public.md).

**Checks/modification:** Update strict schemas, explicit DTOs, publication tests and new migrations together. Never edit published content in place or expose full organization rows. Public limits are process-local; production multi-worker/proxy deployments need reviewed shared limiting. No article/policy was published to the main database during implementation; [validation](../../../docs/stage-8-validation.md).

