import { chromium, expect } from "@playwright/test";
import { readFile, readdir, mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createHmac } from "node:crypto";
const f = JSON.parse(process.env.STAGE9_FIXTURES ?? "null");
if (!f || f.origin !== "http://localhost:3119")
  throw new Error("Run through the isolated backend runner");
const output = resolve(".local/original-design");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: "msedge", headless: true }),
  contexts = [],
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
  const h = createHmac("sha1", Buffer.from(bytes)).update(counter).digest(),
    off = h.at(-1) & 15;
  return String((h.readUInt32BE(off) & 0x7fffffff) % 1000000).padStart(6, "0");
}
async function context() {
  const c = await browser.newContext({ baseURL: f.origin }),
    p = await c.newPage();
  contexts.push(c);
  p.on("pageerror", (e) => errors.push(e.message));
  return { c, p };
}
async function goto(p, path) {
  await p.goto(path, { waitUntil: "domcontentloaded" });
  await expect(p.locator("[data-original-api]")).toHaveCSS(
    "visibility",
    "visible",
  );
}
async function json(
  c,
  path,
  body,
  status = 200,
  method = body === undefined ? "GET" : "POST",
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
async function clean(p) {
  await expect(p.locator('main [data-api-notice][role="alert"]')).toHaveCount(
    0,
  );
  checks++;
}
async function login(p, portal, email, password = f.password) {
  await goto(p, "/" + portal + "/login");
  const form = p.locator("main form").first();
  await form
    .locator("input[type=email],input[autocomplete=username],input[type=text]")
    .first()
    .fill(email);
  await form.locator("input[type=password]").first().fill(password);
  await form.locator("button[type=submit]").click();
  await expect(p).toHaveURL(
    new RegExp("/" + portal + "/(dashboard|setup|two-factor)"),
  );
  checks++;
}
async function fill(p, values, partial = false) {
  for (const [name, value] of Object.entries(values)) {
    const el = p.locator('[data-api-field="' + name + '"]');
    if (partial && !(await el.count())) continue;
    await expect(el).toHaveCount(1);
    const type = await el.getAttribute("type"),
      tag = await el.evaluate((n) => n.tagName);
    if (type === "checkbox") await el.setChecked(value === true);
    else if (tag === "SELECT") await el.selectOption(String(value));
    else await el.fill(value === null ? "" : String(value));
  }
}
async function link(email, needle) {
  for (let n = 0; n < 40; n++) {
    let names = [];
    try {
      names = await readdir(join(f.root, "auth-mail"));
    } catch {}
    for (const file of names.reverse()) {
      const m = JSON.parse(
        await readFile(join(f.root, "auth-mail", file), "utf8"),
      );
      if (m.to === email && m.subject.toLowerCase().includes(needle)) {
        const match = m.text.match(/https?:\/\/[^\s]+/);
        if (match) return match[0];
      }
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("Fixture mail missing");
}
try {
  const pub = await context();
  await goto(pub.p, "/");
  await expect(pub.p.locator("header").first()).toHaveClass(/sticky/);
  await expect(
    pub.p.getByText("Understanding Personal Data Protection", { exact: true }),
  ).toBeVisible();
  await expect(pub.p.locator('[data-original-api="introduction"]')).toHaveCSS(
    "visibility",
    "visible",
  );
  await clean(pub.p);
  await pub.p.screenshot({
    path: join(output, "original-home.png"),
    fullPage: true,
  });
  await goto(pub.p, "/contact");
  const contact = pub.p.locator("main form");
  const contactFields = contact.locator(
    "input:not([type=checkbox]),select,textarea",
  );
  for (let i = 0; i < (await contactFields.count()); i++) {
    const el = contactFields.nth(i),
      type = await el.getAttribute("type"),
      tag = await el.evaluate((n) => n.tagName);
    if (tag === "SELECT") {
      await el.selectOption({ index: 1 });
    } else
      await el.fill(
        type === "email"
          ? "public@original.dpms.example"
          : type === "tel"
            ? "+252610000001"
            : tag === "TEXTAREA"
              ? "Fictional enquiry through the original contact screen."
              : i === 0
                ? "Fictional Original Visitor"
                : "Original design enquiry",
      );
  }
  await contact.locator("button[type=submit]").click();
  await expect(pub.p.locator("[data-api-notice]")).toContainText(
    "Enquiry received",
  );
  await clean(pub.p);
  await goto(pub.p, "/verify-certificate");
  await pub.p.locator("#cert-input").fill("DPA-NOT-A-CERTIFICATE");
  await pub.p.locator("#verify-form").locator("button[type=submit]").click();
  await expect(pub.p.locator("[data-api-notice][role=alert]")).toBeVisible();
  checks++;
  const signup = await context(),
    email = "signup@original.dpms.example";
  await goto(signup.p, "/citizens/register");
  await signup.p.locator("#reg-name").fill("Fictional Original Citizen");
  await signup.p.locator("#reg-email").fill(email);
  await signup.p.locator("#reg-password").fill(f.password);
  await signup.p.locator("#reg-confirm").fill(f.password);
  await signup.p.locator("#reg-ack").check();
  await signup.p.locator("#reg-form").locator("button[type=submit]").click();
  await expect(signup.p.locator("[data-api-notice]")).toContainText(
    "Account created",
  );
  await signup.p.goto(await link(email, "verify"), {
    waitUntil: "domcontentloaded",
  });
  await login(signup.p, "citizens", email);
  await json(signup.c, "/auth/sign-out", {});
  await signup.p.goto("/forgot-password?portal=citizen", {
    waitUntil: "domcontentloaded",
  });
  await signup.p.locator("input[name=email]").fill(email);
  await signup.p.getByRole("button", { name: "Request Recovery Link" }).click();
  await expect(
    signup.p.getByRole("heading", { name: "Check Your Email" }),
  ).toBeVisible();
  await signup.p.goto(await link(email, "reset"), {
    waitUntil: "domcontentloaded",
  });
  await signup.p.locator("input[name=password]").fill(f.password + "New");
  await signup.p.locator("input[name=confirm]").fill(f.password + "New");
  await signup.p.getByRole("button", { name: "Reset Password" }).click();
  await expect(
    signup.p.getByText("Your password has been updated.", { exact: true }),
  ).toBeVisible();
  await login(signup.p, "citizens", email, f.password + "New");
  const owner = await context();
  await login(owner.p, "organizations", f.identities.owner.email);
  await expect(owner.p).toHaveURL(/\/organizations\/setup/);
  const setup = owner.p.locator("#setup-new-form form");
  await setup
    .locator("input[type=text]")
    .nth(0)
    .fill("Fictional Original Design Ltd");
  await setup.locator("input[type=text]").nth(1).fill("ORIGINAL-ORG-001");
  await setup.locator("button[type=submit]").click();
  await expect(owner.p).toHaveURL(/\/organizations\/registration\?/);
  const memberships = await json(owner.c, "/organizations"),
    org = memberships.memberships[0].organization;
  await expect(owner.p.locator(".organizations-portal")).toBeVisible();
  await clean(owner.p);
  const start = owner.p
    .locator('main a[href*="registration/wizard/1"],main button')
    .filter({ hasText: /Start|Begin/i })
    .first();
  await start.click();
  await expect(owner.p).toHaveURL(/registration\/wizard\/1/);
  await expect(
    owner.p.getByRole("heading", {
      name: "Organization Registration Application",
      exact: true,
    }),
  ).toBeVisible();
  let appId = new URL(owner.p.url()).searchParams.get("id"),
    form = {
      ...f.registration,
      organizationName: org.name,
      registrationNumber: org.registrationNumber,
    };
  for (let step = 1; step <= 4; step++) {
    if (step === 1) {
      await goto(owner.p, "/organizations/dashboard?organization=" + org.id);
      await owner.p
        .getByRole("link", { name: "Edit draft →", exact: true })
        .click();
      await expect(owner.p).toHaveURL(/registration\/wizard\/1/);
      await expect(
        owner.p.locator('[data-api-field="organizationName"]'),
      ).toBeVisible();
    }
    if (step === 4) {
      await owner.p.locator('input[name="dp-role"]').nth(0).check();
      await owner.p.locator('input[name="handles-pi"]').nth(0).check();
    }
    await fill(owner.p, form, true);
    await owner.p.locator('[data-org-click="nextStep()"]', {}).click();
    await expect(owner.p).toHaveURL(
      new RegExp("registration/wizard/" + (step + 1)),
    );
    await expect(
      owner.p.getByRole("heading", {
        name: new RegExp("Step " + (step + 1) + ":"),
      }),
    ).toBeVisible();
    await clean(owner.p);
  }
  const uploadButtons = owner.p.getByRole("button", {
    name: "Replace",
    exact: true,
  });
  expect(await uploadButtons.count()).toBeGreaterThanOrEqual(2);
  for (let i = 0; i < 2; i++) {
    const chooser = owner.p.waitForEvent("filechooser");
    await uploadButtons.nth(i).click();
    await (
      await chooser
    ).setFiles({
      name: (i ? "operating-license" : "registration-certificate") + ".pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.7\nOriginal design fixture\n%%EOF"),
    });
    await expect(owner.p.locator("[data-api-notice]")).toContainText(
      "Uploaded",
    );
    await clean(owner.p);
  }
  await owner.p.locator('[data-org-click="nextStep()"]', {}).click();
  await expect(owner.p).toHaveURL(/registration\/wizard\/6/);
  await expect(owner.p.getByRole("heading", { name: /Step 6:/ })).toBeVisible();
  await fill(owner.p, form, true);
  await owner.p.locator("#review-btn").click();
  await expect(owner.p).toHaveURL(/registration\/review/);
  await owner.p.getByRole("button", { name: /Submit Application/ }).click();
  await expect(owner.p).toHaveURL(/state=submitted/);
  expect((await json(owner.c, "/registrations/" + appId)).status).toBe(
    "SUBMITTED",
  );
  await owner.p.reload({ waitUntil: "domcontentloaded" });
  await expect(owner.p.locator("[data-original-api]")).toHaveCSS(
    "visibility",
    "visible",
  );
  await clean(owner.p);
  await owner.p.screenshot({
    path: join(output, "original-registration.png"),
    fullPage: true,
  });
  const staff = await context();
  await login(staff.p, "admin", f.identities.staff.email);
  await expect(staff.p).toHaveURL(/two-factor/);
  const factorForm = staff.p.locator("main form");
  await factorForm.getByLabel("Current password").fill(f.password);
  await factorForm.locator("button[type=submit]").click();
  const description = await factorForm
      .locator("[data-api-factor]")
      .textContent(),
    secret = description.match(/Authenticator setup key: ([A-Z2-7]+)/)[1];
  await factorForm.getByLabel("Authenticator code").fill("abcde-fghij");
  await factorForm.locator("button[type=submit]").click();
  await expect(
    staff.p.locator('[data-api-notice][role="alert"]'),
  ).toContainText("six-digit code from your authenticator app");
  await expect(factorForm.locator("[data-api-factor]")).toHaveText(description);
  const refreshed = staff.p.waitForResponse((response) =>
    response.url().endsWith("/api/me"),
  );
  await staff.p.evaluate(() => window.dispatchEvent(new Event("focus")));
  await refreshed;
  await expect(factorForm.getByLabel("Authenticator code")).toHaveAttribute(
    "type",
    "text",
  );
  await expect(factorForm.locator("[data-api-factor]")).toHaveText(description);
  await factorForm.getByLabel("Authenticator code").fill(totp(secret));
  await factorForm.locator("button[type=submit]").click();
  await expect(staff.p).toHaveURL(/admin\/dashboard/);
  await goto(staff.p, "/admin/applications");
  await expect(staff.p.locator(".admin-portal aside").first()).toHaveClass(
    /w-\[260px\]/,
  );
  await expect(
    staff.p.getByRole("link", {
      name: "Organization Submission Approval",
      exact: true,
    }),
  ).toBeVisible();
  await clean(staff.p);
  await goto(staff.p, "/admin/applications/review?id=" + appId);
  const legalField = staff.p.locator(
    '[data-api-review-field="Legal Organization Name"]',
  );
  await legalField.getByRole("button", { name: "Flag", exact: true }).click();
  await staff.p
    .getByRole("dialog")
    .getByLabel("Review reason")
    .fill("Check the legal name against the registration document.");
  await staff.p
    .getByRole("dialog")
    .getByRole("button", { name: "Save field review" })
    .click();
  await expect(
    legalField.getByRole("button", { name: "Flagged", exact: true }),
  ).toBeVisible();
  await staff.p.reload({ waitUntil: "domcontentloaded" });
  await expect(
    legalField.getByRole("button", { name: "Flagged", exact: true }),
  ).toBeVisible();
  await legalField.getByRole("button", { name: "Verify", exact: true }).click();
  await staff.p
    .getByRole("dialog")
    .getByLabel("Review reason")
    .fill("Legal name checked against the uploaded registration certificate.");
  await staff.p
    .getByRole("dialog")
    .getByRole("button", { name: "Save field review" })
    .click();
  await expect(
    legalField.getByRole("button", { name: "Verified", exact: true }),
  ).toBeVisible();
  checks += 3;
  await staff.p
    .getByRole("button", { name: /Proceed to Decision Summary/ })
    .click();
  const decision = staff.p.getByRole("dialog");
  await decision
    .getByLabel("Assign this application to me for independent review.")
    .check();
  await decision
    .getByLabel("Decision notes")
    .fill("Original design integration review; required files checked.");
  await decision
    .getByLabel("I reviewed the required documents and they are complete.")
    .check();
  await decision.getByRole("button", { name: "Record decision" }).click();
  await expect(decision).toHaveCount(0);
  expect((await json(staff.c, "/registrations/" + appId)).status).toBe(
    "APPROVED",
  );
  await clean(staff.p);
  await staff.p.screenshot({
    path: join(output, "original-staff.png"),
    fullPage: true,
  });
  await goto(
    owner.p,
    "/organizations/registration/status?id=" +
      appId +
      "&organization=" +
      org.id,
  );
  await clean(owner.p);
  expect((await json(owner.c, "/registrations/" + appId)).status).toBe(
    "APPROVED",
  );
  const stranger = await context();
  await login(stranger.p, "organizations", f.identities.stranger.email);
  await json(stranger.c, "/registrations/" + appId, undefined, 404);
  await json(stranger.c, "/staff/users", undefined, 403);
  const citizen = await context();
  await login(citizen.p, "citizens", f.identities.citizen.email);
  await goto(citizen.p, "/citizens/complaints/new");
  const begin = citizen.p
    .locator('main a[href*="complaints/new/complainant"],main button')
    .filter({ hasText: /Start|Begin|Continue/ })
    .first();
  await begin.click();
  await expect(citizen.p).toHaveURL(/complaints\/new\/complainant/);
  await expect(
    citizen.p.locator('[data-api-field="complainantName"]'),
  ).toBeVisible();
  await fill(citizen.p, {
    complainantName: "Fictional Saved Original Citizen",
    complainantEmail: f.identities.citizen.email,
    complainantLocation: "Fictional District",
  });
  await citizen.p
    .locator('input[name="contact-method"][value="Email"]')
    .check();
  await citizen.p.locator('input[name="on-behalf"][value="No"]').check();
  await citizen.p
    .locator('main a[href*="complaints/new/organization"]')
    .click();
  await expect(citizen.p).toHaveURL(/complaints\/new\/organization/);
  const complaintId = new URL(citizen.p.url()).searchParams.get("id");
  expect(
    (await json(citizen.c, "/complaints/" + complaintId)).draft.complainantName,
  ).toBe("Fictional Saved Original Citizen");
  await goto(
    citizen.p,
    "/citizens/complaints/new/complainant?id=" + complaintId,
  );
  await expect(
    citizen.p.locator('[data-api-field="complainantName"]'),
  ).toHaveValue("Fictional Saved Original Citizen");
  await clean(citizen.p);
  await citizen.p.screenshot({
    path: join(output, "original-citizen.png"),
    fullPage: true,
  });
  const q = await json(
    staff.c,
    "/staff/questionnaires",
    { code: "ORIGINAL_NINE", title: "Original Screen Questionnaire" },
    201,
  );
  const definitions = [
    {
      code: "YES",
      text: "Original privacy lead appointed?",
      type: "YES_NO",
      required: true,
    },
    {
      code: "ONE",
      text: "Original delivery channel",
      type: "SINGLE_CHOICE",
      required: true,
      options: [
        { value: "EMAIL", label: "Email" },
        { value: "POST", label: "Post" },
      ],
    },
    {
      code: "MANY",
      text: "Original controls",
      type: "MULTIPLE_CHOICE",
      required: true,
      options: [
        { value: "ACCESS", label: "Access control" },
        { value: "BACKUP", label: "Backups" },
      ],
    },
    {
      code: "SHORT",
      text: "Original lead name",
      type: "SHORT_TEXT",
      required: true,
    },
    {
      code: "NUM",
      text: "Original employee count",
      type: "NUMBER",
      required: true,
    },
    {
      code: "LONG",
      text: "Original control description",
      type: "LONG_TEXT",
      required: true,
    },
    { code: "FILE", text: "Original evidence", type: "FILE", required: true },
  ];
  await json(
    staff.c,
    "/staff/questionnaire-versions/" + q.versionId,
    {
      expectedRevision: q.revision,
      title: "Original Screen Questionnaire",
      questions: definitions,
    },
    200,
    "PATCH",
  );
  const version = await json(
    staff.c,
    "/staff/questionnaire-versions/" + q.versionId,
  );
  await json(
    staff.c,
    "/staff/questionnaire-versions/" + q.versionId + "/publish",
    { expectedRevision: version.revision },
  );
  const submission = await json(
    owner.c,
    "/organizations/" + org.id + "/compliance-submissions",
    { versionId: q.versionId, period: "2026" },
    201,
  );
  await goto(
    owner.p,
    "/organizations/compliance/questionnaire?id=" +
      submission.id +
      "&organization=" +
      org.id,
  );
  await owner.p.locator('[data-api-type="YES_NO"] input[value=true]').check();
  await owner.p
    .locator('[data-api-type="SINGLE_CHOICE"] input[value=EMAIL]')
    .check();
  await owner.p
    .locator('[data-api-type="MULTIPLE_CHOICE"] input[value=ACCESS]')
    .check();
  await owner.p
    .getByLabel("Original lead name", { exact: true })
    .fill("Fictional Lead");
  await owner.p
    .getByLabel("Original employee count", { exact: true })
    .fill("100.1250");
  await owner.p
    .getByLabel("Original control description", { exact: true })
    .fill("Restricted access under a reviewed privacy process.");
  const fileBlock = owner.p.locator('[data-api-type="FILE"]'),
    choose = owner.p.waitForEvent("filechooser");
  await fileBlock.getByRole("button", { name: "Replace File" }).click();
  await (
    await choose
  ).setFiles({
    name: "original-evidence.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.7\nOriginal compliance\n%%EOF"),
  });
  await expect(owner.p.locator("[data-api-notice]")).toContainText("Uploaded");
  await owner.p
    .getByRole("button", { name: /Submit Compliance Response/ })
    .click();
  await expect
    .poll(
      async () =>
        (await json(owner.c, "/compliance-submissions/" + submission.id))
          .status,
    )
    .toBe("SUBMITTED");
  await clean(owner.p);
  await owner.p.screenshot({
    path: join(output, "original-compliance.png"),
    fullPage: true,
  });
  await owner.p.setViewportSize({ width: 390, height: 844 });
  await goto(owner.p, "/organizations/dashboard?organization=" + org.id);
  await expect(owner.p.locator(".organizations-portal")).toBeVisible();
  await expect(owner.p.getByText("Sample Data", { exact: true })).toHaveCount(
    0,
  );
  await expect(
    owner.p.getByText("Annual fee invoice", { exact: false }),
  ).toHaveCount(0);
  await expect(owner.p.getByText("APPROVED", { exact: true })).toBeVisible();
  await expect(
    owner.p.getByText("Fictional Saved Original Citizen", { exact: true }),
  ).toHaveCount(0);
  checks += 4;
  await owner.p.screenshot({
    path: join(output, "original-mobile.png"),
    fullPage: true,
  });
  await clean(owner.p);
  if (process.env.RUN_STAGE10_ACCEPTANCE === "true") {
    const { acceptance } = await import("./acceptance-browser.mjs");
    await acceptance({
      owner,
      staff,
      citizen,
      stranger,
      org,
      appId,
      complaintId,
      goto,
      json,
      fixture: f,
    });
  }
  expect(errors).toEqual([]);
  checks++;
  console.info(
    "Original design restored: " +
      checks +
      " counted API/browser checks passed with real cookies, persistence and original portal components.",
  );
} catch (error) {
  for (let i = 0; i < contexts.length; i++)
    for (const [p, page] of contexts[i].pages().entries())
      await page
        .screenshot({
          path: join(output, `failure-${i}-${p}.png`),
          fullPage: true,
        })
        .catch(() => {});
  throw error;
} finally {
  await browser.close();
}
