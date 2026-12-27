import { chromium, expect } from "@playwright/test";
import { readFile, readdir, mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createHmac } from "node:crypto";
const f = JSON.parse(process.env.STAGE9_FIXTURES ?? "null");
if (!f || f.origin !== "http://localhost:3119")
  throw new Error("Run through the isolated backend Stage 9 runner");
const output = resolve(".local/stage9");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: "msedge", headless: true });
const contexts = [],
  errors = [];
let checks = 0;
function totp(secret) {
  let bits = "";
  for (const char of secret.replace(/=+$/, "").toUpperCase())
    bits += "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
      .indexOf(char)
      .toString(2)
      .padStart(5, "0");
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8)
    bytes.push(parseInt(bits.slice(i, i + 8), 2));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac("sha1", Buffer.from(bytes))
      .update(counter)
      .digest(),
    offset = digest.at(-1) & 15;
  return String((digest.readUInt32BE(offset) & 0x7fffffff) % 1000000).padStart(
    6,
    "0",
  );
}
async function context() {
  const c = await browser.newContext({ baseURL: f.origin });
  contexts.push(c);
  const p = await c.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  return { c, p };
}
async function json(
  c,
  path,
  body,
  method = body === undefined ? "GET" : "POST",
  status = 200,
) {
  const r = await c.request.fetch("/api" + path, {
    method,
    data: body,
    headers: { Origin: f.origin },
  });
  expect(r.status(), method + " " + path).toBe(status);
  checks++;
  return r.status() === 204 ? null : r.json();
}
async function login(p, portal, email, password = f.password) {
  await p.goto("/" + portal + "/login");
  await p.getByLabel("Email address").fill(email);
  await p.locator('input[name="password"]').fill(password);
  await p.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(p).toHaveURL(new RegExp("/" + portal + "/dashboard"));
  checks++;
}
async function noAlert(p) {
  await expect(
    p.locator("main").getByText("Loading records…", { exact: true }),
  ).toHaveCount(0);
  await expect(p.locator("main [role=alert]")).toHaveCount(0);
  checks++;
}
async function fill(p, values) {
  for (const [key, value] of Object.entries(values)) {
    const input = p.locator('[name="' + key + '"]');
    if (!(await input.count())) continue;
    const tag = await input.evaluate((el) => el.tagName.toLowerCase()),
      type = await input.getAttribute("type");
    if (type === "checkbox") await input.setChecked(value === true);
    else if (tag === "select") await input.selectOption(String(value));
    else
      await input.fill(
        Array.isArray(value)
          ? value.join(", ")
          : value === null
            ? ""
            : String(value),
      );
  }
}
async function mailLink(email, subject) {
  for (let n = 0; n < 40; n++) {
    let files = [];
    try {
      files = await readdir(join(f.root, "auth-mail"));
    } catch {}
    for (const name of files.reverse()) {
      const m = JSON.parse(
        await readFile(join(f.root, "auth-mail", name), "utf8"),
      );
      if (m.to === email && m.subject.toLowerCase().includes(subject)) {
        const match = m.text.match(/https?:\/\/[^\s]+/);
        if (match) return match[0];
      }
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error("Private fixture mail was not produced");
}
try {
  const pub = await context();
  await pub.p.goto("/");
  await expect(pub.p.getByRole("heading", { level: 1 })).toContainText(
    "Your privacy",
  );
  await noAlert(pub.p);
  await pub.p.goto("/news");
  await expect(
    pub.p.getByText("No published articles are available."),
  ).toBeVisible();
  checks++;
  await pub.p.goto("/verify-certificate");
  await pub.p
    .getByLabel("Certificate number or reference")
    .fill("DPA-NOT-A-CERTIFICATE");
  await pub.p.getByRole("button", { name: "Verify certificate" }).click();
  await expect(pub.p.locator("main [role=alert]")).toBeVisible();
  checks++;
  await pub.p.goto("/contact");
  await fill(pub.p, {
    name: "Fictional Public Visitor",
    email: "public@stage9.dpms.example",
    subject: "Public Stage Nine Enquiry",
    message: "This fictional enquiry checks the live public form.",
  });
  await pub.p.getByRole("button", { name: "Send enquiry" }).click();
  await expect(
    pub.p.getByText("Your enquiry has been received.", { exact: false }),
  ).toBeVisible();
  checks++;
  // Real signup, private verification link, recovery link, and cookie signin.
  const signup = await context(),
    email = "signup@stage9.dpms.example";
  await signup.p.goto("/citizens/register");
  await fill(signup.p, {
    name: "Fictional New Citizen",
    email,
    password: f.password,
    confirm: f.password,
  });
  await signup.p.getByRole("button", { name: "Create an account" }).click();
  await expect(
    signup.p.getByText("Your account is created.", { exact: false }),
  ).toBeVisible();
  const verification = await mailLink(email, "verify");
  await signup.p.goto(verification);
  await login(signup.p, "citizens", email);
  expect((await json(signup.c, "/me")).user.emailVerified).toBe(true);
  await signup.p.getByRole("button", { name: "Sign out", exact: true }).click();
  await signup.p.goto("/forgot-password?portal=citizens");
  await signup.p.getByLabel("Email address").fill(email);
  await signup.p
    .getByRole("button", { name: "Password recovery", exact: true })
    .click();
  await expect(
    signup.p.getByText("If the address is eligible", { exact: false }),
  ).toBeVisible();
  const recovery = await mailLink(email, "reset");
  await signup.p.goto(recovery);
  await fill(signup.p, {
    password: f.password + "New",
    confirm: f.password + "New",
  });
  await signup.p
    .getByRole("button", { name: "Set a new password", exact: true })
    .click();
  await expect(
    signup.p.getByText("Your password has been updated.", { exact: false }),
  ).toBeVisible();
  await login(signup.p, "citizens", email, f.password + "New");
  const owner = await context();
  await login(owner.p, "organizations", f.identities.owner.email);
  await expect(
    owner.p.getByRole("heading", { name: "Organization setup" }),
  ).toBeVisible();
  await fill(
    owner.p.locator("section").filter({
      has: owner.p.getByRole("heading", {
        name: "Register an organization profile",
        exact: true,
      }),
    }),
    {
      name: "Fictional Stage Nine Ltd",
      registrationNumber: "STAGE9-ORG-001",
    },
  );
  await owner.p
    .getByRole("button", { name: "Create organization", exact: true })
    .click();
  await expect(
    owner.p.getByRole("heading", { name: "Dashboard", exact: true }),
  ).toBeVisible();
  const memberships = await json(owner.c, "/organizations"),
    org = memberships.memberships[0].organization;
  await noAlert(owner.p);
  const ownerMe = await json(owner.c, "/me");
  const cookies = await owner.c.cookies();
  expect(
    cookies.some((c) => c.name.includes("session_token") && c.httpOnly),
  ).toBe(true);
  expect(await owner.p.evaluate(() => Object.keys(localStorage))).toEqual([]);
  checks += 2;
  await owner.p.goto("/organizations/applications?organization=" + org.id);
  await owner.p
    .getByRole("button", { name: "Start registration application" })
    .click();
  await expect(owner.p.getByRole("heading", { name: /REG-/ })).toBeVisible();
  const appId = new URL(owner.p.url()).searchParams.get("id"),
    form = {
      ...f.registration,
      organizationName: org.name,
      registrationNumber: org.registrationNumber,
    };
  for (let step = 0; step < 3; step++) {
    await fill(owner.p, form);
    await owner.p
      .getByRole("button", { name: "Save and continue", exact: true })
      .click();
    await expect(
      owner.p.getByRole("heading", {
        level: 2,
        name: ["Address and contacts", "Data processing", "Documents"][step],
        exact: true,
      }),
    ).toBeVisible();
    await noAlert(owner.p);
  }
  const files = owner.p.locator("section").filter({
    has: owner.p.getByRole("heading", {
      name: "Supporting documents",
      exact: true,
    }),
  });
  for (const purpose of ["REGISTRATION_CERTIFICATE", "OPERATING_LICENSE"]) {
    await files.getByLabel("Document purpose").selectOption(purpose);
    await files.getByLabel("File", { exact: true }).setInputFiles({
      name: purpose + ".pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.7\nFictional stage nine evidence\n%%EOF"),
    });
    await files.getByRole("button", { name: "Upload document" }).click();
    await expect(
      files.getByText(purpose + ".pdf", { exact: false }),
    ).toBeVisible();
    await noAlert(owner.p);
  }
  await owner.p
    .getByRole("button", { name: "Save and continue", exact: true })
    .click();
  await expect(
    owner.p.getByRole("heading", { name: "Declaration", exact: true }),
  ).toBeVisible();
  await fill(owner.p, form);
  await owner.p
    .getByRole("button", { name: "Save and continue", exact: true })
    .click();
  await expect(
    owner.p.getByRole("heading", { name: "Review and submit", exact: true }),
  ).toBeVisible();
  await owner.p
    .getByRole("button", { name: "Submit for review", exact: true })
    .click();
  await expect(
    owner.p.getByRole("heading", {
      name: "Submitted information",
      exact: true,
    }),
  ).toBeVisible();
  await noAlert(owner.p);
  expect((await json(owner.c, "/registrations/" + appId)).status).toBe(
    "SUBMITTED",
  );
  await owner.p.reload();
  await expect(
    owner.p.getByRole("heading", { name: "Submitted information" }),
  ).toBeVisible();
  await owner.p.screenshot({
    path: join(output, "organization-registration.png"),
    fullPage: true,
  });
  const downloaded = owner.p.waitForEvent("download");
  await owner.p
    .getByRole("button", { name: "Download", exact: true })
    .first()
    .click();
  const attachment = await downloaded;
  expect(attachment.suggestedFilename()).toBe("REGISTRATION_CERTIFICATE.pdf");
  expect(await attachment.failure()).toBeNull();
  checks++;
  const citizen = await context();
  await login(citizen.p, "citizens", f.identities.citizen.email);
  await citizen.p.goto("/citizens/complaints");
  await citizen.p.getByRole("button", { name: "Start a complaint" }).click();
  await expect(citizen.p.getByRole("heading", { name: /CMP-/ })).toBeVisible();
  await fill(citizen.p, {
    complainantName: "Fictional Test Citizen",
    complainantEmail: f.identities.citizen.email,
    complainantLocation: "Fictional District",
    preferredContact: "EMAIL",
  });
  await citizen.p
    .getByRole("button", { name: "Save and continue", exact: true })
    .click();
  const complaintId = new URL(citizen.p.url()).searchParams.get("id");
  await citizen.p.reload();
  await expect(citizen.p.getByLabel("Your full name")).toHaveValue(
    "Fictional Test Citizen",
  );
  await noAlert(citizen.p);
  checks++;
  const categories = await json(citizen.c, "/complaint-categories"),
    complaint = {
      ...f.complaint,
      categoryId: categories.categories[0].id,
      organizationId: org.id,
      reportedOrganizationName: org.name,
      complainantEmail: f.identities.citizen.email,
      documentIds: [],
    };
  let caseRecord = await json(citizen.c, "/complaints/" + complaintId);
  await json(
    citizen.c,
    "/complaints/" + complaintId + "/draft",
    { expectedRevision: caseRecord.revision, draft: complaint, replace: true },
    "PATCH",
  );
  caseRecord = await json(citizen.c, "/complaints/" + complaintId);
  await json(citizen.c, "/complaints/" + complaintId + "/submit", {
    expectedRevision: caseRecord.revision,
  });
  const stranger = await context();
  await login(stranger.p, "organizations", f.identities.stranger.email);
  await json(stranger.c, "/registrations/" + appId, undefined, "GET", 404);
  await json(stranger.c, "/complaints/" + complaintId, undefined, "GET", 404);
  await json(stranger.c, "/staff/users", undefined, "GET", 403);
  await json(
    owner.c,
    "/staff/reviewers?permission=registrations.review",
    undefined,
    "GET",
    403,
  );
  const staff = await context();
  await login(staff.p, "admin", f.identities.staff.email);
  await expect(
    staff.p.getByText("Staff access requires a verified authenticator."),
  ).toBeVisible();
  const setup = staff.p.locator("section").filter({
    has: staff.p.getByRole("heading", {
      name: "Authenticator setup",
      exact: true,
    }),
  });
  await setup.locator('input[name="password"]').fill(f.password);
  await setup.getByRole("button", { name: "Set up authenticator" }).click();
  const secret = await setup.getByLabel("Authenticator setup key").inputValue();
  await setup.getByLabel("Current authenticator code").fill(totp(secret));
  await setup.getByLabel("I have saved my recovery codes securely.").check();
  await setup
    .getByRole("button", { name: "Verify authenticator", exact: true })
    .click();
  await expect(
    staff.p.getByRole("heading", { name: "Dashboard", exact: true }),
  ).toBeVisible();
  await noAlert(staff.p);
  const reviewerList = await json(
    staff.c,
    "/staff/reviewers?permission=registrations.review&organizationId=" + org.id,
  );
  expect(
    reviewerList.reviewers.every(
      (p) => Object.keys(p).sort().join(",") === "id,name",
    ),
  ).toBe(true);
  const userList = await json(staff.c, "/staff/users");
  expect(JSON.stringify(userList)).not.toContain("password");
  checks += 2;
  await staff.p.goto("/admin/applications?id=" + appId);
  await staff.p
    .getByLabel("Independent reviewer")
    .selectOption(f.identities.staff.id);
  await staff.p
    .getByRole("button", { name: "Assign reviewer", exact: true })
    .click();
  await expect(
    staff.p.getByText("Under Review", { exact: true }).first(),
  ).toBeVisible();
  const decision = staff.p.locator("section").filter({
    has: staff.p.getByRole("heading", {
      name: "Application decision",
      exact: true,
    }),
  });
  await decision.locator('select[name="decision"]').selectOption("APPROVED");
  await decision
    .getByLabel("Decision notes")
    .fill("Fictional reviewed application, documents checked.");
  await decision.getByLabel("The required documents are complete").check();
  await decision.getByRole("button", { name: "Record decision" }).click();
  await expect(
    staff.p.getByText("Approved", { exact: true }).first(),
  ).toBeVisible();
  await noAlert(staff.p);
  await staff.p.screenshot({
    path: join(output, "staff-review.png"),
    fullPage: true,
  });
  await owner.p.reload();
  await expect(
    owner.p.getByText("Approved", { exact: true }).first(),
  ).toBeVisible();
  await owner.p.goto("/organizations/invoices?organization=" + org.id);
  await expect(
    owner.p.getByText("Payments are disabled", { exact: false }),
  ).toBeVisible();
  await noAlert(owner.p);
  // Published version plus all seven typed answers travel through the live proxy.
  const q = await json(
    staff.c,
    "/staff/questionnaires",
    { code: "STAGE_NINE", title: "Stage Nine Questionnaire" },
    "POST",
    201,
  );
  const questionDefs = [
    {
      code: "YES",
      text: "Is a privacy lead appointed?",
      type: "YES_NO",
      required: true,
    },
    {
      code: "ONE",
      text: "Select one channel",
      type: "SINGLE_CHOICE",
      required: true,
      options: [
        { value: "EMAIL", label: "Email" },
        { value: "POST", label: "Post" },
      ],
    },
    {
      code: "MANY",
      text: "Select your controls",
      type: "MULTIPLE_CHOICE",
      required: true,
      options: [
        { value: "ACCESS", label: "Access control" },
        { value: "BACKUP", label: "Backups" },
      ],
    },
    {
      code: "SHORT",
      text: "Privacy lead name",
      type: "SHORT_TEXT",
      required: true,
    },
    {
      code: "NUM",
      text: "Number of employees",
      type: "NUMBER",
      required: true,
    },
    {
      code: "LONG",
      text: "Describe your privacy controls",
      type: "LONG_TEXT",
      required: true,
    },
    {
      code: "FILE",
      text: "Upload the evidence document",
      type: "FILE",
      required: true,
    },
  ];
  await json(
    staff.c,
    "/staff/questionnaire-versions/" + q.versionId,
    {
      expectedRevision: q.revision,
      title: "Stage Nine Questionnaire",
      questions: questionDefs,
    },
    "PATCH",
  );
  const qv = await json(
    staff.c,
    "/staff/questionnaire-versions/" + q.versionId,
  );
  await json(
    staff.c,
    "/staff/questionnaire-versions/" + q.versionId + "/publish",
    { expectedRevision: qv.revision },
  );
  await owner.p.goto("/organizations/compliance?organization=" + org.id);
  await owner.p.getByLabel("Published questionnaire").selectOption(q.versionId);
  await owner.p.getByLabel("Reporting period").fill("2026");
  await owner.p.getByRole("button", { name: "Start submission" }).click();
  await expect(
    owner.p.getByRole("heading", {
      name: "Stage Nine Questionnaire",
      exact: true,
    }),
  ).toBeVisible();
  await owner.p.getByLabel("Is a privacy lead appointed?").selectOption("true");
  await owner.p.getByLabel("Email", { exact: true }).check();
  await owner.p.getByLabel("Access control", { exact: true }).check();
  await owner.p
    .getByLabel("Privacy lead name", { exact: true })
    .fill("Fictional Lead");
  await owner.p
    .getByLabel("Number of employees", { exact: true })
    .fill("100.1250");
  await owner.p
    .getByLabel("Describe your privacy controls", { exact: true })
    .fill("Restricted access and reviewed controls.");
  const evidence = owner.p.getByRole("group", {
    name: "Upload the evidence document *",
    exact: true,
  });
  await evidence.getByLabel("File", { exact: true }).setInputFiles({
    name: "compliance.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.7\nFictional compliance evidence\n%%EOF"),
  });
  await evidence.getByRole("button", { name: "Upload document" }).click();
  await expect(
    evidence.getByText("compliance.pdf", { exact: false }),
  ).toBeVisible();
  await owner.p
    .getByRole("button", { name: "Save and submit", exact: true })
    .click();
  await expect(
    owner.p.getByRole("button", { name: "Save and submit", exact: true }),
  ).toHaveCount(0);
  const submittedCompliance = await json(
    owner.c,
    "/compliance-submissions/" + new URL(owner.p.url()).searchParams.get("id"),
  );
  expect(submittedCompliance.status).toBe("SUBMITTED");
  expect(
    submittedCompliance.answers.find((a) => a.numberValue !== null)
      ?.numberValue,
  ).toBe("100.125");
  await noAlert(owner.p);
  checks++;
  for (const path of [
    "/admin/organizations",
    "/admin/questionnaires",
    "/admin/complaints?id=" + complaintId,
    "/admin/compliance",
    "/admin/breaches",
    "/admin/invoices",
    "/admin/users",
    "/admin/audit",
    "/admin/support",
  ]) {
    await staff.p.goto(path);
    await expect(staff.p.getByRole("heading", { level: 1 })).toBeVisible();
    await noAlert(staff.p);
  }
  await owner.p.goto("/organizations/notifications");
  await expect(
    owner.p.getByRole("heading", { name: "Notifications", exact: true }),
  ).toBeVisible();
  await noAlert(owner.p);
  await owner.p.goto("/organizations/settings/notifications");
  await expect(
    owner.p.getByText("SMS is disabled until configured.", { exact: false }),
  ).toBeVisible();
  await noAlert(owner.p);
  await owner.p.setViewportSize({ width: 390, height: 844 });
  await owner.p.goto("/organizations/dashboard?organization=" + org.id);
  await expect(
    owner.p.getByRole("heading", { name: "Dashboard", exact: true }),
  ).toBeVisible();
  expect(
    await owner.p.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  checks++;
  await owner.p.screenshot({
    path: join(output, "mobile-dashboard.png"),
    fullPage: true,
  });
  const secondOrg = await json(
    owner.c,
    "/organizations",
    {
      name: "Fictional Second Stage Nine Ltd",
      registrationNumber: "STAGE9-ORG-002",
    },
    "POST",
    201,
  );
  await owner.p.reload();
  await owner.p.getByLabel("Current organization").selectOption(secondOrg.id);
  await expect(owner.p).toHaveURL(
    f.origin + "/organizations/dashboard?organization=" + secondOrg.id,
  );
  await noAlert(owner.p);
  expect(new URL(owner.p.url()).searchParams.has("id")).toBe(false);
  checks++;
  const joinRequest = await json(
    stranger.c,
    "/organizations/join-requests",
    { registrationNumber: org.registrationNumber },
    "POST",
    201,
  );
  await json(
    owner.c,
    "/organizations/" + org.id + "/memberships/" + joinRequest.id,
    { role: "Read-Only Viewer", status: "ACTIVE" },
    "PATCH",
  );
  await json(stranger.c, "/me", undefined, "GET", 401);
  await login(stranger.p, "organizations", f.identities.stranger.email);
  await stranger.p.goto("/organizations/applications?organization=" + org.id);
  await expect(
    stranger.p.getByRole("heading", {
      name: "Registration applications",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    stranger.p.getByRole("button", {
      name: "Start registration application",
      exact: true,
    }),
  ).toHaveCount(0);
  await noAlert(stranger.p);
  await json(
    stranger.c,
    "/organizations/" + org.id + "/registrations",
    {},
    "POST",
    403,
  );
  checks++;
  await owner.p.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(
    owner.p.getByRole("button", { name: "Sign in", exact: true }),
  ).toBeVisible();
  await json(owner.c, "/me", undefined, "GET", 401);
  await login(owner.p, "organizations", f.identities.owner.email);
  expect((await json(owner.c, "/registrations/" + appId)).status).toBe(
    "APPROVED",
  );
  expect(errors).toEqual([]);
  console.info(
    "Stage 9: " +
      checks +
      " API/browser assertions passed; screenshots saved under frontend/.local/stage9.",
  );
} catch (e) {
  for (let i = 0; i < contexts.length; i++) {
    const pages = contexts[i].pages();
    for (let n = 0; n < pages.length; n++)
      await pages[n]
        .screenshot({
          path: join(output, `failure-${i}-${n}.png`),
          fullPage: true,
        })
        .catch(() => {});
  }
  throw e;
} finally {
  await browser.close();
}
