import { describe, expect, it } from "vitest";
import { getCertificateById, getNewsArticle, getNewsArticles, verifyCertificate } from "./public-site.service";

describe("public site demo service", () => {
  it("looks up a certificate by its route id", () => {
    expect(getCertificateById("cert-valid")?.certificateNumber).toBe("DPA 20260001482");
    expect(getCertificateById("missing")).toBeUndefined();
  });

  it("matches certificate references without case sensitivity", () => {
    const result = verifyCertificate("dpa 20260001482");
    expect(result.kind).toBe("found");
    if (result.kind === "found") expect(result.certificate.status).toBe("active");
    expect(verifyCertificate("ver-2026-88412").kind).toBe("found");
  });

  it("returns the represented expired and suspended demo records", () => {
    const expired = verifyCertificate("DPA 20240000819");
    const suspended = verifyCertificate("DPA 20250001104");
    expect(expired.kind === "found" && expired.certificate.status).toBe("expired");
    expect(suspended.kind === "found" && suspended.certificate.status).toBe("suspended");
  });

  it("returns an invalid result for an unknown certificate", () => {
    expect(verifyCertificate("DPA 00000000000")).toEqual({ kind: "invalid", reference: "DPA 00000000000" });
  });

  it("looks up the article detail by slug and lists sample updates", () => {
    expect(getNewsArticle("preparing-your-organization-for-registration")?.id).toBe("registration-preparation");
    expect(getNewsArticles()).toHaveLength(3);
  });
});
