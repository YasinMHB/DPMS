-- Session-level evidence prevents an older password-only session from gaining
-- staff access when MFA is enrolled in a different session.
ALTER TABLE "Session" ADD COLUMN "mfaVerifiedAt" TIMESTAMPTZ(3);
