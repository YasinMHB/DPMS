import { mockDatabase } from "../data/mockDatabase";
import type { DemoCertificate, DemoNewsArticle, CertificateStatus } from "../data/mockDatabase";

export type VerificationResult =
  | { kind: "found"; certificate: DemoCertificate }
  | { kind: "invalid"; reference: string };

export function getNewsArticles(): DemoNewsArticle[] {
  return mockDatabase.newsArticles;
}

export function getNewsArticle(slug: string): DemoNewsArticle | undefined {
  return mockDatabase.newsArticles.find((article) => article.slug === slug);
}

export function getCertificateById(id: string): DemoCertificate | undefined {
  return mockDatabase.certificates.find((certificate) => certificate.id === id);
}

export function getCertificateByNumber(number: string): DemoCertificate | undefined {
  return mockDatabase.certificates.find((certificate) => certificate.certificateNumber.toUpperCase() === number.trim().toUpperCase());
}

export function verifyCertificate(reference: string): VerificationResult {
  const normalized = reference.trim().toUpperCase();
  const certificate = mockDatabase.certificates.find((item) =>
    item.certificateNumber.toUpperCase() === normalized || item.verificationReference.toUpperCase() === normalized);
  return certificate ? { kind: "found", certificate } : { kind: "invalid", reference: normalized };
}

export function getCertificateStatusLabel(status: CertificateStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}
