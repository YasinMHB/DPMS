import { test, expect } from "bun:test";
import { certificateIdentifier } from "../src/modules/certificates/certificate-service";
import { certificatePolicy } from "../src/config/certificates-env";
import { effectiveCertificateStatus } from "../src/lib/certificates";

test("production certificate fees require an explicit provider allowlist", () => {
  expect(
    certificatePolicy({ NODE_ENV: "production" }).paymentProviders,
  ).toEqual([]);
  expect(
    certificatePolicy({
      NODE_ENV: "production",
      CERTIFICATE_PAYMENT_PROVIDERS: " provider-a,provider-b ",
    }).paymentProviders,
  ).toEqual(["provider-a", "provider-b"]);
  expect(
    certificatePolicy({ NODE_ENV: "development" }).paymentProviders,
  ).toBeNull();
});
test("public references normalize case without accepting wildcard searches", () => {
  expect(certificateIdentifier.parse(" dpa 20260001482 ")).toBe(
    "DPA 20260001482",
  );
  expect(() => certificateIdentifier.parse("%")).toThrow();
  expect(() => certificateIdentifier.parse("_")).toThrow();
  expect(() => certificateIdentifier.parse("A".repeat(121))).toThrow();
  expect(
    effectiveCertificateStatus({
      status: "SUPERSEDED",
      expiresAt: new Date("2020-01-01"),
    }),
  ).toBe("SUPERSEDED");
});
