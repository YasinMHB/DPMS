import { get, post, segment, query as apiQuery } from "@/services/api/client";
import { backend } from "@/services/api/backend";
import { adminSourceData } from "@/data/admin-source-data";
import {
  list,
  object,
  text,
  table,
  notice,
  detailValues,
  userIdentity,
  setText,
  words,
  normal,
} from "./dom";
import { setupDraft, mapQuestionnaire, registrationNames } from "./forms";
import type { Context } from "./types";
import { paintAdminDashboard, paintCitizenDashboard, paintLiveChrome } from "./dashboard";
import { paintReports } from "./reports";
import { paintQueue } from "./queue";
import type {
  Entity,
  Organization,
  Membership,
  Access,
  DocumentDto,
  Values,
} from "@/services/api/types";
const uuid = (v: string | null | undefined) =>
  !!v && /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(v);
export const orgBase = (c: Context) => "/organizations/" + c.organization?.id;
export const kindOf = (c: Context) =>
  c.route.startsWith("requests/") &&
  [
    "registrations",
    "complaints",
    "compliance-submissions",
    "breaches",
  ].includes(c.query.get("kind") ?? "")
    ? c.query.get("kind")
    : (c.portal === "citizens" && c.route.startsWith("complaints")) ||
        c.route.startsWith("complaints")
      ? "complaints"
      : c.route.startsWith("applications") || c.route.startsWith("registration")
        ? "registrations"
        : c.route.startsWith("breaches")
          ? "breaches"
          : c.route.startsWith("corrective")
            ? "corrective-actions"
            : c.route.startsWith("compliance") &&
                c.route !== "compliance/builder"
              ? "compliance-submissions"
              : c.route.startsWith("certificate")
                ? "certificates"
                : /^(finance|payments)/.test(c.route)
                  ? "invoices"
                  : null;
