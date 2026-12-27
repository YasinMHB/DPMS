# Notifications and delivery

**Purpose:** Provide recipient-scoped inbox/read state, named external-channel preferences and durable private-outbox/SMTP/SMS-ready retry processing.

**Files:** notification-service.ts supplies the shared current-access predicate, cursor inbox, read state and preferences. notification-routes.ts exposes authenticated APIs. workflow-delivery.ts implements stable private files and prepared SMTP plus the channel interface; SMS is unconfigured. delivery-worker.ts queues per-channel records, leases attempts, rechecks eligibility and records bounded retries/recovery.

**Models/workflow:** Notification/Recipient retain generic events and first read time. CommunicationPreference controls EMAIL/SMS opt-in; in-app tracking remains enabled. DeliveryRecord has exactly one immutable recipient or ContactEnquiryReply target; DeliveryAttempt retains start/final outcome. Current membership/permission, account, verified destination and preference are checked before generic delivery. Opt-in is not retrospective; opt-out suppresses queued notices.

**Privacy/portals:** Citizen/organization notification screens get only their own currently authorized items. Staff require MFA. Generic external notices contain a sign-in prompt, never copied private bodies. Contact replies are explicitly staff-authored external text. Main .local/workflow-mail is private/ignored; authentication's outbox stays separate.

**Use:** GET /api/notifications, POST /api/notifications/:id/read {}, GET/PATCH /api/notification-preferences. bun run notifications:process is read-only by default. Explicit processing: bun scripts/process-notifications.ts --run --limit=20. No sender daemon starts implicitly. [Full guide](../../../docs/finance-notifications-public.md).

**Checks:** The isolated Stage 8 suite tests retries, five-attempt budget, lease expiry/recovery, immutable results, generic content, preferences, read ownership and membership revocation. See [validation](../../../docs/stage-8-validation.md).

**Modification/limits:** Preserve stable delivery IDs, uniqueness, leases and completed-attempt history. SMTP is at least once around crashes; stable Message-ID does not guarantee recipient deduplication. SENT in outbox mode means a private file, not real mail. Production outbox is rejected. A real SMS carrier/verified phone and production scheduler/transport configuration remain pending.

