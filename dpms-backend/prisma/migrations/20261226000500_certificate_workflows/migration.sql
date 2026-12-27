ALTER TABLE "Certificate" ADD COLUMN "organizationName" TEXT, ADD COLUMN "organizationRegistrationNumber" TEXT, ADD COLUMN "revision" INTEGER NOT NULL DEFAULT 0, ADD COLUMN "supersededById" UUID;
-- Best available legacy identity; new issuances capture the approved form.
UPDATE "Certificate" c SET "organizationName" = o.name, "organizationRegistrationNumber" = o."registrationNumber"
FROM "Organization" o
WHERE c."organizationId"=o.id;
-- Prefer the exact application's latest snapshot over the legacy current profile.
UPDATE "Certificate" c SET "organizationName"=coalesce(v."organizationName",c."organizationName"), "organizationRegistrationNumber"=coalesce(v."registrationNumber",c."organizationRegistrationNumber")
FROM "RegistrationApplicationVersion" v WHERE v.id=(SELECT latest.id FROM "RegistrationApplicationVersion" latest WHERE latest."applicationId"=c."applicationId" ORDER BY latest.version DESC LIMIT 1);
CREATE UNIQUE INDEX "Certificate_supersededById_key" ON "Certificate"("supersededById");
CREATE UNIQUE INDEX "Certificate_number_casefold_key" ON "Certificate"(upper("certificateNumber"));
CREATE UNIQUE INDEX "Certificate_verification_casefold_key" ON "Certificate"(upper("verificationReference"));
ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_supersededById_fkey" FOREIGN KEY ("supersededById") REFERENCES "Certificate"(id) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_supersession_organization_fkey" FOREIGN KEY ("supersededById","organizationId") REFERENCES "Certificate"(id,"organizationId") ON DELETE RESTRICT;
ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_revision_check" CHECK (revision >= 0);
ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_supersession_check" CHECK ((status='SUPERSEDED')=("supersededById" IS NOT NULL) AND ("supersededById" IS NULL OR "supersededById"<>id));
CREATE UNIQUE INDEX "RegistrationApplication_one_open_renewal" ON "RegistrationApplication"("renewalOfId") WHERE kind='RENEWAL' AND status IN ('DRAFT','SUBMITTED','UNDER_REVIEW','MORE_INFO_REQUIRED','RETURNED','APPROVED','PENDING_FEE');
ALTER TABLE "RegistrationApplication" ADD CONSTRAINT "RegistrationApplication_renewal_kind_check" CHECK ((kind='RENEWAL')=("renewalOfId" IS NOT NULL));

CREATE FUNCTION dpms_certificate_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Certificate records must be retained'; END IF;
  IF (to_jsonb(NEW)-ARRAY['status','revision','updatedAt','supersededById']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['status','revision','updatedAt','supersededById']) THEN RAISE EXCEPTION 'Issued certificate identity and dates are immutable'; END IF;
  IF ROW(NEW.status,NEW."supersededById") IS DISTINCT FROM ROW(OLD.status,OLD."supersededById") THEN
    IF NEW.revision<>OLD.revision+1 OR OLD.status IN ('REVOKED','SUPERSEDED') OR NOT (
      (OLD.status='ACTIVE' AND NEW.status IN ('SUSPENDED','REVOKED','SUPERSEDED')) OR
      (OLD.status='SUSPENDED' AND NEW.status IN ('ACTIVE','REVOKED'))
    ) THEN RAISE EXCEPTION 'Invalid certificate transition or revision'; END IF;
    IF NEW.status='SUPERSEDED' AND NOT EXISTS (SELECT 1 FROM "Certificate" replacement JOIN "RegistrationApplication" app ON app.id=replacement."applicationId" WHERE replacement.id=NEW."supersededById" AND app.kind='RENEWAL' AND app."renewalOfId"=OLD.id AND replacement."organizationId"=OLD."organizationId") THEN RAISE EXCEPTION 'Replacement must come from this certificate renewal'; END IF;
  ELSIF NEW.revision<>OLD.revision THEN RAISE EXCEPTION 'Revision requires a certificate transition'; END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER certificate_guard BEFORE UPDATE OR DELETE ON "Certificate" FOR EACH ROW EXECUTE FUNCTION dpms_certificate_guard();
