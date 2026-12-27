import { expect } from "@playwright/test";
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
const require = createRequire(import.meta.url);

export async function acceptance({
  owner,
  staff,
  citizen,
  stranger,
  org,
  appId,
  complaintId,
  goto,
  json,
  fixture,
}) {
  const output = resolve(".local/stage10");
  await mkdir(output, { recursive: true });
  const checks = [];
  const audits = [];
  const check = (name) => checks.push(name);
  async function audit(p, name) {
    await p.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    const result = await p.evaluate(async () => {
      const { violations, incomplete } = await window.axe.run(document, {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
        },
      });
      const project = (issue) => ({
        id: issue.id,
        impact: issue.impact,
        help: issue.help,
        nodes: issue.nodes.map((node) => ({
          target: node.target,
          failureSummary: node.failureSummary,
        })),
      });
      return {
        violations: violations.map(project),
        incomplete: incomplete.map(project),
      };
    });
    audits.push({ page: name, ...result });
    await writeFile(
      join(output, "accessibility.json"),
      JSON.stringify(audits, null, 2),
    );
  }
  try {
    await owner.p.setViewportSize({ width: 1280, height: 900 });
    await goto(owner.p, "/organizations/dashboard?organization=" + org.id);
    await audit(owner.p, "organization-dashboard");
    await goto(staff.p, "/admin/applications/review?id=" + appId);
    await audit(staff.p, "staff-registration-review");
    const decisionButton = staff.p.getByRole("button", {
      name: /Proceed to Decision Summary/,
    });
    await decisionButton.focus();
    await staff.p.keyboard.press("Enter");
    const dialog = staff.p.getByRole("dialog");
    const firstControl = dialog.locator("input,select,textarea,button").first();
    await expect(firstControl).toBeFocused();
    await staff.p.keyboard.press("Shift+Tab");
    await expect(
      dialog.getByRole("button", { name: "Record decision" }),
    ).toBeFocused();
    await staff.p.keyboard.press("Tab");
    await expect(firstControl).toBeFocused();
    await audit(staff.p, "staff-decision-dialog");
    await staff.p.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(decisionButton).toBeFocused();
    check(
      "Original decision dialog keyboard entry, focus loop, Escape and focus restoration",
    );
    await goto(
      citizen.p,
      "/citizens/complaints/new/complainant?id=" + complaintId,
    );
    await audit(citizen.p, "citizen-complainant");
    const publicPage = await stranger.c.newPage();
    await goto(publicPage, "/contact");
    await audit(publicPage, "public-contact");
    await goto(publicPage, "/citizens/login");
    await audit(publicPage, "citizen-login");
    check("Six original-screen WCAG rule audits recorded");
    for (const decision of ["REJECTED", "APPROVED"]) {
      await goto(owner.p, "/organizations/dashboard?organization=" + org.id);
      await owner.p
        .getByRole("link", { name: "Request amendment →", exact: true })
        .click();
      const request = owner.p.getByRole("dialog", {
        name: "Request organization amendment",
      });
      await request.locator("select").selectOption("city");
      await request
        .getByLabel("Proposed value", { exact: true })
        .fill("Fictional " + decision + " City");
      await request
        .getByLabel("Reason for amendment", { exact: true })
        .fill("University acceptance correction request.");
      await request
        .getByRole("button", { name: "Submit amendment", exact: true })
        .click();
      await expect(owner.p.locator("[data-api-notice]")).toContainText(
        "submitted for DPA review",
      );
      const amendment = (
        await json(owner.c, "/organizations/" + org.id + "/amendments")
      ).amendments[0];
      await goto(staff.p, "/admin/organizations/amendments?id=" + amendment.id);
      await staff.p
        .getByRole("button", {
          name:
            decision === "APPROVED" ? "Approve Amendment" : "Reject Amendment",
          exact: true,
        })
        .click();
      const review = staff.p.getByRole("dialog");
      const notes =
        decision === "APPROVED"
          ? "City correction supported by reviewed evidence."
          : "City correction not supported; please supply evidence.";
      await review.getByLabel("Decision notes", { exact: true }).fill(notes);
      await review
        .getByRole("button", {
          name:
            decision === "APPROVED" ? "Approve amendment" : "Reject amendment",
          exact: true,
        })
        .click();
      await expect(review).toHaveCount(0);
      await goto(
        owner.p,
        "/organizations/settings/profile?organization=" + org.id,
      );
      await expect(owner.p.locator("[data-api-notice]")).toContainText(
        decision,
      );
      await expect(owner.p.locator("[data-api-notice]")).toContainText(notes);
      const current = await json(owner.c, "/organizations/" + org.id);
      if (decision === "APPROVED")
        expect(current.city).toBe("Fictional APPROVED City");
      else expect(current.city).not.toBe("Fictional REJECTED City");
    }
    check(
      "Original amendment request, reasoned rejection/approval, unchanged rejected profile and visible decision reasons",
    );
    await goto(
      staff.p,
      "/admin/organizations/amendments?id=00000000-0000-4000-8000-000000000000",
    );
    await expect(
      staff.p.getByRole("heading", {
        name: "No amendment selected",
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      staff.p.getByRole("button", { name: "Approve Amendment", exact: true }),
    ).toBeDisabled();

    const initialStaff = await json(staff.c, "/staff/users");
    expect(
      initialStaff.users.some(
        (user) => user.email === fixture.identities.staff.email,
      ),
    ).toBe(true);
    for (const key of ["owner", "citizen", "stranger"])
      expect(
        initialStaff.users.some(
          (user) => user.email === fixture.identities[key].email,
        ),
      ).toBe(false);
    await goto(staff.p, "/admin/users");
    await expect(staff.p.locator("main table").first()).toContainText(
      "Fictional staff",
    );
    await expect(staff.p.locator("main table").first()).toContainText(
      "Super Admin",
    );
    await goto(staff.p, "/admin/users/new");
    await staff.p
      .getByLabel("Full Name", { exact: true })
      .fill("Fictional Internal Officer");
    const staffEmail = "internal-" + Date.now() + "@stage10.dpms.example";
    await staff.p
      .getByLabel("Official Work Email", { exact: true })
      .fill(staffEmail);
    await staff.p
      .locator("main select")
      .first()
      .selectOption({ label: "DPA Officer" });
    await staff.p.getByRole("button", { name: "Create Staff Account" }).click();
    await expect(
      staff.p.locator('[data-api-notice][role="status"]'),
    ).toContainText("Verification and password-setup links");
    const afterCreate = await json(staff.c, "/staff/users");
    const internal = afterCreate.users.find(
      (user) => user.email === staffEmail,
    );
    expect(internal.name).toBe("Fictional Internal Officer");
    expect(internal.status).toBe("PENDING_VERIFICATION");
    expect(internal.emailVerified).toBe(false);
    expect(internal.roles.map((role) => role.name)).toEqual(["DPA Officer"]);
    expect(internal).not.toHaveProperty("password");
    const roles = (await json(staff.c, "/access/roles")).roles;
    await json(
      citizen.c,
      "/staff/users",
      {
        name: "Forbidden Staff",
        email: "forbidden@stage10.dpms.example",
        roleId: internal.roles[0].id,
        department: "Tests",
      },
      403,
    );
    await json(
      staff.c,
      "/staff/users",
      {
        name: "Wrong Role",
        email: "wrong-role@stage10.dpms.example",
        roleId: roles.find((role) => role.name === "Citizen").id,
        department: "Tests",
      },
      400,
    );
    await json(
      staff.c,
      "/access/users/" + internal.id + "/roles",
      { roleId: roles.find((role) => role.name === "Admin").id },
      204,
    );
    await goto(staff.p, "/admin/users");
    const internalRow = staff.p.locator(
      "tr[data-api-id='" + internal.id + "']",
    );
    await expect(internalRow).toContainText("Fictional Internal Officer");
    await expect(internalRow).toContainText("DPA Officer");
    await expect(internalRow).toContainText("Admin");
    await internalRow.focus();
    await staff.p.keyboard.press("Enter");
    await expect(
      staff.p.getByRole("dialog", { name: "Grant staff role" }),
    ).toBeVisible();
    await staff.p.keyboard.press("Escape");
    check(
      "Staff-only list, original staff creation, pending verification, role grants and unauthorized creation denial",
    );

    const brokenDashboard = "**/api/organizations/" + org.id + "/dashboard";
    await owner.p.route(brokenDashboard, (route) =>
      route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ error: "TEMPORARY_UNAVAILABLE" }),
      }),
    );
    await goto(owner.p, "/organizations/dashboard?organization=" + org.id);
    await expect(
      owner.p.locator('[data-api-notice][role="alert"]'),
    ).toContainText(/temporarily unavailable/i);
    await owner.p.unroute(brokenDashboard);
    await owner.p.reload({ waitUntil: "domcontentloaded" });
    await expect(owner.p.getByText("APPROVED", { exact: true })).toBeVisible();
    await expect(
      owner.p.locator('[data-api-notice][role="alert"]'),
    ).toHaveCount(0);
    check("Dashboard service failure and reload recovery");

    const draftPath = "/complaints/" + complaintId;
    const before = await json(citizen.c, draftPath);
    const name = citizen.p.locator('[data-api-field="complainantName"]');
    await name.fill("Fictional Recovered Stage Ten Citizen");
    const draftRoute = "**/api" + draftPath + "/draft";
    await citizen.p.route(draftRoute, (route) => route.abort("failed"));
    const save = citizen.p.locator(
      'main a[href*="complaints/new/organization"]',
    );
    await save.click();
    await expect(
      citizen.p.locator('[data-api-notice][role="alert"]'),
    ).toContainText(/connection|reached/i);
    await expect(name).toHaveValue("Fictional Recovered Stage Ten Citizen");
    expect((await json(citizen.c, draftPath)).revision).toBe(before.revision);
    await citizen.p.unroute(draftRoute);
    await save.click();
    await expect(citizen.p).toHaveURL(/complaints\/new\/organization/);
    const saved = await json(citizen.c, draftPath);
    expect(saved.draft.complainantName).toBe(
      "Fictional Recovered Stage Ten Citizen",
    );
    check(
      "Failed draft write preserves inputs and explicit retry persists once",
    );

    const attempts = await Promise.all(
      ["First", "Second"].map((value) =>
        citizen.c.request.patch("/api" + draftPath + "/draft", {
          headers: { Origin: fixture.origin },
          data: {
            expectedRevision: saved.revision,
            draft: {
              ...saved.draft,
              complainantLocation: "Fictional " + value + " District",
            },
            replace: true,
          },
        }),
      ),
    );
    expect(attempts.map((response) => response.status()).sort()).toEqual([
      200, 409,
    ]);
    const winner = await json(citizen.c, draftPath);
    expect(winner.revision).toBe(saved.revision + 1);
    expect(["Fictional First District", "Fictional Second District"]).toContain(
      winner.draft.complainantLocation,
    );
    check(
      "Concurrent cookie-authenticated edits accept one revision and reject stale overwrite",
    );

    const application = await json(owner.c, "/registrations/" + appId);
    expect(application.documents.length).toBeGreaterThan(0);
    const docId = application.documents[0].id;
    expect(
      (
        await owner.c.request.get("/api/documents/" + docId + "/content")
      ).status(),
    ).toBe(200);
    expect(
      (
        await stranger.c.request.get("/api/documents/" + docId + "/content")
      ).status(),
    ).toBe(404);
    check(
      "Original upload bytes remain owner-readable and inaccessible to another account",
    );

    const capabilities = await json(owner.c, "/finance/capabilities");
    expect(capabilities.paymentsEnabled).toBe(false);
    check("Real payment provider remains disabled");

    const policy = fixture.projectPolicy;
    expect(policy.scope).toBe("UNIVERSITY_PROJECT_ONLY");
    const created = await json(
      owner.c,
      "/organizations/" + org.id + "/privacy-policies",
      { title: policy.title, version: "1.0", body: policy.privacyText },
      201,
    );
    await json(owner.c, "/privacy-policies/" + created.id + "/publish", {
      expectedRevision: created.revision,
    });
    const published = await json(
      stranger.c,
      "/public/privacy-policies/" + created.id,
    );
    expect(published.body).toBe(policy.privacyText);
    expect(published).not.toHaveProperty("publishedById");
    check(
      "User-authorized university privacy policy published and public projection verified",
    );

    const storage = await owner.p.evaluate(() => ({
      local: Object.keys(localStorage),
      session: Object.keys(sessionStorage),
    }));
    expect(
      [...storage.local, ...storage.session].filter((key) =>
        /token|password|secret|draft/i.test(key),
      ),
    ).toEqual([]);
    check(
      "No authentication secrets or business drafts in browser storage keys",
    );
    const blockers = audits.flatMap((audit) =>
      audit.violations
        .filter((issue) => ["critical", "serious"].includes(issue.impact))
        .map((issue) => ({ page: audit.page, ...issue })),
    );
    await writeFile(
      join(output, "browser-acceptance.json"),
      JSON.stringify(
        {
          checkedAt: new Date().toISOString(),
          checks,
          accessibilityBlockers: blockers,
          scope:
            "Original screen acceptance; automated checks are not full WCAG conformance or human sign-off",
        },
        null,
        2,
      ),
    );
    expect(
      blockers,
      "Serious/critical accessibility violations; see accessibility.json",
    ).toEqual([]);
    console.info(
      `Stage 10: ${checks.length} additional acceptance scenarios passed; six accessibility audits recorded.`,
    );
  } catch (error) {
    await writeFile(
      join(output, "browser-failure.json"),
      JSON.stringify(
        { checks, message: error.message, accessibility: audits },
        null,
        2,
      ),
    );
    throw error;
  }
}
