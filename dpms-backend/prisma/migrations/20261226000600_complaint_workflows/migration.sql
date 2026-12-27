ALTER TABLE "Complaint"
 ADD COLUMN "draft" JSONB NOT NULL DEFAULT '{}',
 ADD COLUMN "revision" INTEGER NOT NULL DEFAULT 0,
 ADD COLUMN "categoryExplanation" TEXT,
 ADD COLUMN "organizationSummary" TEXT,
 ADD COLUMN "disclosedAt" TIMESTAMPTZ(3),
 ADD COLUMN "outcomeCommunicatedAt" TIMESTAMPTZ(3),
 ADD COLUMN "closedAt" TIMESTAMPTZ(3);
ALTER TABLE "Complaint" ADD CONSTRAINT "Complaint_draft_revision_check" CHECK ("revision">=0 AND jsonb_typeof("draft")='object');
ALTER TABLE "Complaint" ADD CONSTRAINT "Complaint_disclosure_check" CHECK (("disclosedAt" IS NULL AND "organizationSummary" IS NULL) OR ("disclosedAt" IS NOT NULL AND "organizationSummary" IS NOT NULL AND "organizationId" IS NOT NULL AND "consentToShare"));
ALTER TABLE "ComplaintResponse" ADD COLUMN "source" TEXT;
ALTER TABLE "ComplaintResponse" ADD CONSTRAINT "ComplaintResponse_source_check" CHECK ("source" IS NULL OR "source" IN ('CITIZEN','ORGANIZATION'));
ALTER TABLE "Document" ADD COLUMN "complaintId" UUID;
CREATE INDEX "Document_complaintId_idx" ON "Document"("complaintId");
ALTER TABLE "Document" ADD CONSTRAINT "Document_complaintId_fkey" FOREIGN KEY ("complaintId") REFERENCES "Complaint"(id) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Document" ADD CONSTRAINT "Document_complaint_context_check" CHECK ("complaintId" IS NULL OR ("applicationId" IS NULL AND "organizationId" IS NULL AND "purpose" IN ('COMPLAINT_EVIDENCE','COMPLAINT_RESPONSE','INVESTIGATION') AND "purpose" IS NOT NULL));

CREATE FUNCTION dpms_complaint_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Complaint records must be retained'; END IF;
 IF NEW.revision <> OLD.revision+1 THEN RAISE EXCEPTION 'Complaint revision must advance'; END IF;
 IF OLD.status IN ('CLOSED','REJECTED') THEN RAISE EXCEPTION 'Complaint is terminal'; END IF;
 IF OLD.status <> 'DRAFT' AND
  (to_jsonb(NEW)-ARRAY['status','revision','updatedAt','assignedOfficerId','resolvedAt','organizationSummary','disclosedAt','outcomeCommunicatedAt','closedAt'])
  IS DISTINCT FROM
  (to_jsonb(OLD)-ARRAY['status','revision','updatedAt','assignedOfficerId','resolvedAt','organizationSummary','disclosedAt','outcomeCommunicatedAt','closedAt'])
 THEN RAISE EXCEPTION 'Submitted complaint is immutable'; END IF;
 IF OLD."disclosedAt" IS NOT NULL AND (NEW."organizationSummary" IS DISTINCT FROM OLD."organizationSummary" OR NEW."disclosedAt" IS DISTINCT FROM OLD."disclosedAt") THEN RAISE EXCEPTION 'Disclosure must be retained'; END IF;
 IF NEW.status IS DISTINCT FROM OLD.status AND NOT (
  (OLD.status='DRAFT' AND NEW.status='SUBMITTED') OR
  (OLD.status='SUBMITTED' AND NEW.status='UNDER_REVIEW') OR
  (OLD.status='UNDER_REVIEW' AND NEW.status IN ('INVESTIGATING','AWAITING_INFORMATION','RESOLVED','REJECTED')) OR
  (OLD.status='INVESTIGATING' AND NEW.status IN ('AWAITING_INFORMATION','RESOLVED','REJECTED')) OR
  (OLD.status='AWAITING_INFORMATION' AND NEW.status IN ('INVESTIGATING','RESOLVED','REJECTED')) OR
  (OLD.status='RESOLVED' AND NEW.status='OUTCOME_COMMUNICATED') OR
  (OLD.status='OUTCOME_COMMUNICATED' AND NEW.status='CLOSED')
 ) THEN RAISE EXCEPTION 'Invalid complaint transition'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER complaint_guard BEFORE UPDATE OR DELETE ON "Complaint" FOR EACH ROW EXECUTE FUNCTION dpms_complaint_guard();

