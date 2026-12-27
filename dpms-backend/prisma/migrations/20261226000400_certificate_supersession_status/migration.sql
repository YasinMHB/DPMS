-- Separate migration: PostgreSQL must commit the new enum value before checks
-- and triggers in the following migration can reference it.
ALTER TYPE "CertificateStatus" ADD VALUE 'SUPERSEDED';
