# Shared regulatory workflows

**Purpose:** Share permission-scoped access, targeted requests and private evidence across compliance submissions, breaches and corrective actions.

**Files:** regulatory-schema.ts defines strict revision, bounded document IDs, request/reply inputs and the three fixed context kinds. regulatory-service.ts resolves contexts, rechecks membership/independent assigned staff, verifies private bytes/scans, uploads/lists/downloads/rescans files and writes immutable requests/replies/cancellation. regulatory-routes.ts mounts those shared authenticated contracts.

**Workflow/models:** An organization member uploads a context/purpose-bound file; draft submission, typed answer, request reply or corrective event attaches it. Staff can read attached evidence after submission and rescan during open assigned review. DpaRequest targets exactly the subject organization and submission or breach; a reply requires both workflow and requests.respond permission. One response per SENT request preserves each exchange. All case writes increment revision in a serializable transaction with audit; breach waiting status reflects all pending requests.

**Privacy:** Staff cannot browse drafts or another participant's loose pending files. Membership conflicts block staff projections/assignment, including suspended membership. File metadata omits private keys/hashes. Breach internal findings never enter this service's request/notification payloads. Context/purpose/author must match at both service and SQL attachment checks.

**Portals/example:** Reused by organization compliance/corrective/breach forms and DPA review screens. POST /api/regulatory/compliance/:id/documents uses raw bytes and x-file-name/type/document-purpose headers; POST /api/staff/regulatory/breaches/:id/information-requests sends a typed request. See [API guide](../../../docs/compliance-breaches.md) for exact paths and allowed purposes.

**Checks:** The opt-in bun run test:regulatory:integration uses owned temporary PostgreSQL/storage, while bun scripts/verify-regulatory-setup.ts reads main setup. Existing registration/complaint APIs remain separately scoped; generic old document URLs cannot access new contexts.

**Modification/future:** Add context kinds deliberately with typed parent FKs, permissions, namespace validation, scan policy and boundary tests. Never accept a supplied organization ID as authority for an unrelated parent. Bounded local evidence reads occur within transactions; remote/high-latency storage requires a different preflight/integrity strategy. Real ClamAV/storage and notification delivery remain environment/later-stage work.

