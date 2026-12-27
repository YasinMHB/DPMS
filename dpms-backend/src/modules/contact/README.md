# Contact enquiries

**Purpose:** Accept public/authenticated support questions and retain assigned staff responses with separate delivery tracking.

**Files:** contact-service.ts validates intake, fixes authenticated identity to the session, scopes lists/details, assigns qualified staff, appends replies and closes cases. contact-routes.ts mounts protected owner/staff APIs; the public route lives in content-routes.ts behind origin/rate checks.

**Workflow/models:** ContactEnquiry stores immutable input, reference, revision and NEW/ASSIGNED/RESPONDED/CLOSED state. ContactEnquiryReply retains each staff-authored external response and author/time. A reply queues DeliveryRecord/Attempt and creates an owner-scoped notification where a submitter account exists. RESPONDED means recorded, not delivered.

**Privacy/portals:** Guests receive reference/status only; no public tracking or claiming records by matching email. Authenticated users see only their own questions. contact.manage/MFA staff read queues/details; only the assigned qualified member responds/closes. Replies may be shown in citizen support screens; sensitive internal staff notes must not be authored in the external reply field.

**Example/use:** POST /api/public/contact-enquiries {name,email,subject,message,phone?}, with trusted Origin and empty optional website honeypot. Authenticated POST /api/contact-enquiries omits name/email. Staff assignment/reply/closure use expectedRevision. [API guide](../../../docs/finance-notifications-public.md).

**Checks/modification:** The isolated Stage 8 suite tests origin/rate limits, identity injection, ownership, assigned staff, immutable replies/closure and actual private outbox writing. No real enquiry/message was created/sent. [Validation](../../../docs/stage-8-validation.md). Preserve ownership/audit/input history; production anti-abuse and external transport setup require reviewed deployment configuration.

