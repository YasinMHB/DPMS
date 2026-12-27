# Private registration documents

**Purpose:** Accept real upload bytes, retain immutable evidence metadata, scan/label files and permit only authorized downloads.

**Files:** `document-routes.ts` mounts raw upload, metadata list, content download and rescan handlers. `document-service.ts` validates file signatures/names/size, application ownership, scan state and required submission documents; it selects safe DTO fields. `document-storage.ts` defines an object-storage interface with a private local implementation. `document-scanner.ts` defines scan results and a bounded ClamAV TCP INSTREAM client.

**Workflow:** Authenticate and check origin → check editable application membership → validate upload → scan or explicitly mark local development unscanned → write a random-key private object → create its metadata/audit transaction. A transaction failure removes only that newly created uncommitted file. Submission copies selected IDs to immutable version attachment rows. Download rechecks application access and scan status, verifies the digest and streams an attachment with no public/static URL.

**Models:** Document links uploader User and optional Organization/RegistrationApplication, with purpose, storage reference, byte size, digest and scan state. DocumentAttachment links exactly one business target and checks the same application for registration versions/request responses. Its submitted links cannot be rewritten/deleted. Only scanStatus can change on an existing Document row. AuditLog records upload/rescan identifiers without contents or storage keys.

**Frontend/example:** Registration step 5 expects registration certificate and operating-license files. Upload `evidence.pdf` as raw application/octet-stream with X-File-Name, X-File-Type and X-Document-Purpose. The response contains ID/name/type/size/purpose/scan state/time, not the storage key. Bytes stay under ignored `.local/uploads/registrations/<application>/<random>.bin`. See [the Stage 4 guide](../../../docs/organizations-registration.md) for PowerShell.

**Validation/limits:** PDF, PNG and JPEG only; extension, declared MIME and signature must agree. Filename must be safe; file size is 1 byte–5 MiB, maximum 100 retained uploads per application and 20 selected files per form. Type/signature checks do not sanitize a file. Downloads use attachment disposition/nosniff/no-store and reject quarantined or digest-mismatched bytes. Authorized staff can read submitted evidence, but unrelated drafts are private. Rescan is restricted to an editable organization submitter or the assigned independent reviewer during UNDER_REVIEW, rechecked after network scanning.

**Scanning:** Local development defaults to LOCAL_UNSCANNED and never pretends it ran antivirus. Explicit acknowledgement is required before development approval. Production rejects this mode and requires CLEAN from a configured clamd service. Infection is rejected; unavailable/error scanning fails closed. A real daemon/signature database was not installed or tested in this task; a controlled TCP fixture verifies framing/outcome handling. Configure CLAMAV_HOST/PORT and current signatures before production. Keep the clamd socket private.

**Modification:** Implement the same storage interface for future object storage, retaining server-generated keys and parent-record access checks. Keep byte bounds, cleanup semantics, scan-state policy and metadata serialization synchronized. Never serve `.local` statically or let a client supply a storage path/CLEAN flag. Later cleanup/retention needs an explicit policy; no delete endpoint removes regulatory evidence.

**Future integration:** The transport can support other business targets in later modules, but current upload routes are registration-scoped only. Production object storage, backup/restore and antivirus operations belong to deployment planning. Do not reuse local unscanned approval as a production workaround.


## Stage 6 update

Private LocalDocumentStorage accepts the fixed complaints/<case UUID>/<object UUID>.bin namespace in addition to registrations. Complaint routes/services own case/purpose/author authorization, metadata lists, attachment integrity and rescanning. Generic /documents/:id/content remains registration-scoped. See [complaint evidence contracts](../../../docs/complaints.md). No public object URL is added.


## Stage 7 update

LocalDocumentStorage now also accepts fixed compliance, breaches and corrective-actions UUID namespaces. [Shared regulatory services](../regulatory/README.md) own context/organization/purpose/author authorization, binary upload, metadata, private download and assigned rescanning. New document FKs and SQL attachment guards enforce parent scope; old registration/complaint URLs remain separate.