CREATE FUNCTION dpms_complaint_attachment_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE target uuid; source uuid; owner_id text; expected_owner text; file_purpose text; expected_purpose text;
BEGIN
 IF TG_OP <> 'INSERT' AND (OLD."complaintId" IS NOT NULL OR OLD."complaintResponseId" IS NOT NULL OR OLD."investigationNoteId" IS NOT NULL) THEN RAISE EXCEPTION 'Complaint attachments are append-only'; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 IF NEW."complaintId" IS NOT NULL THEN
  target=NEW."complaintId"; expected_purpose='COMPLAINT_EVIDENCE'; SELECT "citizenId" INTO expected_owner FROM "Complaint" WHERE id=target;
 ELSIF NEW."complaintResponseId" IS NOT NULL THEN
  expected_purpose='COMPLAINT_RESPONSE'; SELECT "complaintId","authorId" INTO target,expected_owner FROM "ComplaintResponse" WHERE id=NEW."complaintResponseId";
 ELSIF NEW."investigationNoteId" IS NOT NULL THEN
  expected_purpose='INVESTIGATION'; SELECT "complaintId","authorId" INTO target,expected_owner FROM "InvestigationNote" WHERE id=NEW."investigationNoteId";
 END IF;
 IF target IS NOT NULL THEN
  SELECT "complaintId","uploadedById","purpose" INTO source,owner_id,file_purpose FROM "Document" WHERE id=NEW."documentId";
  IF source IS DISTINCT FROM target THEN RAISE EXCEPTION 'Document belongs to another complaint'; END IF;
  IF owner_id IS DISTINCT FROM expected_owner OR file_purpose IS DISTINCT FROM expected_purpose THEN RAISE EXCEPTION 'Invalid complaint evidence author or purpose'; END IF;
 END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER complaint_attachment_guard BEFORE INSERT OR UPDATE OR DELETE ON "DocumentAttachment" FOR EACH ROW EXECUTE FUNCTION dpms_complaint_attachment_guard();

CREATE FUNCTION dpms_complaint_request_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE c "Complaint"%ROWTYPE;
BEGIN
 IF TG_OP <> 'INSERT' AND OLD."complaintId" IS NOT NULL THEN
  IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Complaint requests must be retained'; END IF;
  IF (to_jsonb(NEW)-ARRAY['status','updatedAt']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['status','updatedAt']) THEN RAISE EXCEPTION 'Sent request content is immutable'; END IF;
  IF NEW.status IS DISTINCT FROM OLD.status AND (OLD.status<>'SENT' OR NEW.status NOT IN ('RESPONDED','CANCELLED')) THEN RAISE EXCEPTION 'Invalid complaint request transition'; END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 IF NEW."complaintId" IS NOT NULL THEN
  SELECT * INTO c FROM "Complaint" WHERE id=NEW."complaintId";
  IF (((NEW."recipientId"=c."citizenId" AND NEW."organizationId" IS NULL) OR
    (NEW."recipientId" IS NULL AND NEW."organizationId"=c."organizationId" AND c."disclosedAt" IS NOT NULL)) IS NOT TRUE) OR
    num_nonnulls(NEW."recipientId",NEW."organizationId")<>1 THEN RAISE EXCEPTION 'Invalid complaint request audience'; END IF;
 END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER complaint_request_guard BEFORE INSERT OR UPDATE OR DELETE ON "DpaRequest" FOR EACH ROW EXECUTE FUNCTION dpms_complaint_request_guard();

INSERT INTO "ComplaintCategory" (id,code,name,"updatedAt") VALUES
 ('d6000000-0000-4000-8000-000000000001','shared','Personal information shared without authorization',now()),
 ('d6000000-0000-4000-8000-000000000002','accessed','Personal information accessed without authorization',now()),
 ('d6000000-0000-4000-8000-000000000003','exposed','Personal information exposed or leaked',now()),
 ('d6000000-0000-4000-8000-000000000004','collected','Personal information collected improperly',now()),
 ('d6000000-0000-4000-8000-000000000005','unexpected','Personal information used for an unexpected purpose',now()),
 ('d6000000-0000-4000-8000-000000000006','unprotected','Personal information not adequately protected',now()),
 ('d6000000-0000-4000-8000-000000000007','other','Other',now())
 ON CONFLICT (code) DO NOTHING;

