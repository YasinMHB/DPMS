-- PostgreSQL constraints Prisma cannot express in its schema language.
-- Included in the initial migration; do not execute separately on a migrated DB.
CREATE UNIQUE INDEX "User_email_case_insensitive_key" ON "User" (lower("email"));

ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_application_organization_fkey"
  FOREIGN KEY ("applicationId", "organizationId") REFERENCES "RegistrationApplication" ("id", "organizationId") ON DELETE RESTRICT;
ALTER TABLE "RegistrationApplication" ADD CONSTRAINT "RegistrationApplication_renewal_organization_fkey"
  FOREIGN KEY ("renewalOfId", "organizationId") REFERENCES "Certificate" ("id", "organizationId") ON DELETE RESTRICT;
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_application_organization_fkey"
  FOREIGN KEY ("applicationId", "organizationId") REFERENCES "RegistrationApplication" ("id", "organizationId") ON DELETE RESTRICT;
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_certificate_organization_fkey"
  FOREIGN KEY ("certificateId", "organizationId") REFERENCES "Certificate" ("id", "organizationId") ON DELETE RESTRICT;
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_invoice_currency_fkey"
  FOREIGN KEY ("invoiceId", "currency") REFERENCES "Invoice" ("id", "currency") ON DELETE RESTRICT;
ALTER TABLE "QuestionResponse" ADD CONSTRAINT "QuestionResponse_question_version_fkey"
  FOREIGN KEY ("questionId", "versionId") REFERENCES "Question" ("id", "versionId") ON DELETE RESTRICT;
ALTER TABLE "QuestionResponse" ADD CONSTRAINT "QuestionResponse_submission_version_fkey"
  FOREIGN KEY ("submissionId", "versionId") REFERENCES "ComplianceSubmission" ("id", "versionId") ON DELETE RESTRICT;
ALTER TABLE "DpaRequest" ADD CONSTRAINT "DpaRequest_id_complaint_key" UNIQUE ("id", "complaintId");
ALTER TABLE "ComplaintResponse" ADD CONSTRAINT "ComplaintResponse_request_complaint_fkey"
  FOREIGN KEY ("requestId", "complaintId") REFERENCES "DpaRequest" ("id", "complaintId") ON DELETE RESTRICT;

ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_dates_check" CHECK ("expiresAt" > "issuedAt");
ALTER TABLE "CertificateStatusHistory" ADD CONSTRAINT "CertificateStatusHistory_dates_check" CHECK ("endsAt" IS NULL OR "endsAt" > "effectiveAt");
ALTER TABLE "Document" ADD CONSTRAINT "Document_size_check" CHECK ("sizeBytes" >= 0);
ALTER TABLE "DataBreachReport" ADD CONSTRAINT "DataBreachReport_affected_check" CHECK ("affectedIndividuals" IS NULL OR "affectedIndividuals" >= 0);
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_totals_check" CHECK ("subtotal" >= 0 AND "tax" >= 0 AND "total" = "subtotal" + "tax");
ALTER TABLE "InvoiceItem" ADD CONSTRAINT "InvoiceItem_amount_check" CHECK ("quantity" > 0 AND "unitPrice" >= 0 AND "amount" = "quantity" * "unitPrice");
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_amount_check" CHECK ("amount" > 0);
ALTER TABLE "ReferenceCounter" ADD CONSTRAINT "ReferenceCounter_value_check" CHECK ("value" >= 0 AND "year" BETWEEN 2000 AND 9999);
ALTER TABLE "QuestionnaireVersion" ADD CONSTRAINT "QuestionnaireVersion_version_check" CHECK ("version" > 0);
ALTER TABLE "RegistrationApplicationVersion" ADD CONSTRAINT "RegistrationApplicationVersion_version_check" CHECK ("version" > 0);
ALTER TABLE "ComplianceSubmission" ADD CONSTRAINT "ComplianceSubmission_attempt_check" CHECK ("attempt" > 0);
ALTER TABLE "ComplianceReview" ADD CONSTRAINT "ComplianceReview_version_check" CHECK ("version" > 0);
ALTER TABLE "TwoFactor" ADD CONSTRAINT "TwoFactor_failure_count_check" CHECK ("failedVerificationCount" >= 0);
ALTER TABLE "QuestionResponse" ADD CONSTRAINT "QuestionResponse_scalar_check"
  CHECK (num_nonnulls("textValue", "numberValue", "booleanValue") <= 1 AND
    (cardinality("selectedValues") = 0 OR num_nonnulls("textValue", "numberValue", "booleanValue") = 0));
ALTER TABLE "DocumentAttachment" ADD CONSTRAINT "DocumentAttachment_one_target_check"
  CHECK (num_nonnulls("applicationVersionId", "complaintId", "complaintResponseId", "questionResponseId", "correctiveActionId", "breachId", "requestResponseId", "certificateId", "privacyPolicyId", "investigationNoteId") = 1);
ALTER TABLE "DpaRequest" ADD CONSTRAINT "DpaRequest_target_check"
  CHECK (num_nonnulls("applicationId", "complaintId", "submissionId", "breachId") <= 1 AND
    num_nonnulls("organizationId", "applicationId", "complaintId", "submissionId", "breachId") >= 1);

-- Prevent routine clients from rewriting historical evidence. DBA maintenance and
-- retention procedures require explicit, reviewed migrations/privileges later.
CREATE FUNCTION dpms_preserve_history() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'DPMS historical records are append-only';
END;
$$;
DO $$
DECLARE table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['AuditLog', 'ApplicationStatusHistory', 'ApplicationReview',
    'RegistrationApplicationVersion', 'CertificateStatusHistory', 'ComplaintStatusHistory',
    'ComplaintResponse', 'ComplaintDecision', 'InvestigationNote', 'ComplianceReview',
    'ComplianceStatusHistory', 'BreachAssessment', 'BreachStatusHistory', 'DpaRequestResponse']
  LOOP
    EXECUTE format('CREATE TRIGGER preserve_history BEFORE UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION dpms_preserve_history()', table_name);
  END LOOP;
END;
$$;
