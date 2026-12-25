import type { CertificateStatus } from "../generated/prisma/enums";

export function effectiveCertificateStatus(certificate: { status: CertificateStatus; expiresAt: Date }, now = new Date()): CertificateStatus | "EXPIRED" {
  if (certificate.status !== "ACTIVE") return certificate.status;
  return certificate.expiresAt <= now ? "EXPIRED" : "ACTIVE";
}
