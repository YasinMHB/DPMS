-- Additive Stage 7 schema. Previous applied migrations remain unchanged.
BEGIN;
ALTER TABLE "QuestionnaireVersion" ADD COLUMN "revision" INTEGER NOT NULL DEFAULT 0, ADD COLUMN "title" TEXT, ADD COLUMN "description" TEXT, ADD COLUMN "dueAt" TIMESTAMPTZ(3);
UPDATE "QuestionnaireVersion" v SET title=q.title,description=q.description FROM "Questionnaire" q WHERE v."questionnaireId"=q.id;
ALTER TABLE "Question" ADD COLUMN "evidenceRequired" BOOLEAN NOT NULL DEFAULT false, ADD COLUMN "format" TEXT;
ALTER TABLE "ComplianceSubmission" ADD COLUMN "revision" INTEGER NOT NULL DEFAULT 0, ADD COLUMN "draft" JSONB NOT NULL DEFAULT '{}', ADD COLUMN "previousId" UUID;
ALTER TABLE "CorrectiveAction" ADD COLUMN "revision" INTEGER NOT NULL DEFAULT 0, ADD COLUMN "reviewerId" TEXT;
CREATE INDEX "CorrectiveAction_reviewerId_idx" ON "CorrectiveAction"("reviewerId");
ALTER TABLE "CorrectiveAction" ADD CONSTRAINT "CorrectiveAction_reviewerId_fkey" FOREIGN KEY("reviewerId") REFERENCES "User"(id) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "DataBreachReport" ADD COLUMN "revision" INTEGER NOT NULL DEFAULT 0, ADD COLUMN "draft" JSONB NOT NULL DEFAULT '{}', ADD COLUMN "closureSummary" TEXT;
ALTER TABLE "BreachAssessment" ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1, ADD COLUMN "basedOnRevision" INTEGER NOT NULL DEFAULT 0, ADD COLUMN "organizationSummary" TEXT;
-- Preserve legacy assessments by assigning chronological, deterministic ordinals.
ALTER TABLE "BreachAssessment" DISABLE TRIGGER preserve_history;
WITH numbered AS (SELECT id,row_number() OVER(PARTITION BY "breachId" ORDER BY "assessedAt","createdAt",id)::int AS n FROM "BreachAssessment")
UPDATE "BreachAssessment" a SET version=numbered.n FROM numbered WHERE a.id=numbered.id;
ALTER TABLE "BreachAssessment" ENABLE TRIGGER preserve_history;

