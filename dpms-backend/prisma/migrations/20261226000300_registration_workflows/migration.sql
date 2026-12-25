ALTER TABLE "Organization" ADD COLUMN "revision" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "RegistrationApplication" ADD COLUMN "draft" JSONB NOT NULL DEFAULT '{}', ADD COLUMN "revision" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "OrganizationAmendment" ADD COLUMN "baseRevision" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Document" ADD COLUMN "purpose" TEXT, ADD COLUMN "organizationId" UUID, ADD COLUMN "applicationId" UUID;
CREATE INDEX "Document_organizationId_idx" ON "Document"("organizationId");
CREATE INDEX "Document_applicationId_idx" ON "Document"("applicationId");
ALTER TABLE "Document" ADD CONSTRAINT "Document_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Document" ADD CONSTRAINT "Document_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "RegistrationApplication"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Document" ADD CONSTRAINT "Document_application_organization_fkey" FOREIGN KEY ("applicationId","organizationId") REFERENCES "RegistrationApplication"("id","organizationId") ON DELETE RESTRICT;
ALTER TABLE "Document" ADD CONSTRAINT "Document_registration_context_check" CHECK ("applicationId" IS NULL OR ("organizationId" IS NOT NULL AND "purpose" IS NOT NULL AND "purpose" IN ('REGISTRATION_CERTIFICATE','OPERATING_LICENSE','OTHER')));
ALTER TABLE "Organization" ADD CONSTRAINT "Organization_revision_check" CHECK ("revision" >= 0);
ALTER TABLE "RegistrationApplication" ADD CONSTRAINT "RegistrationApplication_draft_check" CHECK ("revision" >= 0 AND jsonb_typeof("draft") = 'object');
ALTER TABLE "OrganizationAmendment" ADD CONSTRAINT "OrganizationAmendment_revision_check" CHECK ("baseRevision" >= 0);
CREATE UNIQUE INDEX "Organization_registration_casefold_key" ON "Organization"(lower("registrationNumber"));
CREATE UNIQUE INDEX "RegistrationApplication_one_open_initial" ON "RegistrationApplication"("organizationId") WHERE "kind" = 'INITIAL' AND "status" IN ('DRAFT','SUBMITTED','UNDER_REVIEW','MORE_INFO_REQUIRED','RETURNED','APPROVED','PENDING_FEE');
CREATE UNIQUE INDEX "OrganizationInvitation_one_pending_email" ON "OrganizationInvitation"("organizationId",lower("email")) WHERE "status" = 'PENDING';

CREATE FUNCTION dpms_registration_attachment_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE target_application uuid; document_application uuid;
BEGIN
  IF TG_OP <> 'INSERT' AND (OLD."applicationVersionId" IS NOT NULL OR OLD."requestResponseId" IS NOT NULL) THEN
    RAISE EXCEPTION 'Submitted attachments are append-only';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  IF NEW."applicationVersionId" IS NOT NULL THEN
    SELECT "applicationId" INTO target_application FROM "RegistrationApplicationVersion" WHERE id = NEW."applicationVersionId";
  ELSIF NEW."requestResponseId" IS NOT NULL THEN
    SELECT r."applicationId" INTO target_application FROM "DpaRequestResponse" response JOIN "DpaRequest" r ON r.id = response."requestId" WHERE response.id = NEW."requestResponseId";
  END IF;
  IF target_application IS NOT NULL THEN
    SELECT "applicationId" INTO document_application FROM "Document" WHERE id = NEW."documentId";
    IF document_application IS DISTINCT FROM target_application THEN RAISE EXCEPTION 'Document belongs to another application'; END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER registration_attachment_guard BEFORE INSERT OR UPDATE OR DELETE ON "DocumentAttachment" FOR EACH ROW EXECUTE FUNCTION dpms_registration_attachment_guard();

CREATE FUNCTION dpms_document_metadata_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF (to_jsonb(NEW) - 'scanStatus') IS DISTINCT FROM (to_jsonb(OLD) - 'scanStatus') THEN RAISE EXCEPTION 'Document metadata is immutable'; END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER document_metadata_guard BEFORE UPDATE ON "Document" FOR EACH ROW EXECUTE FUNCTION dpms_document_metadata_guard();

CREATE FUNCTION dpms_amendment_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'Amendment records must be retained'; END IF;
  IF OLD.status IN ('APPROVED','REJECTED') OR
    (to_jsonb(NEW) - ARRAY['status','decisionNotes','reviewedAt','reviewerId','updatedAt']) IS DISTINCT FROM
    (to_jsonb(OLD) - ARRAY['status','decisionNotes','reviewedAt','reviewerId','updatedAt']) THEN
    RAISE EXCEPTION 'Amendment submissions and decisions are immutable';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER amendment_guard BEFORE UPDATE OR DELETE ON "OrganizationAmendment" FOR EACH ROW EXECUTE FUNCTION dpms_amendment_guard();