export function recordHref(c: Context, record: Entity, kind = kindOf(c)) {
  const path =
    c.portal === "admin"
      ? kind === "registrations"
        ? "/admin/applications/review"
        : kind === "complaints"
          ? "/admin/complaints/review"
          : kind === "compliance-submissions"
            ? "/admin/compliance/review"
            : kind === "certificates"
              ? "/admin/certificates/details"
              : kind === "invoices"
                ? "/admin/finance"
                : "/admin/" + kind
      : c.portal === "citizens"
        ? "/citizens/complaints/" + record.id
        : kind === "registrations"
          ? record.status === "DRAFT" ||
            record.status === "RETURNED" ||
            record.status === "MORE_INFO_REQUIRED"
            ? "/organizations/registration/wizard/1"
            : "/organizations/registration/status"
          : kind === "compliance-submissions"
            ? "/organizations/compliance/questionnaire"
            : kind === "breaches"
              ? "/organizations/breaches/details"
              : kind === "complaints"
                ? "/organizations/complaints/details"
                : kind === "invoices"
                  ? "/organizations/payments/invoice"
                  : "/organizations/" +
                    (kind === "certificates" ? "certificate" : kind);
  return (
    path +
    "?id=" +
    record.id +
    (c.organization ? "&organization=" + c.organization.id : "")
  );
}
export async function load(c: Context) {
  if (c.portal === "organizations") {
    const memberships = (
      await get<{ memberships: Membership[] }>("/organizations?limit=100")
    ).memberships.filter((m) => m.status === "ACTIVE");
    const selected =
      c.query.get("organization") ?? memberships[0]?.organization.id;
    if (selected && !memberships.some((m) => m.organization.id === selected))
      throw new Error(
        "You do not have an active membership for this organization.",
      );
    if (selected) {
      c.organization = await backend.organization(selected);
      c.query.set("organization", selected);
      const access = await get<Access>("/organizations/" + selected + "/access");
      c.permissions = access.permissions;
      c.organizationRole = access.role;
      if (c.organization.status !== "REGISTERED" &&
          !/^(registration\/|setup)/.test(c.route)) {
        const apps = list((await get<{ applications: Entity[] }>(orgBase(c) + "/registrations?limit=10")).applications);
        const app = apps[0];
        if (!app || app.status === "DRAFT") {
          c.go("/organizations/registration/wizard/1", { organization: selected, ...(app ? { id: app.id } : {}) });
        } else {
          const state = app.status === "APPROVED" || app.status === "ISSUED" ? "approved"
            : app.status === "REJECTED" ? "rejected" : app.status === "MORE_INFO_REQUIRED" || app.status === "RETURNED" ? "moreinfo"
            : app.status === "UNDER_REVIEW" ? "review" : "submitted";
          c.go("/organizations/registration/status", { organization: selected, id: app.id, state });
        }
        return;
      }
      if (c.route === "registration/status") {
        c.root.querySelectorAll<HTMLElement>("main button[data-org-click]").forEach(b => { b.hidden = true; });
        c.root.querySelectorAll("main span").forEach(el => {
          if (el.textContent?.trim() === "Preview status:") el.textContent = "Application status";
        });
      }
      const sidebar = c.root.querySelector("#org-sidebar");
      if (sidebar) {
        sidebar.querySelectorAll("strong,span").forEach(el => {
          if (el.children.length) return;
          if (words(el).startsWith("Role:")) el.textContent = "Role: " + access.role;
          if (words(el).startsWith("Reg Ref:")) el.textContent = "Reg Ref: " + (c.organization?.registrationNumber ?? "Not provided");
        });
      }
    } else if (!c.route.startsWith("setup")) {
      c.go("setup");
      return;
    }
  }
  if (!c.portal) {
    await loadPublic(c);
    return;
  }
  if (c.me) {
    const inbox = await backend.notifications();
    paintLiveChrome(c.root, inbox.unreadCount);
  }
  const notificationMenu = c.root.querySelector<HTMLElement>("#notif-menu");
  if (notificationMenu && c.me) {
    const notifications = (await backend.notifications()).notifications;
    const cards = Array.from(notificationMenu.children).slice(1);
    const template = cards[0];
    cards.forEach((card) => card.remove());
    const badge =
      notificationMenu.firstElementChild?.querySelectorAll("span")[1];
    if (badge)
      badge.textContent =
        String(notifications.filter((item) => !item.readAt).length) + " New";
    if (template) {
      const items = notifications.length
        ? notifications.slice(0, 5)
        : [{ title: "No notifications", body: "" }];
      items.forEach((item) => {
        const card = template.cloneNode(false) as HTMLElement;
        card.textContent = item.title + (item.body ? " · " + item.body : "");
        notificationMenu.append(card);
      });
    }
  }
  if (c.route === "dashboard") {
    const d = await get<Record<string, unknown>>(
      c.portal === "admin"
        ? "/staff/dashboard"
        : c.portal === "citizens"
          ? "/citizen/dashboard"
          : orgBase(c) + "/dashboard",
    );
    if (c.portal === "admin") paintAdminDashboard(c, d);
    else paintDashboard(c, d);
    if (c.portal === "organizations") await paintOrganizationDashboard(c, d);
    if (c.portal === "citizens") {
      c.rows = list(
        (await get<{ complaints: Entity[] }>("/complaints?limit=20"))
          .complaints,
      );
      table(c.root, c.rows, (r) => recordHref(c, r, "complaints"));
      await paintCitizenDashboard(c);
    }
    return;
  }
  if (c.portal === "citizens" && c.route.startsWith("organizations")) {
    const id = c.route.split("/")[1];
    if (uuid(id)) {
      c.record = await get<Entity>("/public/organizations/" + id);
      detailValues(c.root, { ...c.record, organizationName: c.record.name });
    } else {
      const result = await backend.directory(c.query.get("q") ?? "", c.page);
      c.rows = result.organizations;
      paintDirectory(c);
    }
    return;
  }
  if (c.portal === "citizens" && c.route.startsWith("privacy-policies")) {
    const result = await get<{ policies: Entity[] }>(
      "/public/privacy-policies?page=" + c.page + "&limit=20",
    );
    c.rows = result.policies;
    table(c.root, c.rows, (r) => "/citizens/privacy-policies?id=" + r.id);
    const selected = c.query.get("id");
    if (selected) {
      c.record = await get<Entity>(
        "/public/privacy-policies/" + segment(selected),
      );
      paintPolicy(c);
    }
    return;
  }
  if (c.route === "settings/notifications" || c.route === "notifications") {
    await loadNotifications(c);
    return;
  }
  if (c.route === "requests" || c.route.startsWith("requests/")) {
    await loadRequests(c);
    return;
  }
  if (c.route === "settings/users") {
    const data = await get<{ memberships: Entity[] }>(
      orgBase(c) + "/memberships?limit=100",
    );
    c.rows = data.memberships.map((m) => ({
      ...m,
      name: object(m.user).name,
      email: object(m.user).email,
    }));
    table(c.root, c.rows, (r) => "/organizations/settings/users?id=" + r.id);
    return;
  }
  if (c.route === "settings/profile" && c.organization) {
    c.record = c.organization;
    setupProfile(c);
    c.root.querySelectorAll("main dd").forEach((node, index) => {
      node.textContent =
        text(
          [
            c.organization!.name,
            c.organization!.registrationNumber,
            "Not provided",
            c.organization!.email,
          ][index],
        ) || "Not provided";
    });
    const amendments = (
      await get<{ amendments: Entity[] }>(orgBase(c) + "/amendments?limit=5")
    ).amendments;
    if (amendments[0])
      notice(
        c.root,
        text(amendments[0].reference) +
          " · " +
          text(amendments[0].status) +
          " · " +
          text(amendments[0].decisionNotes ?? amendments[0].reason),
      );
    return;
  }
  if (c.route === "profile" && c.me) {
    const fields = Array.from(
      c.root.querySelectorAll<HTMLInputElement>("main input"),
    );
    [c.me.user.name, c.me.user.email, "", ""].forEach((value, i) => {
      if (fields[i]) fields[i].value = value;
    });
    return;
  }
  if (c.portal === "admin" && c.route === "organizations") {
    c.rows = list(
      (
        await get<Record<string, unknown>>(
          apiQuery("/staff/organizations", {
            page: c.page,
            limit: 20,
            search: c.query.get("search") ?? undefined,
          }),
        )
      ).organizations,
    );
    c.rows = c.rows.map(r => ({
      ...r,
      typeSector: [r.type, r.sector].map(text).filter(Boolean).join(" · ") || "Not provided",
      dpRole: text(r.dataProtectionRole) || "Not provided",
      certificateStatus: text(r.certificateStatus) || "No certificate",
    }));
    table(c.root, c.rows, (r) => "/admin/organizations/record?id=" + r.id,
      "main table", ["name", "registrationNumber", "typeSector", "dpRole", "status", "certificateStatus"]);
    notice(
      c.root,
      "This directory includes organization accounts awaiting registration. Only submitted applications appear under Organization Submission Approval; account creation does not mean submission.",
    );
    return;
  }
  if (c.portal === "admin" && c.route === "applications") {
    await paintQueue(c);
    return;
  }
  if (c.portal === "admin" && c.route === "organizations/record") {
    const id = c.query.get("id");
    if (!id) {
      c.go("organizations");
      return;
    }
    c.record = await get<Entity>("/staff/organizations/" + segment(id));
    detailValues(c.root, { ...c.record, organizationName: c.record.name });
    if (c.record.status === "PENDING_APPROVAL")
      notice(
        c.root,
        "Organization approval requires a completed, submitted registration application. Drafts must first be submitted by the organization; review submitted applications under Organization Submission Approval.",
      );
    return;
  }
  if (c.portal === "admin" && c.route === "organizations/amendments") {
    c.rows = list(
      (
        await get<Record<string, unknown>>(
          "/staff/organization-amendments?page=" + c.page + "&limit=20",
        )
      ).amendments,
    );
    table(c.root, c.rows, (r) => "/admin/organizations/amendments?id=" + r.id);
    const selected = c.query.get("id")
      ? c.rows.find((row) => row.id === c.query.get("id"))
      : c.rows[0];
    if (!selected) {
      const heading = c.root.querySelector("main section h2");
      if (heading) heading.textContent = "No amendment selected";
      c.root
        .querySelectorAll("main section .grid > div p:not(:first-child)")
        .forEach((node) => {
          node.textContent = "—";
        });
      const badge = c.root.querySelector("main section header > span");
      if (badge) badge.textContent = "Unavailable";
      c.root
        .querySelectorAll<HTMLButtonElement>("main button")
        .forEach((button) => {
          if (/approve amendment|reject amendment/i.test(words(button)))
            button.disabled = true;
        });
      notice(c.root, "No authorized amendment request matches this selection.");
      return;
    }
    if (selected) {
      c.record = selected;
      const organization = await get<Entity>(
        "/staff/organizations/" + text(selected.organizationId),
      );
      const changes = Object.entries(object(selected.proposedChanges));
      const heading = c.root.querySelector("main section h2");
      if (heading)
        heading.textContent =
          text(organization.name) + " — Amendment " + text(selected.reference);
      const badge = c.root.querySelector("main section header > span");
      if (badge) badge.textContent = text(selected.status);
      c.root
        .querySelectorAll("main section .grid > div")
        .forEach((box, index) => {
          const paragraphs = box.querySelectorAll("p");
          paragraphs.forEach((paragraph, i) => {
            if (i > 0)
              paragraph.textContent = changes[i - 1]
                ? changes[i - 1][0] +
                  ": " +
                  (index === 1
                    ? text(changes[i - 1][1])
                    : organization.revision === selected.baseRevision
                      ? text(organization[changes[i - 1][0]])
                      : "Original value unavailable after revision change")
                : "—";
          });
        });
      if (!c.query.get("id"))
        c.dialog({
          title: "Select amendment request",
          fields: [
            {
              name: "id",
              label: "Amendment request",
              type: "select",
              required: true,
              options: c.rows.map((row) => ({
                value: row.id,
                label: text(row.reference) + " · " + text(row.status),
              })),
            },
          ],
          submit: "Open request",
          action: async (values) => {
            c.go("/admin/organizations/amendments", { id: String(values.id) });
          },
        });
      c.query.set("id", selected.id);
      notice(
        c.root,
        text(selected.reference) +
          " · " +
          text(selected.status) +
          " · Proposed: " +
          Object.entries(object(selected.proposedChanges))
            .map(([key, value]) => key + ": " + text(value))
            .join("; ") +
          " · Request reason: " +
          text(selected.reason) +
          (selected.decisionNotes
            ? " · Decision: " + text(selected.decisionNotes)
            : ""),
      );
      if (selected.status !== "SUBMITTED")
        c.root
          .querySelectorAll<HTMLButtonElement>("main button")
          .forEach((button) => {
            if (/approve amendment|reject amendment/i.test(words(button)))
              button.disabled = true;
          });
    }
    return;
  }
  if (c.portal === "admin" && c.route.startsWith("users")) {
    const title = c.root.querySelector("main h1");
    if (title) title.textContent = "Registered Users & Role Permissions";
    const nameHeader = c.root.querySelector("main table th");
    if (nameHeader) nameHeader.textContent = "Name";
    c.rows = list(
      (
        await get<Record<string, unknown>>(
          "/staff/users?page=" + c.page + "&limit=20",
        )
      ).users,
    );
    c.rows = c.rows.map((r) => ({
      ...r,
      lastActivity: text(r.lastSessionAt) || "No retained session",
      roleFamily: [...list(r.roles).map((role) =>
          role.name === "System Administrator"
            ? "Super Admin"
            : text(role.name),
        ), ...list(r.memberships).map(m => text(m.role) + " (" + text(m.status) + ")")].join(", ") || "No role assigned",
      staffAccount: list(r.roles).some(role => ["System Administrator", "Admin", "DPA Officer"].includes(text(role.name))),
    }));
    table(c.root, c.rows, (r) => "/admin/users?id=" + r.id, "main table", [
      "name",
      "email",
      "roleFamily",
      "department",
      "status",
      "lastActivity",
    ]);
    c.root.querySelectorAll("main table:first-of-type th").forEach(th => {
      if (words(th) === "Last Activity") th.textContent = "Last retained sign-in";
    });
    const roles = await get<{ roles: Entity[] }>("/access/roles");
    const staffRoles = roles.roles.filter(
      (r) => r.scope === "GLOBAL" && r.name !== "Citizen",
    );
    const matrix = c.root.querySelectorAll("main table")[1];
    if (matrix) {
      matrix.setAttribute("data-api-role-matrix", "true");
      table(
        c.root,
        staffRoles.map((role) => {
          const permissions = (role.permissions ?? []) as string[];
          const has = (...codes: string[]) =>
            codes.some((code) => permissions.includes(code))
              ? "Permitted"
              : "Not permitted";
          return {
            ...role,
            roleFamily:
              role.name === "System Administrator" ? "Super Admin" : role.name,
            review: has(
              "registrations.review",
              "complaints.review",
              "compliance.review",
            ),
            approve: has("registrations.review"),
            assign: has("registrations.review", "complaints.review"),
            reports: has("reports.read"),
            manage: has("users.manage", "access.manage", "settings.manage"),
          };
        }),
        () => "/admin/users",
        "main table[data-api-role-matrix]",
        ["roleFamily", "review", "approve", "assign", "reports", "manage"],
      );
    }
    c.root
      .querySelector("main table")
      ?.querySelectorAll<HTMLElement>("tbody tr[data-api-id]")
      .forEach((row) => {
        if (!c.rows.find(r => r.id === row.dataset.apiId)?.staffAccount) return;
        row.dataset.apiUser = "true";
        row.tabIndex = 0;
        row.setAttribute("aria-label", "Manage staff role");
        row.onkeydown = (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            row.click();
          }
        };
      });
    fillSelects(c, "role", staffRoles, "name");
    if (c.route === "users/new")
      c.root
        .querySelectorAll<HTMLInputElement>(
          "main input[type=text],main input[type=email]",
        )
        .forEach((input) => {
          input.value = "";
        });
    return;
  }
  if (c.portal === "admin" && c.route === "audit") {
    c.rows = list(
      (await get<Record<string, unknown>>("/staff/audit-logs?limit=20")).events,
    );
    c.rows = c.rows.map(r => ({ ...r, actor: text(r.actorId) || "System",
      module: text(r.entityType), record: text(r.entityId), result: "Recorded" }));
    table(c.root, c.rows, (r) => "/admin/audit?id=" + r.id, "main table",
      ["id", "actor", "action", "module", "record", "occurredAt", "result"]);
    c.root.querySelectorAll<HTMLTableCellElement>("main table tbody td").forEach(cell => {
      if (cell.cellIndex === 1) cell.querySelectorAll("span").forEach(span => span.remove());
    });
    return;
  }
  if (c.route === "compliance/builder") {
    c.rows = list(
      (
        await get<Record<string, unknown>>(
          "/staff/questionnaires?page=" + c.page + "&limit=20",
        )
      ).questionnaires,
    );
    const v = c.query.get("version");
    if (v) {
      c.record = await get<Entity>(
        "/staff/questionnaire-versions/" + segment(v),
      );
      fillDefinition(c);
    } else
      table(
        c.root,
        c.rows,
        (r) =>
          "/admin/compliance/builder?version=" +
          text(list(r.questionnaireVersion_questionnaire)[0]?.id),
      );
    return;
  }
  if (c.portal === "admin" && c.route === "reports") {
    await paintReports(c);
    return;
  }
  if (c.portal === "admin" && c.route === "settings" && c.me) {
    c.root.querySelectorAll("main section").forEach(section => {
      if (words(section.querySelector("h2")) !== "Personal Account Settings") return;
      section.querySelectorAll("div.flex.items-center.justify-between").forEach(row => {
        const spans = row.querySelectorAll("span");
        if (!spans[1]) return;
        if (words(spans[0]) === "Signed-in Officer") spans[1].textContent = c.me!.user.name;
        if (words(spans[0]) === "Two-Factor Authentication")
          spans[1].textContent = c.me!.user.twoFactorEnabled ? "Enabled" : "Not enabled";
      });
    });
    c.root.querySelectorAll("main span").forEach(span => {
      if (!span.children.length && words(span) === "Approved Policy") span.textContent = "Backend rules";
    });
    return;
  }
  if (
    c.route === "settings" ||
    c.route === "settings/security" ||
    c.route.startsWith("setup")
  )
    return;
  const kind = kindOf(c);
  if (!kind) return;
  if (kind === "invoices")
    notice(
      c.root,
      "Payments remain disabled until the provider and approved fees are confirmed.",
    );
  const id = c.query.get("id");
  if (
    kind === "certificates" &&
    c.portal === "admin" &&
    c.route === "certificates/decision"
  ) {
    if (!id) {
      c.go("applications");
      return;
    }
    c.record = await backend.registration(id);
    const eligibility = await get<Entity>(
      "/staff/registrations/" + segment(id) + "/certificate-eligibility",
    );
    notice(
      c.root,
      eligibility.eligible
        ? "Application is eligible for certificate issuance."
        : "Certificate issuance blocked: " +
            ((eligibility.blockers as string[]) ?? []).join(", "),
    );
    paintRecord(c);
    return;
  }
  const property =
    kind === "registrations"
      ? "applications"
      : kind === "compliance-submissions"
        ? "submissions"
        : kind === "corrective-actions"
          ? "actions"
          : kind;
  const base =
    c.portal === "admin"
      ? "/staff"
      : c.portal === "organizations"
        ? orgBase(c)
        : "";
  const routeId =
    c.portal === "citizens" &&
    c.route.startsWith("complaints/") &&
    !c.route.startsWith("complaints/new")
      ? c.route.split("/")[1]
      : undefined;
  if (uuid(id) || uuid(routeId)) {
    c.record = await get<Entity>("/" + kind + "/" + segment(id ?? routeId!));
  } else {
    const data = await get<Record<string, unknown>>(
      apiQuery(base + "/" + kind, { page: c.page, limit: 20 }),
    );
    c.rows = list(data[property]);
    const collection =
      /^(applications|complaints|compliance|breaches|corrective-actions|finance|payments)$/.test(
        c.route,
      ) && !(c.portal === "organizations" && c.route === "corrective-actions");
    table(c.root, c.rows, (r) => recordHref(c, r, kind));
    if (!collection) {
      const record =
        c.rows.find((r) => r.reference === routeId) ??
        c.rows.find((r) => r.status === "DRAFT") ??
        c.rows[0];
      if (record) {
        c.record = await get<Entity>("/" + kind + "/" + record.id);
        c.query.set("id", record.id);
      } else if (!/wizard|questionnaire|\/new(?:\/|$)/.test(c.route)) {
        const main = c.root.querySelector("main");
        if (main) {
          const heading = document.createElement("h1");
          heading.className = main.querySelector("h1")?.className ?? "";
          heading.textContent = kind.replaceAll("-", " ").replace(/^./, s => s.toUpperCase());
          const empty = document.createElement("p");
          empty.className = "font-body text-body-md p-4 rounded border";
          empty.setAttribute("role", "status");
          empty.textContent = "No " + kind.replaceAll("-", " ") + " are available yet.";
          main.replaceChildren(heading, empty);
        }
        return;
      }
    }
  }
  if (
    c.portal === "organizations" &&
    kind === "compliance-submissions" &&
    !c.record
  ) {
    const versions = (
      await get<{ versions: Entity[] }>(
        orgBase(c) + "/questionnaire-versions?limit=100",
      )
    ).versions;
    fillSelects(c, "questionnaire", versions, "title");
  }
  if (c.record) {
    paintRecord(c);
    setupDraft(c);
    if (c.portal === "admin" && kind === "registrations")
      await paintFieldReviews(c);
    if (
      kind === "compliance-submissions" &&
      c.portal === "organizations" &&
      c.route.includes("questionnaire")
    )
      mapQuestionnaire(c);
    await loadDocuments(c);
  }
  if (c.portal === "citizens" && c.route.endsWith("/category"))
    await loadCategories(c);
  if (c.portal === "citizens" && c.route.endsWith("/organization")) {
    c.rows = (await backend.directory()).organizations;
    paintSelection(c);
  }
}
export async function loadDocuments(c: Context) {
  const kind = kindOf(c);
  if (!kind || !c.record || kind === "certificates" || kind === "invoices")
    return;
  const path = documentPath(c);
  if (!path) return;
  try {
    c.documents = (await get<{ documents: DocumentDto[] }>(path)).documents;
    const draft = object(c.record.draft);
    c.selectedDocs = Array.isArray(draft.documentIds)
      ? (draft.documentIds as string[])
      : [];
    paintDocuments(c);
    if (c.portal === "admin" && kindOf(c) === "registrations") paintReviewDocuments(c);
  } catch (e) {
    if (c.portal === "admin" && kindOf(c) === "registrations") paintReviewDocuments(c);
    notice(c.root, e, true);
  }
}
function paintReviewDocuments(c: Context) {
  const aside = Array.from(c.root.querySelectorAll("main aside"))
    .find(el => words(el.querySelector("h2")) === "Document Review");
  if (!aside) return;
  const header = aside.querySelector("header");
  const oldList = header?.nextElementSibling;
  const preview = oldList?.nextElementSibling;
  if (!oldList || !preview) return;
  const template = oldList.firstElementChild?.cloneNode(true) as HTMLElement | undefined;
  oldList.replaceChildren();
  for (const doc of c.documents) {
    if (!template) break;
    const item = template.cloneNode(true) as HTMLElement;
    item.dataset.apiDocument = doc.id;
    const paragraphs = item.querySelectorAll("p");
    if (paragraphs[0]) paragraphs[0].textContent = doc.fileName;
    if (paragraphs[1]) paragraphs[1].textContent = doc.purpose;
    const badge = item.querySelector("span:not(.material-symbols-outlined)");
    if (badge) badge.textContent = doc.scanStatus;
    item.setAttribute("aria-label", "View file " + doc.fileName);
    oldList.append(item);
  }
  if (!oldList.children.length) oldList.textContent = "No supporting documents uploaded.";
  preview.replaceChildren();
  const message = document.createElement("p");
  message.textContent = c.documents.length ? "Select a file to download and review it." : "No document available for review.";
  preview.append(message);
  const download = header?.querySelector<HTMLButtonElement>("button");
  if (download) {
    download.disabled = !c.documents.length;
    if (c.documents[0]) download.dataset.apiDocument = c.documents[0].id;
  }
}
async function paintFieldReviews(c: Context) {
  if (!c.record) return;
  const result = await get<{ reviews: Record<string, unknown>[]; revision: number }>(
    "/staff/registrations/" + c.record.id + "/field-reviews",
  );
  c.record.revision = result.revision;
  const snapshot = object(list(c.record.versions).at(-1) ?? c.record.draft);
  const fields: Record<string, string[]> = {
    "Legal Organization Name": ["organizationName"],
    "Registration Number & Type": ["registrationNumber", "organizationType"],
    "Operating License & Dates": ["licenseNumber", "licenseIssuedAt", "licenseExpiresAt"],
    "Country / Region / District / Street": ["country", "region", "district", "streetAddress"],
    "Official Email & Phone": ["email", "phone"],
    "Main Contact Person": ["contactName", "contactPosition", "contactEmail", "contactPhone"],
    "Data Protection Registration": ["dataProtectionRole", "handlesPersonalInformation", "mainActivities"],
  };
  const states = new Map<string, string>();
  c.root.querySelectorAll<HTMLButtonElement>("main button").forEach(button => {
    if (!/^(verify|verified|flag|flagged)$/i.test(words(button))) return;
    const row = button.closest<HTMLElement>("div.flex-wrap");
    if (!row) return;
    const paragraphs = row.querySelectorAll("p");
    const original = words(paragraphs[0] ?? null);
    const label = original.startsWith("Role:") ? "Data Protection Registration" : original;
    if (!fields[label]) return;
    row.dataset.apiReviewField = label;
    if (label === "Data Protection Registration") {
      if (paragraphs[0]) paragraphs[0].textContent = "Data Protection Registration";
    }
    if (paragraphs[1]) paragraphs[1].textContent = fields[label].map(key => {
      const value = snapshot[key];
      return typeof value === "boolean" ? (value ? "Yes" : "No") : text(value);
    }).filter(Boolean).join(" · ") || "Not provided";
    const review = result.reviews.find(item => item.field === label);
    states.set(label, text(review?.status));
    const flag = /flag/i.test(words(button));
    const selected = review?.status === (flag ? "FLAGGED" : "VERIFIED");
    button.textContent = flag ? (selected ? "Flagged" : "Flag") : (selected ? "Verified" : "Verify");
    button.setAttribute("aria-pressed", String(selected));
    button.className = "px-2.5 py-1 rounded-admin font-admin-label text-admin-label-sm " +
      (selected ? (flag ? "bg-admin-light-warning-container text-admin-light-on-warning-container" : "bg-admin-light-success-container text-admin-light-on-success-container") : "border border-admin-light-outline-variant text-admin-light-on-surface-variant");
    button.title = text(review?.notes);
  });
  const verified = [...states.values()].filter(s => s === "VERIFIED").length;
  const flagged = [...states.values()].filter(s => s === "FLAGGED").length;
  const count = Object.keys(fields).length;
  const unreviewed = count - verified - flagged;
  const percentage = Math.round(verified / count * 100);
  const summary = c.root.querySelector("#progress-summary");
  if (summary) summary.textContent = verified + " / " + count + " review items verified (" + percentage + "%)";
  const panel = summary?.parentElement?.parentElement?.parentElement;
  const counters = panel?.querySelectorAll(":scope > div:first-child > div > span");
  [verified + " Verified", flagged + " Flagged", unreviewed + " Unreviewed", count + " Total"].forEach((v, i) => {
    if (counters?.[i]) counters[i].textContent = v;
  });
  const bars = panel?.querySelectorAll<HTMLElement>(":scope > div:nth-child(2) > div");
  if (bars?.[0]) bars[0].style.width = percentage + "%";
  if (bars?.[1]) bars[1].style.width = flagged / count * 100 + "%";
  const titleBadge = c.root.querySelector("main h1 + span");
  if (titleBadge) titleBadge.textContent = text(c.record.status).replaceAll("_", " ") || "Status unavailable";
  c.root.querySelectorAll("main article").forEach(article => {
    const rows = Array.from(article.querySelectorAll<HTMLElement>("[data-api-review-field]"));
    const badge = article.querySelector("header span");
    if (!badge) return;
    if (rows.length) {
      const v = rows.filter(row => states.get(row.dataset.apiReviewField!) === "VERIFIED").length;
      const f = rows.filter(row => states.get(row.dataset.apiReviewField!) === "FLAGGED").length;
      badge.textContent = v + "/" + rows.length + " verified" + (f ? " · " + f + " flagged" : "");
    } else {
      badge.textContent = snapshot.accuracyDeclaration === true && snapshot.reviewAcknowledged === true ? "Acknowledged" : "Not acknowledged";
      const declaration = article.querySelector("p");
      if (declaration) declaration.textContent = snapshot.declarantName
        ? "Declarant: " + text(snapshot.declarantName) + " · " + (text(snapshot.declarationDate) || "Date not provided")
        : "No declaration provided.";
    }
  });
  c.root.querySelectorAll<HTMLElement>("main div").forEach(el => {
    if (el.children.length || !words(el).startsWith("Reviewer Note:")) return;
    const row = el.parentElement?.querySelector<HTMLElement>("[data-api-review-field]");
    const review = result.reviews.find(item => item.field === row?.dataset.apiReviewField);
    el.textContent = review?.notes ? "Reviewer Note: " + text(review.notes) : "";
    el.hidden = !review?.notes;
  });
}
export function documentPath(c: Context) {
  const kind = kindOf(c);
  return !c.record
    ? null
    : kind === "registrations" || kind === "complaints"
      ? "/" + kind + "/" + c.record.id + "/documents"
      : kind === "compliance-submissions" ||
          kind === "breaches" ||
          kind === "corrective-actions"
        ? "/regulatory/" +
          (kind === "compliance-submissions" ? "compliance" : kind) +
          "/" +
          c.record.id +
          "/documents"
        : null;
}
const documentTemplates = new WeakMap<HTMLElement, HTMLElement>();
export function paintDocuments(c: Context) {
  const root = c.root,
    container = root.querySelector<HTMLElement>(
      '[aria-label="Uploaded files"]',
    );
  if (container) {
    const template =
      documentTemplates.get(container) ??
      (container.firstElementChild?.cloneNode(true) as HTMLElement | undefined);
    if (template) {
      if (!documentTemplates.has(container))
        documentTemplates.set(container, template);
      container.replaceChildren();
      c.documents.forEach((d) => {
        const card = template.cloneNode(true) as HTMLElement;
        card.dataset.apiDocument = d.id;
        const name = card.querySelector("p");
        if (name) name.textContent = d.fileName + " · " + d.scanStatus;
        container.append(card);
      });
    }
  }
  const rows = Array.from(root.querySelectorAll<HTMLElement>("main button"))
    .filter((b) => /^Replace$|^Replace File$/.test(words(b)))
    .map((b) => b.parentElement?.parentElement)
    .filter(Boolean) as HTMLElement[];
  rows.forEach((row, i) => {
    const d =
      kindOf(c) === "registrations"
        ? c.documents.find(
            (document) =>
              document.purpose ===
              (i === 0 ? "REGISTRATION_CERTIFICATE" : "OPERATING_LICENSE"),
          )
        : c.documents[i];
    row.dataset.apiDocument = d?.id ?? "";
    const target = row.querySelector<HTMLElement>("span.text-body-sm,p,small");
    if (target)
      target.textContent = d
        ? d.fileName + " · " + d.scanStatus
        : "No file uploaded";
  });
  root.querySelectorAll<HTMLElement>("main a,main button").forEach((b) => {
    if (
      /download|view file/i.test(words(b)) &&
      c.documents.length &&
      !b.closest("[data-api-document]")
    )
      b.dataset.apiDocument = c.documents[0].id;
  });
}
function paintRecord(c: Context) {
  if (!c.record) return;
  if (c.portal === "organizations" && c.route === "registration/status") {
    const status = text(c.record.status);
    const section = c.root.querySelector("main section");
    const grid = section?.firstElementChild;
    const values = [c.record.reference, c.record.submittedAt, c.record.updatedAt, status.replaceAll("_", " ")];
    grid?.querySelectorAll(":scope > div").forEach((item, i) => {
      const value = item.querySelectorAll("span")[1];
      if (value) value.textContent = text(values[i]) || "Not available";
    });
    const timeline = section?.lastElementChild;
    const step = status === "DRAFT" ? 0 : status === "SUBMITTED" ? 1 : status === "UNDER_REVIEW" ? 2 : 3;
    timeline?.querySelectorAll<HTMLElement>(":scope > div").forEach((item, i) => {
      item.className = "p-3 rounded font-label text-label-md flex items-center gap-2 " +
        (i < step || (i === 3 && ["APPROVED", "ISSUED"].includes(status)) ? "bg-light-success-tint text-light-on-success-tint"
          : i === step ? "bg-light-primary-tint text-light-on-primary-tint" : "bg-light-surface text-light-on-surface-muted");
      if (i === 3 && step === 3) item.textContent = "4. " + status.replaceAll("_", " ");
    });
    if (c.organization?.status !== "REGISTERED")
      c.root.querySelectorAll<HTMLAnchorElement>('header a[href*="/dashboard"]').forEach(a => { a.hidden = true; });
  }
  const draft = object(c.record.draft),
    version = list(c.record.versions).at(-1),
    snapshot = object(c.record.case ?? c.record.report ?? version ?? draft),
    data = {
      ...c.record,
      ...snapshot,
      organizationName:
        snapshot.organizationName ??
        c.record.organizationName ??
        c.organization?.name,
      registrationNumber:
        snapshot.registrationNumber ??
        c.record.organizationRegistrationNumber ??
        c.organization?.registrationNumber,
    };
  detailValues(c.root, data);
  for (const id of ["status-pill", "cert-status"]) {
    const el = c.root.querySelector("#" + id);
    if (el) el.textContent = text(c.record.status);
  }
  bindSlots(c, data);
  c.root
    .querySelectorAll<HTMLInputElement>("main input[readonly]")
    .forEach((el) => {
      if (/reference/i.test(words(el.closest("label"))))
        el.value = text(c.record?.reference);
    });
  if (c.portal === "organizations" && c.route === "registration/review") {
    const sections = c.root.querySelectorAll("#review-view section");
    sections.forEach((section, i) => {
      const p = section.querySelector("p");
      if (p)
        p.textContent =
          (registrationNames[i + 1] ?? [])
            .map((key) => text(draft[key]))
            .filter(Boolean)
            .join(" · ") || "—";
      const edit = section.querySelector<HTMLAnchorElement>("a");
      if (edit)
        edit.href = `${orgBase(c)}/registration/wizard/${i + 1}?id=${c.record?.id}`;
    });
  }
  if (c.portal === "citizens" && c.route === "complaints/new/review") {
    const sections = c.root.querySelectorAll("main section");
    sections.forEach((section) => {
      const title = normal(words(section.querySelector("h2,h3")));
      const p = section.querySelector("p");
      if (p && title.includes("incident"))
        p.textContent = text(draft.incidentDescription);
      if (p && title.includes("organization"))
        p.textContent = text(draft.reportedOrganizationName);
    });
  }
}
function bindSlots(c: Context, data: Record<string, unknown>) {
  const folder = c.screen ?? "",
    slots = (adminSourceData as Record<string, string[]>)[folder] ?? [];
  const ref = text(c.record?.reference ?? c.record?.certificateNumber);
  const values: Record<number, string> = { 0: c.me?.user.name ?? "", 1: ref };
  if (folder.startsWith("10_"))
    Object.assign(values, {
      2: text(data.organizationName),
      3: ref,
      4: "Submitted " + text(data.submittedAt),
      5: text(data.organizationName),
      6:
        "Issued " +
        text(data.licenseIssuedAt) +
        " · Expires " +
        text(data.licenseExpiresAt),
      7: text(data.email) + " · " + text(data.phone),
      8: text(data.contactName) + " · " + text(data.contactPosition),
      9: text(data.declarantName),
      10: text(data.declarationDate),
      11: "",
      12: "",
    });
  if (folder.startsWith("18_"))
    Object.assign(values, {
      2: text(data.certificateNumber),
      3: text(data.issuedAt),
      4: text(data.expiresAt),
      5: text(object(data.application).reference),
      6:
        window.location.origin +
        "/verify-certificate?ref=" +
        encodeURIComponent(text(data.certificateNumber)),
    });
  const walker = document.createTreeWalker(c.root, NodeFilter.SHOW_TEXT),
    nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  nodes.forEach((node) => {
    const str = node.textContent?.trim() ?? "";
    const i = slots.indexOf(str);
    if (i >= 0 && values[i] !== undefined) node.textContent = values[i] || "—";
    else if (/^(?:REG|APP|CMP|CERT|INV|BR|REQ)-20\d\d-[\w-]+$/.test(str))
      node.textContent = ref || "—";
  });
}
function paintDashboard(c: Context, data: Record<string, unknown>) {
  const cards = Array.from(
    c.root.querySelectorAll<HTMLElement>("main section,main article"),
  );
  cards.forEach((card) => {
    const heading = normal(words(card.querySelector("h2,h3,p")));
    const key = Object.keys(data).find((k) => heading.includes(normal(k)));
    if (!key) return;
    const count = Array.isArray(data[key])
      ? list(data[key]).reduce(
          (n, r) => n + Number(object(r._count)._all ?? r.count ?? 0),
          0,
        )
      : typeof data[key] === "number"
        ? data[key]
        : 0;
    const value = Array.from(
      card.querySelectorAll<HTMLElement>("p,strong,span"),
    ).find((p) => /^\d[\d,]*$/.test(words(p)));
    if (value) {
      value.textContent = String(count);
      value.dataset.apiBound = "true";
    }
  });
  c.root
    .querySelectorAll("main [data-demo-count]")
    .forEach((el) => (el.textContent = "Not available"));
}
async function paintOrganizationDashboard(
  c: Context,
  data: Record<string, unknown>,
) {
  const cards = Array.from(
    c.root.querySelectorAll<HTMLElement>("main section,main article"),
  );
  const find = (title: string) =>
    cards.find((card) => words(card.querySelector("h2")) === title);
  const registration = c.permissions.includes("registrations.submit")
    ? list(
        (
          await get<Record<string, unknown>>(
            orgBase(c) + "/registrations?limit=1",
          )
        ).applications,
      )[0]
    : undefined;
  const certificate = c.permissions.includes("certificates.read")
    ? list(
        (
          await get<Record<string, unknown>>(
            orgBase(c) + "/certificates?limit=1",
          )
        ).certificates,
      )[0]
    : undefined;
  const values = (card: HTMLElement | undefined, entries: unknown[]) =>
    card?.querySelectorAll("dd").forEach((dd, i) => {
      dd.textContent = text(entries[i]) || "—";
    });
  values(find("Registration Summary"), [
    registration?.reference,
    registration?.status,
    registration?.approvedAt,
  ]);
  values(find("Certificate Summary"), [
    certificate?.certificateNumber,
    certificate?.issuedAt,
    certificate?.expiresAt,
  ]);
  const applicationLink = find(
    "Registration Summary",
  )?.querySelector<HTMLAnchorElement>("a");
  if (applicationLink && registration) {
    const editable = ["DRAFT", "RETURNED", "MORE_INFO_REQUIRED"].includes(
      text(registration.status),
    );
    applicationLink.href = editable
      ? recordHref(c, registration, "registrations")
      : `${orgBase(c)}/registration/review?id=${registration.id}&state=submitted`;
    applicationLink.dataset.apiHref = applicationLink.getAttribute("href")!;
    applicationLink.textContent = editable
      ? "Edit draft →"
      : "View submission →";
    if (
      !editable &&
      !applicationLink.parentElement?.querySelector("[data-amendment-link]")
    ) {
      const amendment = applicationLink.cloneNode(true) as HTMLAnchorElement;
      amendment.textContent = "Request amendment →";
      amendment.href = orgBase(c) + "/settings/profile";
      amendment.dataset.apiHref = amendment.getAttribute("href")!;
      amendment.dataset.amendmentLink = "true";
      applicationLink.after(amendment);
    }
  }
  const chart = find("12-Month Case & Compliance Activity");
  if (chart) {
    chart.querySelectorAll("span").forEach((span) => {
      if (/Illustrative sample data/.test(words(span)))
        span.textContent = "Submitted cases and compliance activity · Last 12 months";
      if (words(span) === "Sample Data") span.textContent = "Live data";
    });
    const plot = chart.querySelector<HTMLElement>('[role="img"]');
    const trend = list(data.trend);
    const max = Math.max(1, ...trend.map(row => Number(row.count ?? 0)));
    plot?.setAttribute("aria-label", "Monthly submitted activity: " + trend.map(row => text(row.month) + ": " + row.count).join(", "));
    plot?.querySelectorAll<HTMLElement>(":scope > div").forEach((column, index) => {
      const row = trend[index];
      const bar = column.querySelector<HTMLElement>("div");
      if (bar) {
        bar.style.height = (Number(row?.count ?? 0) / max * 100) + "%";
        bar.title = row ? text(row.month) + ": " + row.count : "No data";
      }
      const month = column.querySelector("span");
      if (month) month.textContent = row ? text(row.month).slice(5) : "—";
    });
  }
  const recent = find("Recent Activity & Case Updates");
  const notifications = (await backend.notifications()).notifications;
  recent?.querySelectorAll("li").forEach((li, i) => {
    const n = notifications[i];
    const spans = li.querySelectorAll(":scope > span");
    if (spans[0])
      spans[0].textContent = n
        ? n.title
        : i === 0
          ? "No recent notifications."
          : "—";
    if (spans[1]) spans[1].textContent = n ? text(n.createdAt) : "—";
  });
  const outstanding = find("Outstanding Actions");
  const boxes = outstanding?.querySelectorAll<HTMLElement>(":scope > div");
  const pending = (key: string, terminal: string[]) =>
    list(data[key]).reduce(
      (n, row) =>
        n +
        (terminal.includes(text(row.status))
          ? 0
          : Number(object(row._count)._all ?? 0)),
      0,
    );
  boxes?.forEach((box, i) => {
    const spans = box.querySelectorAll(":scope > span");
    if (spans[0])
      spans[0].textContent =
        i === 0
          ? "View DPA requests"
          : i === 1
            ? `${pending("compliance", ["APPROVED", "CLOSED", "SUBMITTED"])} Compliance drafts / reviews`
            : `${pending("invoices", ["PAID", "CANCELLED", "VOID"])} Outstanding invoices`;
    if (spans[1])
      spans[1].textContent = i === 2 ? "View" : i === 0 ? "Review" : "Open";
    box.dataset.apiHref =
      i === 0
        ? orgBase(c) + "/requests"
        : i === 1
          ? orgBase(c) + "/compliance"
          : orgBase(c) + "/payments";
  });
}
function paintDirectory(c: Context) {
  const cards = Array.from(c.root.querySelectorAll<HTMLElement>(".org-card")),
    template = cards[0];
  if (!template) return;
  const parent = template.parentElement!;
  cards.forEach((card) => card.remove());
  c.rows.forEach((r) => {
    const card = template.cloneNode(true) as HTMLElement;
    card.dataset.name = text(r.name);
    card.dataset.type = text(r.type);
    card.dataset.sector = text(r.sector);
    const title = card.querySelector("h2,h3");
    if (title) title.textContent = text(r.name);
    card
      .querySelectorAll<HTMLAnchorElement>("a")
      .forEach((a) => (a.href = "/citizens/organizations/" + r.id));
    const p = card.querySelector("p");
    if (p) p.textContent = text(r.sector);
    parent.append(card);
  });
  const results = c.root.querySelector<HTMLElement>("#state-results"),
    empty = c.root.querySelector<HTMLElement>("#state-empty");
  if (results) results.hidden = !c.rows.length;
  if (empty) empty.hidden = !!c.rows.length;
  const count = c.root.querySelector("#result-count");
  if (count) count.textContent = String(c.rows.length);
}
function paintSelection(c: Context) {
  const container = c.root.querySelector<HTMLElement>("#org-sel-results"),
    template = container?.querySelector<HTMLLabelElement>("label");
  if (!container || !template) return;
  const copy = template.cloneNode(true) as HTMLLabelElement;
  container.replaceChildren();
  c.rows.forEach((r) => {
    const label = copy.cloneNode(true) as HTMLLabelElement,
      input = label.querySelector<HTMLInputElement>("input")!;
    input.value = r.id;
    input.dataset.apiName = text(r.name);
    input.checked = object(c.record?.draft).organizationId === r.id;
    const title = label.querySelector("h3,p");
    if (title) title.textContent = text(r.name);
    container.append(label);
  });
  const empty = c.root.querySelector<HTMLElement>("#org-sel-empty");
  if (empty) empty.hidden = !!c.rows.length;
}
async function loadCategories(c: Context) {
  const categories = (
    await get<{ categories: Entity[] }>("/complaint-categories")
  ).categories;
  c.root
    .querySelectorAll<HTMLInputElement>("main input[type=radio]")
    .forEach((input) => {
      const cat = categories.find((cat) => cat.code === input.value);
      if (cat) {
        input.value = cat.id;
        input.checked = object(c.record?.draft).categoryId === cat.id;
        input.dataset.apiCategoryCode = text(cat.code);
      }
    });
}
export function fillSelects(
  c: Context,
  term: string,
  rows: Entity[],
  label: string,
) {
  c.root
    .querySelectorAll<HTMLSelectElement>("main select")
    .forEach((select) => {
      if (!normal(words(select.closest("label"))).includes(normal(term)))
        return;
      select.replaceChildren(new Option("Select…", ""));
      rows.forEach((r) => select.add(new Option(text(r[label]), r.id)));
    });
}
async function loadNotifications(c: Context) {
  if (c.route === "settings/notifications") {
    const data = await backend.preferences();
    const fields = Array.from(
      c.root.querySelectorAll<HTMLInputElement>("main input[type=checkbox]"),
    );
    fields.forEach((el, i) => {
      const pref = data.preferences.filter((p) => p.channel === "EMAIL")[i];
      el.checked = pref?.enabled ?? false;
      el.dataset.apiNoticeType = pref?.type ?? "GENERAL";
    });
    notice(
      c.root,
      "In-app notifications remain enabled. SMS is disabled until configured.",
    );
  } else {
    c.rows = (await backend.notifications())
      .notifications as unknown as Entity[];
    table(c.root, c.rows, (r) => "/" + c.portal + "/notifications?id=" + r.id);
    const articles = Array.from(
        c.root.querySelectorAll<HTMLElement>("main article"),
      ),
      template = articles[0];
    if (template) {
      const parent = template.parentElement!;
      articles.forEach((a) => a.remove());
      for (const n of c.rows) {
        const card = template.cloneNode(true) as HTMLElement;
        card.dataset.apiNotification = n.id;
        const heading = card.querySelector("h2");
        if (heading) heading.textContent = text(n.title);
        const p = card.querySelector("p");
        if (p)
          p.textContent =
            text(n.createdAt) + (n.readAt ? " · Read" : " · Unread");
        const ref = card.querySelector('[class*="font-mono"]');
        if (ref) ref.textContent = text(n.body);
        const link = card.querySelector<HTMLAnchorElement>("a");
        if (link) {
          if (n.entityType === "Complaint")
            link.href = "/citizens/complaints/" + text(n.entityId);
          else link.hidden = true;
        }
        parent.append(card);
      }
      if (!c.rows.length) notice(c.root, "No notifications yet.");
    }
  }
}
async function loadRequests(c: Context) {
  const target = c.query.get("kind"),
    id = c.query.get("id");
  if (target && id) {
    c.record = await get<Entity>("/" + segment(target) + "/" + segment(id));
    c.rows = list(c.record.requests);
    const q = c.rows.find((q) => q.id === c.query.get("request"));
    if (q) detailValues(c.root, q);
    await loadDocuments(c);
    return;
  }
  const base = c.portal === "admin" ? "/staff" : orgBase(c),
    permissions = c.permissions;
  const groups = [
    [
      "registrations",
      "applications",
      c.portal === "admin" ? "registrations.review" : "organizations.read",
    ],
    [
      "complaints",
      "complaints",
      c.portal === "admin" ? "complaints.review" : "complaints.respond",
    ],
    [
      "compliance-submissions",
      "submissions",
      c.portal === "admin" ? "compliance.review" : "compliance.submit",
    ],
    [
      "breaches",
      "breaches",
      c.portal === "admin" ? "breaches.review" : "breaches.submit",
    ],
  ];
  c.rows = [];
  for (const [kind, property, permission] of groups) {
    if (!permissions.includes(permission)) continue;
    const entries = list(
      (await get<Record<string, unknown>>(base + "/" + kind + "?limit=20"))[
        property
      ],
    );
    for (const entry of entries) {
      const record = await get<Entity>("/" + kind + "/" + entry.id);
      for (const request of list(record.requests))
        c.rows.push({ ...request, targetKind: kind, targetId: record.id });
    }
  }
  table(
    c.root,
    c.rows,
    (r) =>
      "/" +
      c.portal +
      "/requests/details?id=" +
      text(r.targetId) +
      "&kind=" +
      text(r.targetKind) +
      "&request=" +
      r.id,
  );
}
async function loadPublic(c: Context) {
  if (c.route === "contact") return;
  if (c.route === "verify-certificate") {
    c.root
      .querySelectorAll<HTMLElement>('[id^="panel-"]')
      .forEach((p) => (p.hidden = true));
    const input = c.root.querySelector<HTMLInputElement>("#cert-input");
    if (input) input.value = c.query.get("ref") ?? "";
    const ref = c.query.get("ref");
    if (ref) {
      c.record = (await backend.publicCertificate(ref)) as unknown as Entity;
      const panel = c.root.querySelector<HTMLElement>('[id^="panel-"]');
      if (panel) panel.hidden = false;
      detailValues(c.root, c.record);
      const node = c.root.querySelector("main h2");
      if (node && /valid|expired|suspend|certificate/i.test(words(node)))
        node.textContent = "Certificate " + text(c.record.status);
      bindSlots(c, c.record);
    }
    return;
  }
  if (c.route.startsWith("news/")) {
    c.record = await get<Entity>("/public/news/" + segment(c.route.slice(5)));
    const article =
      c.root.querySelector("main article") ?? c.root.querySelector("main");
    const title = article?.querySelector("h1");
    if (title) title.textContent = text(c.record.title);
    const body = article?.querySelector<HTMLElement>('[class*="prose"]');
    if (body) {
      const templates = Array.from(body.querySelectorAll("p"));
      const paragraphs = text(c.record.body).split(/\n\s*\n/);
      body.replaceChildren(
        ...paragraphs.map((content, i) => {
          const p = (templates[Math.min(i, templates.length - 1)]?.cloneNode(
            false,
          ) ?? document.createElement("p")) as HTMLElement;
          p.textContent = content;
          return p;
        }),
      );
    }
    return;
  }
  if (c.route === "home" || c.route === "news") {
    c.rows = (await backend.news(c.page)).articles;
    const featured = c.root
      .querySelector<HTMLAnchorElement>(
        'main a[href^="/news/"][class*="inline-flex"]',
      )
      ?.closest("section");
    if (featured) {
      const title = featured.querySelector("h2"),
        excerpt = featured.querySelector("p"),
        link = featured.querySelector<HTMLAnchorElement>('a[href^="/news/"]');
      if (title)
        title.textContent =
          text(c.rows[0]?.title) || "No published updates yet.";
      if (excerpt)
        excerpt.textContent =
          text(c.rows[0]?.excerpt) ||
          "Published announcements will appear here.";
      if (link) {
        link.hidden = !c.rows.length;
        if (c.rows[0]) link.href = "/news/" + text(c.rows[0].slug);
      }
    }
    const cards = Array.from(
        c.root.querySelectorAll<HTMLElement>(
          'main a[href^="/news/"][class*="bg-light-surface-card"]',
        ),
      ),
      template = cards[0];
    if (template) {
      const parent = template.parentElement!;
      cards.forEach((card) => card.remove());
      c.rows.forEach((row) => {
        const card = template.cloneNode(true) as HTMLElement;
        const title = card.querySelector("h2,h3");
        if (title) title.textContent = text(row.title);
        const p = card.querySelector("p");
        if (p) p.textContent = text(row.excerpt);
        if (card instanceof HTMLAnchorElement)
          card.href = "/news/" + text(row.slug);
        card
          .querySelectorAll<HTMLAnchorElement>("a")
          .forEach((a) => (a.href = "/news/" + text(row.slug)));
        parent.append(card);
      });
      if (!c.rows.length) {
        const p = document.createElement("p");
        p.className = "font-body text-body-sm";
        p.textContent = "No published updates yet.";
        parent.append(p);
      }
    }
  }
}
function paintPolicy(c: Context) {
  const node = c.root.querySelector("main article");
  if (node) {
    const title = node.querySelector("h1,h2");
    if (title) title.textContent = text(c.record?.title);
    const p = node.querySelector("p");
    if (p) p.textContent = text(c.record?.body);
  }
}
function setupProfile(c: Context) {
  const inputs = Array.from(
    c.root.querySelectorAll<HTMLInputElement>("main input"),
  );
  const names = [
    "name",
    "registrationNumber",
    "email",
    "phone",
    "website",
    "country",
    "region",
    "district",
    "city",
    "streetAddress",
  ];
  inputs.forEach((el, i) => {
    el.name = names[i] ?? el.name;
    el.value = text(c.organization?.[el.name]);
  });
}
function fillDefinition(c: Context) {
  const title = c.root.querySelector<HTMLInputElement>("main input[type=text]");
  if (title) title.value = text(c.record?.title);
  const questions = list(c.record?.question_version);
  table(
    c.root,
    questions,
    (r) =>
      "/admin/compliance/builder?version=" + c.record?.id + "&question=" + r.id,
  );
}