CREATE TABLE "CorrectiveActionEvent" (
 id UUID NOT NULL, "fromStatus" "CorrectiveActionStatus", "toStatus" "CorrectiveActionStatus" NOT NULL,
 reason TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 0, "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "actionId" UUID NOT NULL, "actorId" TEXT NOT NULL,
 CONSTRAINT "CorrectiveActionEvent_pkey" PRIMARY KEY(id),
 CONSTRAINT "CorrectiveActionEvent_actionId_fkey" FOREIGN KEY("actionId") REFERENCES "CorrectiveAction"(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "CorrectiveActionEvent_actorId_fkey" FOREIGN KEY("actorId") REFERENCES "User"(id) ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "CorrectiveActionEvent_actionId_createdAt_idx" ON "CorrectiveActionEvent"("actionId","createdAt");
CREATE INDEX "CorrectiveActionEvent_actorId_idx" ON "CorrectiveActionEvent"("actorId");
CREATE UNIQUE INDEX "CorrectiveActionEvent_actionId_revision_key" ON "CorrectiveActionEvent"("actionId",revision);
ALTER TABLE "CorrectiveActionEvent" ADD CONSTRAINT "CorrectiveActionEvent_revision_check" CHECK(revision>=0);
CREATE TRIGGER preserve_history BEFORE UPDATE OR DELETE ON "CorrectiveActionEvent" FOR EACH ROW EXECUTE FUNCTION dpms_preserve_history();
CREATE UNIQUE INDEX "ComplianceSubmission_previousId_key" ON "ComplianceSubmission"("previousId");
ALTER TABLE "ComplianceSubmission" ADD CONSTRAINT "ComplianceSubmission_previousId_fkey" FOREIGN KEY("previousId") REFERENCES "ComplianceSubmission"(id) ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "Question_versionId_position_key" ON "Question"("versionId",position);
CREATE UNIQUE INDEX "QuestionOption_questionId_position_key" ON "QuestionOption"("questionId",position);
CREATE UNIQUE INDEX "BreachAssessment_breachId_version_key" ON "BreachAssessment"("breachId",version);
CREATE UNIQUE INDEX "ComplianceSubmission_id_organizationId_key" ON "ComplianceSubmission"(id,"organizationId");
CREATE UNIQUE INDEX "DataBreachReport_id_organizationId_key" ON "DataBreachReport"(id,"organizationId");
CREATE UNIQUE INDEX "CorrectiveAction_id_organizationId_key" ON "CorrectiveAction"(id,"organizationId");
CREATE UNIQUE INDEX "ComplianceSubmission_one_open_attempt" ON "ComplianceSubmission"("organizationId","versionId",period) WHERE status IN ('DRAFT','SUBMITTED','UNDER_REVIEW');

ALTER TABLE "Document" ADD COLUMN "submissionId" UUID, ADD COLUMN "breachId" UUID, ADD COLUMN "correctiveActionId" UUID;
CREATE INDEX "Document_submissionId_idx" ON "Document"("submissionId");
CREATE INDEX "Document_breachId_idx" ON "Document"("breachId");
CREATE INDEX "Document_correctiveActionId_idx" ON "Document"("correctiveActionId");
ALTER TABLE "Document" ADD CONSTRAINT "Document_submissionId_fkey" FOREIGN KEY("submissionId") REFERENCES "ComplianceSubmission"(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 ADD CONSTRAINT "Document_breachId_fkey" FOREIGN KEY("breachId") REFERENCES "DataBreachReport"(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 ADD CONSTRAINT "Document_correctiveActionId_fkey" FOREIGN KEY("correctiveActionId") REFERENCES "CorrectiveAction"(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 ADD CONSTRAINT "Document_submission_organization_fkey" FOREIGN KEY("submissionId","organizationId") REFERENCES "ComplianceSubmission"(id,"organizationId") ON DELETE RESTRICT,
 ADD CONSTRAINT "Document_breach_organization_fkey" FOREIGN KEY("breachId","organizationId") REFERENCES "DataBreachReport"(id,"organizationId") ON DELETE RESTRICT,
 ADD CONSTRAINT "Document_corrective_organization_fkey" FOREIGN KEY("correctiveActionId","organizationId") REFERENCES "CorrectiveAction"(id,"organizationId") ON DELETE RESTRICT;
ALTER TABLE "DocumentAttachment" ADD COLUMN "correctiveActionEventId" UUID;
CREATE INDEX "DocumentAttachment_correctiveActionEventId_idx" ON "DocumentAttachment"("correctiveActionEventId");
ALTER TABLE "DocumentAttachment" ADD CONSTRAINT "DocumentAttachment_correctiveActionEventId_fkey" FOREIGN KEY("correctiveActionEventId") REFERENCES "CorrectiveActionEvent"(id) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "DocumentAttachment" DROP CONSTRAINT "DocumentAttachment_one_target_check";
ALTER TABLE "DocumentAttachment" ADD CONSTRAINT "DocumentAttachment_one_target_check" CHECK (num_nonnulls("applicationVersionId","complaintId","complaintResponseId","questionResponseId","correctiveActionId","breachId","requestResponseId","certificateId","privacyPolicyId","investigationNoteId","correctiveActionEventId")=1);
ALTER TABLE "QuestionnaireVersion" ADD CONSTRAINT "QuestionnaireVersion_revision_check" CHECK(revision>=0);
ALTER TABLE "Question" ADD CONSTRAINT "Question_definition_check" CHECK(position>=1 AND (format IS NULL OR (format='DATE' AND type='SHORT_TEXT')));
ALTER TABLE "QuestionOption" ADD CONSTRAINT "QuestionOption_position_check" CHECK(position>=1);
ALTER TABLE "ComplianceSubmission" ADD CONSTRAINT "ComplianceSubmission_draft_check" CHECK(revision>=0 AND jsonb_typeof(draft)='object');
ALTER TABLE "CorrectiveAction" ADD CONSTRAINT "CorrectiveAction_revision_check" CHECK(revision>=0);
ALTER TABLE "DataBreachReport" ADD CONSTRAINT "DataBreachReport_draft_check" CHECK(revision>=0 AND jsonb_typeof(draft)='object');
ALTER TABLE "BreachAssessment" ADD CONSTRAINT "BreachAssessment_version_check" CHECK(version>=1 AND "basedOnRevision">=0);
ALTER TABLE "Document" ADD CONSTRAINT "Document_single_context_check" CHECK(num_nonnulls("applicationId","complaintId","submissionId","breachId","correctiveActionId")<=1);
ALTER TABLE "Document" ADD CONSTRAINT "Document_regulatory_context_check" CHECK(
 ("submissionId" IS NULL AND "breachId" IS NULL AND "correctiveActionId" IS NULL) OR
 ("organizationId" IS NOT NULL AND purpose IS NOT NULL AND (
 ("submissionId" IS NOT NULL AND purpose IN ('COMPLIANCE_EVIDENCE','REGULATORY_RESPONSE')) OR
 ("breachId" IS NOT NULL AND purpose IN ('BREACH_EVIDENCE','REGULATORY_RESPONSE')) OR
 ("correctiveActionId" IS NOT NULL AND purpose='CORRECTIVE_EVIDENCE'))));

CREATE FUNCTION dpms_questionnaire_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Questionnaire versions must be retained'; END IF;
 IF NEW.revision<>OLD.revision+1 THEN RAISE EXCEPTION 'Questionnaire revision must advance'; END IF;
 IF OLD.status='ARCHIVED' OR (OLD.status='PUBLISHED' AND
  (NEW.status<>'ARCHIVED' OR (to_jsonb(NEW)-ARRAY['status','revision','updatedAt']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['status','revision','updatedAt']))) THEN RAISE EXCEPTION 'Published definitions are immutable'; END IF;
 IF NEW."questionnaireId" IS DISTINCT FROM OLD."questionnaireId" OR NEW.version<>OLD.version OR NEW.id<>OLD.id THEN RAISE EXCEPTION 'Version identity is immutable'; END IF;
 IF OLD.status='DRAFT' AND NEW.status NOT IN ('DRAFT','PUBLISHED') THEN RAISE EXCEPTION 'Invalid publication transition'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER questionnaire_guard BEFORE UPDATE OR DELETE ON "QuestionnaireVersion" FOR EACH ROW EXECUTE FUNCTION dpms_questionnaire_guard();

CREATE FUNCTION dpms_question_definition_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE version_id uuid; parent_status "PublicationStatus";
BEGIN
 IF TG_TABLE_NAME='Question' THEN
  IF TG_OP<>'INSERT' THEN version_id=OLD."versionId"; ELSE version_id=NEW."versionId"; END IF;
 ELSE
  IF TG_OP<>'INSERT' THEN SELECT "versionId" INTO version_id FROM "Question" WHERE id=OLD."questionId";
  ELSE SELECT "versionId" INTO version_id FROM "Question" WHERE id=NEW."questionId"; END IF;
 END IF;
 SELECT status INTO parent_status FROM "QuestionnaireVersion" WHERE id=version_id FOR UPDATE;
 IF parent_status IS DISTINCT FROM 'DRAFT' THEN RAISE EXCEPTION 'Published questions/options are immutable'; END IF;
 IF TG_OP='UPDATE' THEN
  IF TG_TABLE_NAME='Question' THEN
   IF NEW."versionId" IS DISTINCT FROM OLD."versionId" THEN RAISE EXCEPTION 'Question version is immutable'; END IF;
  ELSE
   IF NEW."questionId" IS DISTINCT FROM OLD."questionId" THEN RAISE EXCEPTION 'Option question is immutable'; END IF;
  END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END; $$;
CREATE TRIGGER question_guard BEFORE INSERT OR UPDATE OR DELETE ON "Question" FOR EACH ROW EXECUTE FUNCTION dpms_question_definition_guard();
CREATE TRIGGER question_option_guard BEFORE INSERT OR UPDATE OR DELETE ON "QuestionOption" FOR EACH ROW EXECUTE FUNCTION dpms_question_definition_guard();

CREATE FUNCTION dpms_submission_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE prior "ComplianceSubmission"%ROWTYPE;
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Submissions must be retained'; END IF;
 IF TG_OP='INSERT' THEN
  IF NEW."previousId" IS NOT NULL THEN
   SELECT * INTO prior FROM "ComplianceSubmission" WHERE id=NEW."previousId";
   IF prior.status IS DISTINCT FROM 'CHANGES_REQUIRED' OR NEW."organizationId" IS DISTINCT FROM prior."organizationId" OR NEW."versionId" IS DISTINCT FROM prior."versionId" OR NEW.period IS DISTINCT FROM prior.period OR NEW.attempt<>prior.attempt+1 THEN RAISE EXCEPTION 'Invalid revision lineage'; END IF;
  END IF;
  RETURN NEW;
 END IF;
 IF NEW.revision<>OLD.revision+1 THEN RAISE EXCEPTION 'Submission revision must advance'; END IF;
 IF OLD.status IN ('APPROVED','CHANGES_REQUIRED') THEN RAISE EXCEPTION 'Reviewed attempts are immutable'; END IF;
 IF ROW(NEW.id,NEW."organizationId",NEW."versionId",NEW.period,NEW.attempt,NEW.reference,NEW."previousId") IS DISTINCT FROM ROW(OLD.id,OLD."organizationId",OLD."versionId",OLD.period,OLD.attempt,OLD.reference,OLD."previousId") THEN RAISE EXCEPTION 'Submission identity is immutable'; END IF;
 IF OLD.status<>'DRAFT' AND (to_jsonb(NEW)-ARRAY['status','revision','updatedAt','reviewerId']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['status','revision','updatedAt','reviewerId']) THEN RAISE EXCEPTION 'Submitted answers are immutable'; END IF;
 IF NEW.status IS DISTINCT FROM OLD.status AND NOT ((OLD.status='DRAFT' AND NEW.status='SUBMITTED') OR (OLD.status='SUBMITTED' AND NEW.status='UNDER_REVIEW') OR (OLD.status='UNDER_REVIEW' AND NEW.status IN ('APPROVED','CHANGES_REQUIRED'))) THEN RAISE EXCEPTION 'Invalid compliance transition'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER submission_guard BEFORE INSERT OR UPDATE OR DELETE ON "ComplianceSubmission" FOR EACH ROW EXECUTE FUNCTION dpms_submission_guard();

CREATE FUNCTION dpms_answer_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE submission_id uuid; state "ComplianceStatus";
BEGIN
 IF TG_OP='INSERT' THEN submission_id=NEW."submissionId"; ELSE submission_id=OLD."submissionId"; END IF;
 SELECT status INTO state FROM "ComplianceSubmission" WHERE id=submission_id FOR UPDATE;
 IF state IS DISTINCT FROM 'DRAFT' THEN RAISE EXCEPTION 'Submitted answers are immutable'; END IF;
 IF TG_OP='UPDATE' AND ROW(NEW."submissionId",NEW."questionId",NEW."versionId") IS DISTINCT FROM ROW(OLD."submissionId",OLD."questionId",OLD."versionId") THEN RAISE EXCEPTION 'Answer identity is immutable'; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END; $$;
CREATE TRIGGER answer_guard BEFORE INSERT OR UPDATE OR DELETE ON "QuestionResponse" FOR EACH ROW EXECUTE FUNCTION dpms_answer_guard();

CREATE FUNCTION dpms_corrective_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE org uuid;
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Corrective actions must be retained'; END IF;
 SELECT s."organizationId" INTO org FROM "ComplianceReview" r JOIN "ComplianceSubmission" s ON s.id=r."submissionId" WHERE r.id=NEW."reviewId";
 IF org IS DISTINCT FROM NEW."organizationId" THEN RAISE EXCEPTION 'Corrective review belongs to another organization'; END IF;
 IF TG_OP='INSERT' THEN RETURN NEW; END IF;
 IF NEW.revision<>OLD.revision+1 THEN RAISE EXCEPTION 'Corrective revision must advance'; END IF;
 IF OLD.status='CLOSED' OR (to_jsonb(NEW)-ARRAY['status','revision','updatedAt','completedAt','verifiedAt','reviewerId']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['status','revision','updatedAt','completedAt','verifiedAt','reviewerId']) THEN RAISE EXCEPTION 'Corrective instructions are immutable'; END IF;
 IF NEW.status IS DISTINCT FROM OLD.status AND NOT (
 (OLD.status='OPEN' AND NEW.status IN ('IN_PROGRESS','EVIDENCE_SUBMITTED')) OR
 (OLD.status='IN_PROGRESS' AND NEW.status='EVIDENCE_SUBMITTED') OR
 (OLD.status='EVIDENCE_SUBMITTED' AND NEW.status IN ('IN_PROGRESS','VERIFIED')) OR
 (OLD.status='VERIFIED' AND NEW.status='CLOSED')) THEN RAISE EXCEPTION 'Invalid corrective transition'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER corrective_guard BEFORE INSERT OR UPDATE OR DELETE ON "CorrectiveAction" FOR EACH ROW EXECUTE FUNCTION dpms_corrective_guard();

CREATE FUNCTION dpms_breach_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Breach reports must be retained'; END IF;
 IF NEW.revision<>OLD.revision+1 THEN RAISE EXCEPTION 'Breach revision must advance'; END IF;
 IF OLD.status='CLOSED' THEN RAISE EXCEPTION 'Closed breaches are immutable'; END IF;
 IF ROW(NEW.id,NEW.reference,NEW."organizationId") IS DISTINCT FROM ROW(OLD.id,OLD.reference,OLD."organizationId") THEN RAISE EXCEPTION 'Breach identity is immutable'; END IF;
 IF OLD.status<>'DRAFT' AND (to_jsonb(NEW)-ARRAY['status','revision','updatedAt','assignedReviewerId','closedAt','closureSummary']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['status','revision','updatedAt','assignedReviewerId','closedAt','closureSummary']) THEN RAISE EXCEPTION 'Original breach report is immutable'; END IF;
 IF NEW.status IS DISTINCT FROM OLD.status AND NOT (
 (OLD.status='DRAFT' AND NEW.status='SUBMITTED') OR (OLD.status='SUBMITTED' AND NEW.status='UNDER_ASSESSMENT') OR
 (OLD.status='UNDER_ASSESSMENT' AND NEW.status IN ('FOLLOW_UP_REQUIRED','CLOSED')) OR
 (OLD.status='FOLLOW_UP_REQUIRED' AND NEW.status='UNDER_ASSESSMENT')) THEN RAISE EXCEPTION 'Invalid breach transition'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER breach_guard BEFORE UPDATE OR DELETE ON "DataBreachReport" FOR EACH ROW EXECUTE FUNCTION dpms_breach_guard();

CREATE FUNCTION dpms_regulatory_request_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE org uuid;
BEGIN
 IF TG_OP<>'INSERT' AND (OLD."submissionId" IS NOT NULL OR OLD."breachId" IS NOT NULL) THEN
  IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Regulatory requests must be retained'; END IF;
  IF (to_jsonb(NEW)-ARRAY['status','updatedAt']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['status','updatedAt']) THEN RAISE EXCEPTION 'Sent request content is immutable'; END IF;
  IF NEW.status IS DISTINCT FROM OLD.status AND (OLD.status<>'SENT' OR NEW.status NOT IN ('RESPONDED','CANCELLED')) THEN RAISE EXCEPTION 'Invalid regulatory request transition'; END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 IF NEW."submissionId" IS NOT NULL THEN SELECT "organizationId" INTO org FROM "ComplianceSubmission" WHERE id=NEW."submissionId";
 ELSIF NEW."breachId" IS NOT NULL THEN SELECT "organizationId" INTO org FROM "DataBreachReport" WHERE id=NEW."breachId";
 ELSE RETURN NEW; END IF;
 IF NEW."organizationId" IS DISTINCT FROM org OR NEW."recipientId" IS NOT NULL THEN RAISE EXCEPTION 'Invalid regulatory request audience'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER regulatory_request_guard BEFORE INSERT OR UPDATE OR DELETE ON "DpaRequest" FOR EACH ROW EXECUTE FUNCTION dpms_regulatory_request_guard();

CREATE FUNCTION dpms_regulatory_attachment_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE target uuid; kind text; expected_purpose text; expected_owner text; doc "Document"%ROWTYPE;
BEGIN
 IF TG_OP<>'INSERT' AND (OLD."questionResponseId" IS NOT NULL OR OLD."correctiveActionEventId" IS NOT NULL OR OLD."breachId" IS NOT NULL) THEN RAISE EXCEPTION 'Regulatory attachments are append-only'; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 IF NEW."questionResponseId" IS NOT NULL THEN
  kind='submission';expected_purpose='COMPLIANCE_EVIDENCE';
  SELECT "submissionId" INTO target FROM "QuestionResponse" WHERE id=NEW."questionResponseId";
 ELSIF NEW."breachId" IS NOT NULL THEN kind='breach';target=NEW."breachId";expected_purpose='BREACH_EVIDENCE';
 ELSIF NEW."correctiveActionEventId" IS NOT NULL THEN
  kind='corrective';expected_purpose='CORRECTIVE_EVIDENCE';
  SELECT "actionId","actorId" INTO target,expected_owner FROM "CorrectiveActionEvent" WHERE id=NEW."correctiveActionEventId";
 ELSIF NEW."requestResponseId" IS NOT NULL THEN
  SELECT CASE WHEN r."submissionId" IS NOT NULL THEN 'submission' ELSE 'breach' END,coalesce(r."submissionId",r."breachId"),response."authorId" INTO kind,target,expected_owner
  FROM "DpaRequestResponse" response JOIN "DpaRequest" r ON r.id=response."requestId" WHERE response.id=NEW."requestResponseId" AND (r."submissionId" IS NOT NULL OR r."breachId" IS NOT NULL);
  expected_purpose='REGULATORY_RESPONSE';
 END IF;
 IF target IS NOT NULL THEN
  SELECT * INTO doc FROM "Document" WHERE id=NEW."documentId";
  IF (CASE kind WHEN 'submission' THEN doc."submissionId" WHEN 'breach' THEN doc."breachId" ELSE doc."correctiveActionId" END) IS DISTINCT FROM target OR doc.purpose IS DISTINCT FROM expected_purpose OR (expected_owner IS NOT NULL AND doc."uploadedById" IS DISTINCT FROM expected_owner) THEN RAISE EXCEPTION 'Invalid regulatory evidence context/purpose/author'; END IF;
 END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER regulatory_attachment_guard BEFORE INSERT OR UPDATE OR DELETE ON "DocumentAttachment" FOR EACH ROW EXECUTE FUNCTION dpms_regulatory_attachment_guard();
COMMIT;

