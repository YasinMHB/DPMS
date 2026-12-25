import { test, expect } from "bun:test";
import { readAuthSettings } from "../src/config/auth-env";
import {
  requireGlobalPermission,
  requireMfa,
  type Principal,
} from "../src/modules/access/access-service";

test("production rejects a development outbox and non-HTTPS origins without exposing secrets", () => {
  const secret = "PrivateExampleSecretForConfigurationOnly12345";
  expect(() =>
    readAuthSettings({
      NODE_ENV: "production",
      BETTER_AUTH_SECRET: secret,
      BETTER_AUTH_URL: "http://localhost:5000",
      FRONTEND_URL: "http://localhost:3000",
      MAIL_TRANSPORT: "outbox",
    }),
  ).toThrow("Invalid authentication settings");
  try {
    readAuthSettings({ BETTER_AUTH_SECRET: "PRIVATE-SHORT-SECRET" });
  } catch (error) {
    expect((error as Error).message.includes("PRIVATE-SHORT-SECRET")).toBe(
      false,
    );
  }
});

test("staff privileges require this session's MFA proof, including after enrollment", () => {
  const principal: Principal = {
    user: {
      id: "test",
      name: "Test",
      email: "test@dpms.example",
      status: "ACTIVE",
      emailVerified: true,
      twoFactorEnabled: true,
      deletedAt: null,
    },
    roles: ["System Administrator"],
    permissions: ["access.manage"],
    staff: true,
    mfaEnrollmentRequired: false,
    mfaChallengeRequired: true,
    mfaRequired: true,
  };
  expect(() => requireGlobalPermission(principal, "access.manage")).toThrow(
    "MFA_CHALLENGE_REQUIRED",
  );
  expect(() =>
    requireMfa({ ...principal, mfaEnrollmentRequired: true }),
  ).toThrow("MFA_ENROLLMENT_REQUIRED");
  expect(() =>
    requireGlobalPermission(
      { ...principal, mfaRequired: false, mfaChallengeRequired: false },
      "access.manage",
    ),
  ).not.toThrow();
  expect(() =>
    requireGlobalPermission(
      { ...principal, mfaRequired: false, permissions: [] },
      "access.manage",
    ),
  ).toThrow("FORBIDDEN");
});
