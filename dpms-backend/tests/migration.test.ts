import { test, expect } from "bun:test";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync,readdirSync,existsSync } from "node:fs";

test("committed migrations create tables and enforce regulatory constraints in isolated PostgreSQL", async () => {
  // Embedded PostgreSQL WASM, in memory. Never connects to localhost or DATABASE_URL.
  const db = new PGlite();
  try {
    for(const directory of readdirSync("prisma/migrations").sort()){
      const file=`prisma/migrations/${directory}/migration.sql`;
      if(existsSync(file))await db.exec(readFileSync(file,"utf8"));
    }
    const result = await db.query<{ count: number }>("SELECT count(*)::int AS count FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE'");
    expect(result.rows[0].count).toBe(62);
    await db.exec(`
      INSERT INTO "User" (id,name,email,"updatedAt") VALUES ('test-user','Demo','test@dpms.example',now());
      INSERT INTO "Organization" (id,slug,name,"updatedAt") VALUES
        ('a0000000-0000-4000-8000-000000000001','demo-one','Demo One',now()),
        ('a0000000-0000-4000-8000-000000000002','demo-two','Demo Two',now());
      INSERT INTO "RegistrationApplication" (id,reference,"organizationId","submittedById","updatedAt") VALUES
        ('a0000000-0000-4000-8000-000000000003','TEST-REG','a0000000-0000-4000-8000-000000000001','test-user',now());
      INSERT INTO "AuditLog" (id,action,"entityType","entityId") VALUES
        ('a0000000-0000-4000-8000-000000000004','test','Organization','demo');
    `);
    await expect(db.exec(`INSERT INTO "User" (id,name,email,"updatedAt") VALUES ('duplicate','Demo','TEST@dpms.example',now())`)).rejects.toThrow(/User_email_case_insensitive_key/);
    await expect(db.exec(`UPDATE "AuditLog" SET action='rewritten'`)).rejects.toThrow(/append-only/);
    await expect(db.exec(`INSERT INTO "Certificate" (id,"certificateNumber","verificationReference","organizationId","applicationId","issuedById","issuedAt","expiresAt","updatedAt") VALUES
      ('a0000000-0000-4000-8000-000000000005','TEST-CERT','TEST-VER','a0000000-0000-4000-8000-000000000002','a0000000-0000-4000-8000-000000000003','test-user','2026-01-01','2027-01-01',now())`)).rejects.toThrow(/Certificate_application_organization_fkey/);
    await expect(db.exec(`INSERT INTO "Invoice" (id,reference,"organizationId",subtotal,tax,total,"updatedAt") VALUES
      ('a0000000-0000-4000-8000-000000000006','TEST-INV','a0000000-0000-4000-8000-000000000001',250,0,200,now())`)).rejects.toThrow(/Invoice_totals_check/);
    await expect(db.exec(`INSERT INTO "Document" (id,"fileName","storageKey","mimeType","sizeBytes","uploadedById") VALUES
      ('a0000000-0000-4000-8000-000000000007','example.txt','demo/example.txt','text/plain',-1,'test-user')`)).rejects.toThrow(/Document_size_check/);
    await db.exec(`INSERT INTO "Document" (id,"fileName","storageKey","mimeType","sizeBytes","uploadedById") VALUES
      ('a0000000-0000-4000-8000-000000000007','example.txt','demo/example.txt','text/plain',10,'test-user')`);
    await expect(db.exec(`INSERT INTO "DocumentAttachment" (id,"documentId") VALUES
      ('a0000000-0000-4000-8000-000000000008','a0000000-0000-4000-8000-000000000007')`)).rejects.toThrow(/DocumentAttachment_one_target_check/);
  } finally { await db.close(); }
}, 60_000);
