import { capturePlaceholders, clearUnboundPlaceholders } from "./placeholders";
import { get, post, download, patch, ApiError } from "@/services/api/client";
import { backend } from "@/services/api/backend";
import { sessionChanged } from "@/services/api/session";
import { bindAuth, authSubmit, authClick } from "./auth";
import { load, kindOf, recordHref, documentPath, orgBase } from "./data";
import {
  saveDraft,
  begin,
  formSubmit,
  submitComplaint,
  uploadFile,
  downloadFile,
  staffAction,
  respond,
  preferences,
  builderAction,
  createInternalStaff,
} from "./actions";
import { toggleConditional, readAnswers } from "./forms";
import {
  notice,
  clearNotice,
  words,
  linkScope,
  userIdentity,
  text,
  object,
  list,
} from "./dom";
import type { Context } from "./types";
import type { Entity, Values } from "@/services/api/types";
export async function connect(c: Context) {
  const auth = bindAuth(c);
  let busy = false;
  const root = c.root;
  let mobileToggle: HTMLButtonElement | undefined;
  if (
    c.portal === "admin" &&
    root
      .querySelector('nav[aria-label="Primary Navigation"]')
      ?.closest("aside")
      ?.classList.contains("hidden") &&
    !root.querySelector('[aria-label="Open navigation"]')
  ) {
    mobileToggle = document.createElement("button");
    mobileToggle.type = "button";
    mobileToggle.setAttribute("aria-label", "Open navigation");
    mobileToggle.className =
      "lg:hidden p-2 rounded-admin text-admin-light-on-surface-variant";
    const icon = document.createElement("span");
    icon.className = "material-symbols-outlined text-[20px]";
    icon.textContent = "menu";
    mobileToggle.append(icon);
    root.querySelector("header")?.prepend(mobileToggle);
  }
  const slots = capturePlaceholders(root);
  if (!auth)
    root
      .querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
        "main input,main textarea",
      )
      .forEach((el) => {
        if (
          el instanceof HTMLInputElement &&
          (el.type === "checkbox" || el.type === "radio")
        )
          el.checked = false;
        else if (el.type !== "search" && el.type !== "file") el.value = "";
      });
  const run = (task: () => Promise<void>, target?: HTMLElement) => {
    if (busy) return;
    busy = true;
    clearNotice(root);
    const buttons = Array.from(
      root.querySelectorAll<HTMLButtonElement>("main button"),
    );
    const disabled = buttons.map((button) => button.disabled);
    buttons.forEach((button) => {
      button.disabled = true;
    });
    if (target instanceof HTMLButtonElement && !buttons.includes(target))
      target.disabled = true;
    void task()
      .catch((error) => {
        if (!c.cancelled) {
          clearUnboundPlaceholders(c, slots);
          notice(root, error, true);
        }
      })
      .finally(() => {
        busy = false;
        buttons.forEach((button, index) => {
          if (button.isConnected) button.disabled = disabled[index];
        });
        if (target instanceof HTMLButtonElement && !buttons.includes(target))
          target.disabled = false;
      });
  };
  const stop = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
  };
  const file = document.createElement("input");
  file.type = "file";
  file.accept = "application/pdf,image/png,image/jpeg";
  file.hidden = true;
  root.append(file);
  let uploadTarget: HTMLElement | undefined;
  const onFile = () => {
    const chosen = file.files?.[0];
    if (chosen) run(() => uploadFile(c, chosen, uploadTarget));
    file.value = "";
  };
  file.addEventListener("change", onFile);
  function submit(event: Event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || form.closest('[role="dialog"]'))
      return;
    stop(event);
    run(
      () => (auth ? authSubmit(c, form) : formSubmit(c, form)),
      form.querySelector<HTMLButtonElement>('button[type="submit"]') ??
        undefined,
    );
  }
  function change(event: Event) {
    const target = event.target as HTMLElement;
    if (target.closest('[role="dialog"]')) return;
    toggleConditional(root);
    if (
      target instanceof HTMLInputElement &&
      target.type === "file" &&
      target !== file &&
      target.files?.[0]
    ) {
      const chosen = target.files[0];
      run(() => uploadFile(c, chosen, target));
    }
  }
  function click(event: MouseEvent) {
    const target = (event.target as Element).closest<HTMLElement>(
      "button,a,[data-org-click],[data-api-href],[data-api-user]",
    );
    if (!target || target.closest('[role="dialog"]')) return;
    if (target.dataset.queueControl) return;
    if (target.dataset.apiUser) {
      stop(event);
      run(async () => {
        await staffAction(c, "Manage role", target);
      }, target);
      return;
    }
    if (target.getAttribute("aria-label") === "Open navigation") {
      stop(event);
      const sidebar = root.querySelector("aside");
      if (!sidebar) return;
      const backdrop = document.createElement("div");
      backdrop.dataset.adminNavigation = "true";
      backdrop.className = "fixed inset-0 z-40 bg-black/40";
      const drawer = sidebar.cloneNode(true) as HTMLElement;
      drawer.removeAttribute("id");
      drawer.className =
        "absolute inset-y-0 left-0 flex w-[260px] max-w-full flex-col justify-between overflow-y-auto bg-admin-light-surface-container-lowest";
      drawer.style.minHeight = "0";
      drawer.setAttribute("role", "dialog");
      drawer.setAttribute("aria-modal", "true");
      drawer.setAttribute("aria-label", "Admin navigation");
      const close = document.createElement("button");
      close.type = "button";
      close.textContent = "Close navigation";
      close.className = "px-3 py-2 font-admin-label text-admin-light-secondary";
      close.onclick = () => backdrop.remove();
      drawer.prepend(close);
      backdrop.append(drawer);
      backdrop.onclick = (e) => {
        if (e.target === backdrop) backdrop.remove();
      };
      root.append(backdrop);
      return;
    }
    const label = words(target),
      action = target.dataset.orgClick ?? "",
      href =
        target instanceof HTMLAnchorElement
          ? target.getAttribute("href")
          : null;
    if (c.portal === "admin" && /^\+?\s*Add Internal User$/i.test(label)) {
      stop(event);
      run(() => createInternalStaff(c), target);
      return;
    }
    if (
      c.portal === "organizations" &&
      /request (?:controlled )?amendment/i.test(label)
    ) {
      stop(event);
      c.dialog({
        title: "Request organization amendment",
        fields: [
          {
            name: "field",
            label: "Field to change",
            type: "select",
            required: true,
            options: [
              "name",
              "tradingName",
              "email",
              "phone",
              "website",
              "country",
              "region",
              "district",
              "city",
              "streetAddress",
            ].map((value) => ({ value, label: value })),
          },
          { name: "value", label: "Proposed value", required: true },
          {
            name: "reason",
            label: "Reason for amendment",
            type: "textarea",
            required: true,
          },
        ],
        submit: "Submit amendment",
        action: async (values) => {
          const current = await get<Entity>(orgBase(c));
          const result = await post<Entity>(orgBase(c) + "/amendments", {
            expectedRevision: current.revision,
            changes: { [String(values.field)]: values.value },
            reason: values.reason,
          });
          notice(
            root,
            "Amendment " +
              result.reference +
              " submitted for DPA review. Your current organization record has not changed.",
          );
        },
      });
      return;
    }
    if (
      /sign out|log out|logout/i.test(label) ||
      target.getAttribute("aria-label") === "Sign Out" ||
      target.querySelector(".material-symbols-outlined")?.textContent ===
        "logout"
    ) {
      stop(event);
      run(async () => {
        await authClick(c, target);
      }, target);
      return;
    }
    if (target.dataset.apiHref && target instanceof HTMLAnchorElement) {
      stop(event);
      c.go(target.dataset.apiHref);
      return;
    }
    if (
      target.dataset.apiHref &&
      !/edit|manage|approve|reject|assign|role|disable|suspend|remove|delete/i.test(
        label,
      )
    ) {
      stop(event);
      c.go(target.dataset.apiHref);
      return;
    }
    if (target.id === "sidebar-toggle") {
      stop(event);
      const sidebar = root.querySelector("#org-sidebar");
      sidebar?.classList.toggle("hidden");
      sidebar?.classList.toggle("flex");
      return;
    }
    if (action.includes("getElementById('user-menu')")) {
      stop(event);
      const menu = root.querySelector<HTMLElement>("#user-menu");
      if (menu) menu.hidden = !menu.hidden;
      return;
    }
    if (/(?:signin-pass|su-pass|su-confirm)/.test(action)) {
      stop(event);
      const id = action.match(/getElementById\('([^']+)'\)/)?.[1],
        input = id ? root.querySelector<HTMLInputElement>("#" + id) : null;
      if (input) input.type = input.type === "password" ? "text" : "password";
      return;
    }
    if (action.includes("recovery-notice")) {
      stop(event);
      c.go("/forgot-password?portal=organization");
      return;
    }
    if (auth) {
      if (/resend|alternative|recovery.*code/i.test(label)) {
        stop(event);
        run(async () => {
          if (!(await authClick(c, target))) {
            const email = root.querySelector<HTMLInputElement>(
              "main input[type=email]",
            )?.value;
            if (!email) throw new ApiError(400, "EMAIL_REQUIRED");
            await post("/auth/send-verification-email", {
              email,
              callbackURL: window.location.origin + "/" + c.portal + "/login",
            });
            notice(root, "If eligible, a verification link was prepared.");
          }
        }, target);
      }
      return;
    }
    if (
      target instanceof HTMLButtonElement &&
      target.type === "submit" &&
      target.form
    )
      return;
    if (
      /apply.*search|search|filter/i.test(label) &&
      target.matches("button") &&
      /organization/.test(c.route) &&
      c.portal === "citizens"
    ) {
      stop(event);
      const q =
        root.querySelector<HTMLInputElement>("#org-search,#org-sel-search")
          ?.value ?? "";
      c.go("/citizens/organizations", { q, page: "1" });
      return;
    }
    if (
      /next|previous/i.test(label) &&
      !c.route.includes("wizard") &&
      !c.route.includes("complaints/new") &&
      target.matches("button") &&
      !/step/i.test(label)
    ) {
      stop(event);
      const page = Math.max(1, c.page + (/next/i.test(label) ? 1 : -1));
      c.go("/" + (c.portal ? c.portal + "/" : "") + c.route, {
        page: String(page),
      });
      return;
    }
    if (
      (c.portal === "organizations" &&
        c.route === "registration" &&
        /start|begin|continue.*application/i.test(label)) ||
      (c.portal === "citizens" &&
        c.route === "complaints/new" &&
        /start|begin|continue/i.test(label))
    ) {
      stop(event);
      run(
        () =>
          begin(c, c.portal === "citizens" ? "complaints" : "registrations"),
        target,
      );
      return;
    }
    if (
      c.portal === "citizens" &&
      c.route === "complaints/new/review" &&
      (/submit complaint/i.test(label) ||
        href?.includes("complaints/confirmation"))
    ) {
      stop(event);
      run(() => submitComplaint(c), target);
      return;
    }
    if (
      c.portal === "citizens" &&
      c.route.startsWith("complaints/new/") &&
      href?.includes("/citizens/complaints/new/")
    ) {
      stop(event);
      if (
        c.route.endsWith("/organization") &&
        !root.querySelector('input[name="selected-org"]:checked') &&
        href.includes("/category")
      ) {
        c.dialog({
          title: "Reported organization",
          fields: [
            {
              name: "reportedOrganizationName",
              label: "Organization you are reporting",
              required: true,
            },
            {
              name: "reportedOrganizationContact",
              label: "Organization contact information (optional)",
            },
          ],
          submit: "Continue to Complaint Category",
          action: async (v) => {
            if (!c.record) throw new ApiError(400, "SELECT_A_RECORD_FIRST");
            const saved = await patch<Entity>(
              "/complaints/" + c.record.id + "/draft",
              {
                expectedRevision: c.record.revision,
                draft: {
                  ...object(c.record.draft),
                  ...v,
                  organizationId: null,
                },
                replace: true,
              },
            );
            c.record = { ...c.record, ...saved };
            c.go(href);
          },
        });
        return;
      }
      run(async () => {
        await saveDraft(c);
        c.go(href);
      }, target);
      return;
    }
    if (
      c.portal === "organizations" &&
      c.route.startsWith("registration/wizard/")
    ) {
      const current = Number(c.route.split("/").at(-1)),
        explicit = action.match(/goStep\((\d)\)/)?.[1];
      if (
        explicit ||
        /nextStep|prevStep/.test(action) ||
        href?.includes("registration/review")
      ) {
        stop(event);
        run(async () => {
          await saveDraft(c);
          const next = explicit
            ? Number(explicit)
            : action.includes("prevStep")
              ? current - 1
              : current + 1;
          c.go(
            href?.includes("review")
              ? "/organizations/registration/review"
              : "/organizations/registration/wizard/" +
                  Math.max(1, Math.min(6, next)),
          );
        }, target);
        return;
      }
    }
    if (
      c.portal === "organizations" &&
      c.route === "registration/review" &&
      /submit application/i.test(label)
    ) {
      stop(event);
      run(async () => {
        if (!c.record) throw new ApiError(400, "SELECT_A_RECORD_FIRST");
        await post("/registrations/" + c.record.id + "/submit", {
          expectedRevision: c.record.revision,
        });
        c.go("/organizations/registration/review", {
          id: c.record.id,
          state: "submitted",
        });
      }, target);
      return;
    }
    if (
      c.portal === "organizations" &&
      c.route === "registration/review" &&
      action.includes("setReviewMode")
    ) {
      stop(event);
      if (action.includes("confirmed") && c.record?.status === "DRAFT")
        notice(
          root,
          "This application is still a draft. Use Submit Application below to send it to DPA.",
        );
      else
        c.go("/organizations/registration/review", {
          id: c.record?.id ?? "",
          state: action.includes("confirmed") ? "submitted" : "",
        });
      return;
    }
    if (/save draft/i.test(label) || action.includes("draft-saved-badge")) {
      stop(event);
      run(() => saveDraft(c), target);
      return;
    }
    if (
      /replace|upload|select files?|choose file|attach.*file/i.test(label) &&
      !/report/i.test(label)
    ) {
      stop(event);
      uploadTarget = target;
      file.click();
      return;
    }
    if (/remove/i.test(label) && target.closest("[data-api-document]")) {
      stop(event);
      const row = target.closest<HTMLElement>("[data-api-document]")!;
      c.selectedDocs = c.selectedDocs.filter(
        (id) => id !== row.dataset.apiDocument,
      );
      row.hidden = true;
      notice(
        root,
        "Removed from this draft’s document selection. Save the draft to keep this change.",
      );
      return;
    }
    if (
      (/download|view file/i.test(label) || target.getAttribute("aria-label")?.startsWith("View file ")) &&
      c.record &&
      kindOf(c) !== "invoices"
    ) {
      stop(event);
      run(() => downloadFile(c, target), target);
      return;
    }
    if (c.portal === "organizations" && /request amendment/i.test(label)) {
      stop(event);
      c.go("/organizations/settings/profile");
      return;
    }
    if (c.route === "settings/users" && /invite/i.test(label)) {
      stop(event);
      c.dialog({
        title: "Invite organization member",
        fields: [
          { name: "email", label: "Work email", type: "email", required: true },
          {
            name: "role",
            label: "Role",
            type: "select",
            required: true,
            options: [
              "Organization Administrator",
              "Compliance Contributor",
              "Finance & Billing",
              "Read-Only Viewer",
            ].map((value) => ({ value, label: value })),
          },
        ],
        submit: "Send invitation",
        action: async (v) => {
          await post(orgBase(c) + "/invitations", v);
          notice(root, "Invitation prepared for delivery.");
        },
      });
      return;
    }
    if (
      c.route === "settings/users" &&
      /edit|manage|approv|suspend/i.test(label)
    ) {
      stop(event);
      run(async () => {
        const memberId =
          target.closest<HTMLElement>("[data-api-id]")?.dataset.apiId ??
          c.query.get("id");
        if (!memberId) throw new ApiError(400, "SELECT_A_MEMBERSHIP_FIRST");
        c.dialog({
          title: "Update membership",
          fields: [
            {
              name: "role",
              label: "Role",
              type: "select",
              required: true,
              options: [
                "Organization Administrator",
                "Compliance Contributor",
                "Finance & Billing",
                "Read-Only Viewer",
              ].map((value) => ({ value, label: value })),
            },
            {
              name: "status",
              label: "Status",
              type: "select",
              required: true,
              options: [
                { value: "ACTIVE", label: "Active" },
                { value: "SUSPENDED", label: "Suspended" },
              ],
            },
          ],
          submit: "Update membership",
          action: async (v) => {
            await patch(orgBase(c) + "/memberships/" + memberId, v);
            sessionChanged();
            await c.reload();
          },
        });
      }, target);
      return;
    }
    if (c.route === "certificate" && /renew/i.test(label)) {
      stop(event);
      run(async () => {
        if (!c.record) throw new ApiError(404, "CERTIFICATE_NOT_FOUND");
        const result = await post<Entity>(
          "/certificates/" + c.record.id + "/renewals",
        );
        c.go("/organizations/registration/wizard/1", { id: result.id });
      }, target);
      return;
    }
    if (
      /^(payments|finance)/.test(c.route) &&
      /pay|checkout|reconcil|retry|refund/i.test(label)
    ) {
      stop(event);
      notice(
        root,
        "Payments remain disabled until the provider and approved fees are confirmed.",
      );
      return;
    }
    if (
      c.portal === "organizations" &&
      c.route === "compliance" &&
      /start|complete|respond|questionnaire/i.test(label) &&
      !(target instanceof HTMLAnchorElement)
    ) {
      stop(event);
      run(async () => {
        const versions = (
          await get<{ versions: Entity[] }>(
            orgBase(c) + "/questionnaire-versions?limit=100",
          )
        ).versions;
        c.dialog({
          title: "Start compliance submission",
          fields: [
            {
              name: "versionId",
              label: "Published questionnaire",
              type: "select",
              required: true,
              options: versions.map((v) => ({
                value: v.id,
                label: text(v.title) + " · " + text(v.version),
              })),
            },
            { name: "period", label: "Reporting period", required: true },
          ],
          submit: "Start submission",
          action: async (v) => {
            const result = await backend.createCompliance(
              c.organization!.id,
              text(v.versionId),
              text(v.period),
            );
            c.go("/organizations/compliance/questionnaire", { id: result.id });
          },
        });
      }, target);
      return;
    }
    if (
      c.portal === "organizations" &&
      kindOf(c) === "compliance-submissions" &&
      c.record &&
      /submit response|submit compliance|submit/i.test(label)
    ) {
      stop(event);
      run(async () => {
        await saveDraft(c);
        const fresh = await backend.compliance(c.record!.id);
        await post("/compliance-submissions/" + fresh.id + "/submit", {
          expectedRevision: fresh.revision,
        });
        c.go("/organizations/compliance/questionnaire", {
          id: fresh.id,
          state: "submitted",
        });
      }, target);
      return;
    }
    if (
      c.portal === "organizations" &&
      c.route === "corrective-actions" &&
      /submit|upload.*evidence|progress|start/i.test(label)
    ) {
      stop(event);
      if (!c.record) {
        notice(root, "Select a corrective action first.", true);
        return;
      }
      c.dialog({
        title: "Corrective action progress",
        fields: [
          {
            name: "reason",
            label: "Progress details",
            type: "textarea",
            required: true,
          },
        ],
        submit: /start/i.test(label) ? "Start action" : "Submit evidence",
        action: async (v) => {
          await post("/corrective-actions/" + c.record!.id + "/progress", {
            ...v,
            expectedRevision: c.record!.revision,
            action: /start/i.test(label) ? "START" : "SUBMIT_EVIDENCE",
            documentIds: /start/i.test(label) ? [] : c.selectedDocs,
          });
          await c.reload();
        },
      });
      return;
    }
    if (/save.*preferences/i.test(label)) {
      stop(event);
      run(() => preferences(c), target);
      return;
    }
    if (
      c.portal === "citizens" &&
      c.route === "profile" &&
      target.id === "edit-profile-btn"
    ) {
      stop(event);
      const fields = Array.from(
        root.querySelectorAll<HTMLInputElement>(".profile-input"),
      );
      if (fields[0]?.readOnly) {
        fields.forEach((el) => (el.readOnly = false));
        target.textContent = "Save Profile";
      } else
        run(async () => {
          await post("/auth/update-user", { name: fields[0]?.value });
          sessionChanged();
          fields.forEach((el) => (el.readOnly = true));
          target.textContent = "Edit Profile";
          notice(
            root,
            "Name updated. Email and phone changes require a separate verified account process.",
          );
        }, target);
      return;
    }
    if (
      target.getAttribute("aria-label") === "Notifications" ||
      (label === "Notifications" && target.matches("button"))
    ) {
      stop(event);
      run(async () => {
        const inbox = await backend.notifications();
        c.dialog({
          title: "Notifications",
          fields: [
            {
              name: "id",
              label: inbox.unreadCount + " unread notifications",
              type: "select",
              options: inbox.notifications.map((n) => ({
                value: n.id,
                label: n.title,
              })),
              required: true,
            },
          ],
          submit: "Mark as read",
          action: async (v) => {
            await post("/notifications/" + text(v.id) + "/read");
            notice(root, "Notification marked as read.");
          },
        });
      }, target);
      return;
    }
    if (c.route === "notifications" && /mark.*read/i.test(label)) {
      stop(event);
      run(async () => {
        for (const notification of c.rows)
          await post("/notifications/" + notification.id + "/read");
        await c.reload();
      }, target);
      return;
    }
    if (/send.*response|submit.*response|reply/i.test(label) && c.record) {
      stop(event);
      run(
        () =>
          respond(
            c,
            root.querySelector<HTMLTextAreaElement>("main textarea")?.value,
          ),
        target,
      );
      return;
    }
    if (
      /enable.*(?:2fa|two.factor|authenticator)|set.*authenticator/i.test(label)
    ) {
      stop(event);
      c.dialog({
        title: "Set up authenticator",
        fields: [
          {
            name: "password",
            label: "Current password",
            type: "password",
            required: true,
          },
        ],
        submit: "Set up authenticator",
        action: async (v) => {
          const result = await post<{ totpURI: string; backupCodes: string[] }>(
            "/auth/two-factor/enable",
            v,
          );
          c.dialog({
            title: "Verify authenticator",
            fields: [
              {
                name: "code",
                label:
                  "Setup key: " +
                  new URL(result.totpURI).searchParams.get("secret") +
                  ". Save recovery codes: " +
                  result.backupCodes.join(", ") +
                  ". Enter your authenticator code.",
                required: true,
              },
            ],
            submit: "Verify authenticator",
            action: async (code) => {
              await post("/auth/two-factor/verify-totp", {
                code: code.code,
                trustDevice: false,
              });
              sessionChanged();
              notice(root, "Authenticator verified.");
            },
          });
        },
      });
      return;
    }
    if (
      c.portal === "admin" &&
      target.matches("button") &&
      /create staff account|assign|approv|reject|return|decision|issuance|certificate|suspend|revoke|reinstat|note|resolve|communicat|close|assess|review|publish|save|question|role|disable|lock|activ|manage|edit|export|download|request.*(?:info|clarification)|corrective|verified|verify|flag/i.test(
        label,
      )
    ) {
      stop(event);
      run(async () => {
        if (!(await staffAction(c, label, target)))
          notice(
            root,
            "Open the related record and use its authorized workflow action. No change has been made.",
            true,
          );
      }, target);
      return;
    }
    if (target instanceof HTMLAnchorElement && href?.startsWith("/")) {
      const url = new URL(href, window.location.origin);
      const base = c.portal ? "/" + c.portal : "";
      if (
        c.portal &&
        url.pathname.startsWith(base) &&
        c.query.get("organization") &&
        !url.searchParams.has("organization")
      )
        url.searchParams.set("organization", c.query.get("organization")!);
      if (href !== url.pathname + url.search) {
        stop(event);
        c.go(url.pathname + url.search);
      }
      return;
    }
    if (
      target.matches("button") &&
      /submit|confirm|send|save|publish|issue|create|delete|cancel.*request/i.test(
        label,
      )
    ) {
      stop(event);
      notice(
        root,
        "This action requires an authorized record and valid information. No change has been made.",
        true,
      );
    }
  }
  root.addEventListener("submit", submit, true);
  root.addEventListener("click", click, true);
  root.addEventListener("change", change, true);
  root.addEventListener("input", change, true);
  try {
    if (!auth) await load(c);
    if (!c.cancelled) {
      clearUnboundPlaceholders(c, slots);
      linkScope(root, c.portal, c.query);
      if (c.me)
        userIdentity(
          root,
          c.me.user.name,
          c.me.user.email,
          c.organization?.name,
        );
      toggleConditional(root);
    }
  } catch (error) {
    if (!c.cancelled) {
      clearUnboundPlaceholders(c, slots);
      const main = root.querySelector("main");
      if (!auth && c.portal && main) {
        const heading = document.createElement("h1");
        heading.className = main.querySelector("h1")?.className ?? "";
        heading.textContent = "Unable to load this page";
        const message = document.createElement("p");
        message.setAttribute("role", "alert");
        message.className = "font-body text-body-md p-4 rounded border";
        message.textContent = "The requested data could not be loaded. Please try again.";
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "px-4 py-2 rounded border";
        retry.textContent = "Try again";
        retry.addEventListener("click", () => window.location.reload());
        main.replaceChildren(heading, message, retry);
      } else notice(root, error, true);
    }
  }
  return () => {
    root.removeEventListener("submit", submit, true);
    root.removeEventListener("click", click, true);
    root.removeEventListener("change", change, true);
    root.removeEventListener("input", change, true);
    file.removeEventListener("change", onFile);
    file.remove();
    mobileToggle?.remove();
    root.querySelector("[data-admin-navigation]")?.remove();
  };
}
