import { describe, test, expect } from "bun:test";
import { app } from "../src/app";
import { effectiveCertificateStatus } from "../src/lib/certificates";
import { getAuthTables } from "better-auth/db";
import { twoFactor } from "better-auth/plugins";
import { readFileSync } from "node:fs";

describe("certificate verification projections", () => {
  const now = new Date("2026-12-26T00:00:00Z");
  test("expiry boundary and regulatory status take precedence", () => {
    expect(effectiveCertificateStatus({ status: "ACTIVE", expiresAt: now }, now)).toBe("EXPIRED");
    expect(effectiveCertificateStatus({ status: "ACTIVE", expiresAt: new Date("2027-01-01") }, now)).toBe("ACTIVE");
    expect(effectiveCertificateStatus({ status: "SUSPENDED", expiresAt: new Date("2025-01-01") }, now)).toBe("SUSPENDED");
    expect(effectiveCertificateStatus({ status: "REVOKED", expiresAt: new Date("2025-01-01") }, now)).toBe("REVOKED");
  });
});

test("installed Better Auth core and two-factor fields exist in Prisma", () => {
  const tables = getAuthTables({ plugins: [twoFactor()] });
  const schema = readFileSync("prisma/schema.prisma", "utf8");
  for (const [key, table] of Object.entries(tables)) {
    const name = key[0].toUpperCase() + key.slice(1);
    const body = schema.match(new RegExp(`model ${name} \\{([\\s\\S]*?)\\n\\}`))?.[1];
    expect(body, name).toBeDefined();
    for (const [field, definition] of Object.entries(table.fields)) {
      const fieldName = definition.fieldName ?? field;
      expect(body, `${name}.${fieldName}`).toMatch(new RegExp(`\\b${fieldName}\\s+`));
    }
  }
});

test("HTTP liveness, missing route and malformed JSON", async () => {
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>(resolve => server.once("listening", resolve));
  try {
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Missing HTTP address");
    const base = `http://127.0.0.1:${address.port}`;
    expect(await (await fetch(base + "/health")).json()).toEqual({ status: "ok", service: "dpms-backend" });
    expect((await fetch(base + "/missing")).status).toBe(404);
    expect((await fetch(base + "/missing", {method:"POST",headers:{"content-type":"application/json"},body:"{"})).status).toBe(400);
  } finally { await new Promise<void>((resolve,reject) => server.close(e=>e?reject(e):resolve())); }
});
