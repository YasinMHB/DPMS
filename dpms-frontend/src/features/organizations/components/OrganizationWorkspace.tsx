"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { OrganizationPasswordRecovery } from "./OrganizationPasswordRecovery";
import { bindOrganizationRegistration } from "./registration-form";
import { submitOrganizationApplication } from "@/services/portal-workflows.service";
import { usePathname, useRouter } from "next/navigation";
import { mockDatabase } from "@/data/mockDatabase";
import { downloadDemoCertificate } from "@/lib/demo-certificate-pdf";
import {
  canAccessOrganizationRoute,
  getOrganizationAccount,
  getPendingOrganizationEmail,
  inviteOrganizationUser,
  loginOrganization,
  logoutOrganization,
  readOrganizationRecord,
  registerOrganizationAccount,
  resendOrganizationCode,
  saveOrganizationRecord,
  setupOrganization,
  updateOrganizationPassword,
  verifyOrganizationCode,
} from "@/services/organization.service";

const subscribe = (callback: () => void) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};
const signedIn = () => Boolean(getOrganizationAccount());
const serverSignedIn = () => false;
type Field = { value: string; checked?: boolean; label?: string };

export function OrganizationWorkspace({
  screen,
  state,
  children,
}: {
  screen: string;
  state?: string;
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [recoveryOpen, setRecoveryOpen] = useState(state === "recovery");
  const pathname = usePathname();
  const router = useRouter();
  const authenticated = useSyncExternalStore(
    subscribe,
    signedIn,
    serverSignedIn,
  );
  const route = pathname.replace(/^\/organizations\/?/, "") || "login";
  const isPublic = /^(login|register|verify)$/.test(route);
  const account = getOrganizationAccount();
  const allowed =
    isPublic ||
    (authenticated && !!account && canAccessOrganizationRoute(account, route));

  useEffect(() => {
    if (!allowed)
      router.replace(
        authenticated
          ? "/organizations/dashboard"
          : "/organizations/login",
      );
  }, [allowed, authenticated, router]);

  useEffect(() => {
    const element = rootRef.current;
    if (!element || !allowed) return;
    const root: HTMLDivElement = element;
    const registrationForm = route === "register" ? root.querySelector<HTMLFormElement>("form") : null;
    const registration = registrationForm ? bindOrganizationRegistration(registrationForm) : undefined;
    if (route === "settings/users") {
      const email = root.querySelector<HTMLInputElement>("#invite-panel input");
      if (email) { email.type = "email"; email.required = true; email.setAttribute("aria-label", "Invitee work email"); }
      const invitations = readOrganizationRecord("invitations") as { email: string; role: string }[] | undefined;
      const tbody = root.querySelector("tbody");
      tbody?.querySelectorAll("[data-demo-invitation]").forEach((row) => row.remove());
      if (tbody && invitations) invitations.forEach((invitation) => {
        const row = document.createElement("tr");
        row.dataset.demoInvitation = "true";
        ["Pending invitation", invitation.email, invitation.role, "Pending Approval"].forEach((value) => {
          const cell = document.createElement("td");
          cell.className = "py-3 px-gutter-md text-light-on-surface";
          cell.textContent = value;
          row.appendChild(cell);
        });
        tbody.appendChild(row);
      });
    }
    if (route === "verify") {
      const code = root.querySelector<HTMLInputElement>("form input");
      if (code) { code.maxLength = 20; code.value = mockDatabase.settings.demoVerificationCode; }
      const email = getPendingOrganizationEmail();
      if (email) root.querySelectorAll("strong").forEach((element) => {
        if (element.textContent === mockDatabase.organizationAccounts[0].email) element.textContent = email;
      });
    }
    const go = (path: string) => router.push("/organizations/" + path);
    const byId = (id: string) => root.querySelector<HTMLElement>("#" + id);
    const notice = (message: string) => {
      let element = root.querySelector<HTMLElement>("[data-org-notice]");
      if (!element) {
        element = document.createElement("p");
        element.dataset.orgNotice = "true";
        element.setAttribute("role", "status");
        element.className =
          "p-gutter-sm rounded bg-light-warning-tint text-light-on-warning-tint font-body text-body-sm";
        (root.querySelector("main") ?? root).prepend(element);
      }
      element.textContent = message;
    };
    const fields = (container: Element = root) =>
      Array.from(
        container.querySelectorAll<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >("input:not([type=password]):not([type=file]), textarea, select"),
      );
    const wizard = route.match(/^registration\/wizard\/(\d)$/);
    const saveFields = (key: string, container: Element = root) => {
      const values: Field[] = fields(container).map((field) => ({
        value: field.value,
        ...(field instanceof HTMLInputElement &&
        /^(checkbox|radio)$/.test(field.type)
          ? {
              checked: field.checked,
              label: field.closest("label")?.textContent?.trim() ?? "",
            }
          : {}),
      }));
      return saveOrganizationRecord(key, values);
    };
    const restoreFields = (key: string) => {
      const saved = readOrganizationRecord(key) as Field[] | undefined;
      if (!saved) return;
      fields().forEach((field, index) => {
        if (!saved[index]) return;
        if (
          field instanceof HTMLInputElement &&
          saved[index].checked !== undefined
        )
          field.checked = saved[index].checked!;
        else field.value = saved[index].value;
      });
    };
    if (wizard) {
      restoreFields("wizard-" + wizard[1]);
      root.querySelectorAll<HTMLElement>("label").forEach((label) => {
        if (label.textContent?.includes("*"))
          label
            .querySelectorAll<
              HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
            >("input, select, textarea")
            .forEach((field) => {
              field.required = true;
            });
      });
    }
    if (route === "compliance/questionnaire") restoreFields("compliance");
    if (route === "settings/notifications") restoreFields("notifications");
    if (route === "registration/review") {
      const sections = root.querySelectorAll<HTMLElement>(
        "#review-view section",
      );
      sections.forEach((section, index) => {
        const changed = readOrganizationRecord("wizard-changed-" + (index + 1));
        const values = readOrganizationRecord("wizard-" + (index + 1)) as
          | Field[]
          | undefined;
        const link = section.querySelector<HTMLAnchorElement>("a");
        if (link) {
          link.href = "/organizations/registration/wizard/" + (index + 1);
          link.dataset.wizardEdit = String(index + 1);
        }
        if (!changed || !values) return;
        const summary = section.querySelector("p");
        if (summary)
          summary.textContent = values
            .filter((field) =>
              field.checked === undefined ? !!field.value : field.checked,
            )
            .map((field) =>
              field.checked === undefined
                ? field.value
                : field.label || field.value,
            )
            .join(" · ");
      });
    }
    if (
      route === "registration/status" &&
      (state === "draft" || state === "submitted")
    ) {
      const pill = byId("status-pill");
      if (pill) pill.textContent = state === "draft" ? "Draft" : "Submitted";
    }
    const validateWizard = () => {
      const invalid = fields().find((field) => !field.checkValidity());
      if (invalid) {
        invalid.reportValidity();
        return false;
      }
      return true;
    };
    const changeState = (name: string) =>
      router.push("/organizations/" + route + (name ? "?state=" + name : ""));
    const show = (id: string, toggle = false) => {
      const element = byId(id);
      if (element) element.hidden = toggle ? !element.hidden : false;
    };
    let paymentTimer: number | undefined;
    if (route === "payments/checkout" && state === "processing") {
      paymentTimer = window.setTimeout(() => {
        saveOrganizationRecord("payment", "succeeded");
        router.replace("/organizations/payments/checkout?state=succeeded");
      }, 1000);
    }
    let fileInput: HTMLInputElement | undefined;
    let fileTarget: HTMLElement | null = null;
    const fileRows = Array.from(root.querySelectorAll<HTMLElement>("button"))
      .filter((button) => button.textContent?.trim() === "Replace")
      .map((button) => button.parentElement?.parentElement);
    const updateFileRow = (target: HTMLElement, name: string) => {
      const row = target.parentElement?.parentElement;
      const index = fileRows.indexOf(row);
      const label = row?.querySelector<HTMLElement>("span.text-body-sm");
      if (index >= 0 && label) {
        label.textContent = name + " · Selected for demo";
        saveOrganizationRecord("document-" + index, name);
        saveOrganizationRecord("document-removed-" + index, false);
      } else saveOrganizationRecord("file-" + route, name);
      notice("Selected file for this demo: " + name);
    };
    if (wizard?.[1] === "5")
      fileRows.forEach((row, index) => {
        if (!row) return;
        const name = readOrganizationRecord("document-" + index);
        const label = row.querySelector<HTMLElement>("span.text-body-sm");
        if (typeof name === "string" && label)
          label.textContent = name + " · Selected for demo";
        row.hidden =
          readOrganizationRecord("document-removed-" + index) === true;
      });
    const selectFile = (target: HTMLElement) => {
      fileTarget = target;
      if (!fileInput) {
        fileInput = document.createElement("input");
        fileInput.type = "file";
        fileInput.hidden = true;
        root.appendChild(fileInput);
        fileInput.addEventListener("change", () => {
          const name = fileInput?.files?.[0]?.name;
          if (name && fileTarget) {
            updateFileRow(fileTarget, name);
          }
          if (fileInput) fileInput.value = "";
        });
      }
      fileInput.click();
    };
    function onClick(event: MouseEvent) {
      const target = (event.target as Element).closest<HTMLElement>(
        "button, a, [data-org-click]",
      );
      if (!target) return;
      const action = target.dataset.orgClick ?? "";
      const text = target.textContent?.trim() ?? "";
      if (target.dataset.wizardEdit) {
        event.preventDefault();
        go("registration/wizard/" + target.dataset.wizardEdit);
        return;
      }
      if (
        wizard &&
        target instanceof HTMLAnchorElement &&
        target.getAttribute("href") === "/organizations/registration/review"
      ) {
        if (!validateWizard()) {
          event.preventDefault();
          return;
        }
        saveFields("wizard-" + wizard[1]);
      }
      if (target.id === "sidebar-toggle") {
        event.preventDefault();
        const sidebar = byId("org-sidebar");
        sidebar?.classList.toggle("hidden");
        sidebar?.classList.toggle("flex");
        return;
      }
      if (
        target instanceof HTMLAnchorElement &&
        target.getAttribute("href") === "/organizations/login" &&
        account
      ) {
        logoutOrganization();
      }
      if (
        action.includes("signin-pass") ||
        action.includes("su-pass") ||
        action.includes("su-confirm")
      ) {
        event.preventDefault();
        const id = action.match(/getElementById\('([^']+)'\)/)?.[1];
        const input = id ? (byId(id) as HTMLInputElement | null) : null;
        if (input) input.type = input.type === "password" ? "text" : "password";
        return;
      }
      if (action.includes("recovery-notice")) {
        event.preventDefault();
        router.push("/forgot-password?portal=organization");
        return;
      }
      if (
        action.includes("goStep") ||
        action.includes("nextStep") ||
        action.includes("prevStep")
      ) {
        event.preventDefault();
        if (!wizard) return;
        const current = Number(wizard[1]);
        const explicit = action.match(/goStep\((\d)\)/)?.[1];
        const next = explicit
          ? Number(explicit)
          : action.includes("prevStep")
            ? current - 1
            : current + 1;
        if (next > current && !validateWizard()) return;
        saveFields("wizard-" + current);
        if (next > 6) go("registration/review");
        else if (next >= 1) go("registration/wizard/" + next);
        return;
      }
      if (action.includes("draft-saved-badge")) {
        event.preventDefault();
        if (wizard) saveFields("wizard-" + wizard[1]);
        show("draft-saved-badge");
        return;
      }
      if (action.includes("setReviewMode")) {
        event.preventDefault();
        if (action.includes("confirmed")) {
          if (text.includes("Submit Application")) {
            if (!submitOrganizationApplication()) { notice("An organization administrator must submit this application."); return; }
            saveOrganizationRecord("registration-submitted", true);
          }
          changeState("submitted");
        } else changeState("");
        return;
      }
      if (action.includes("setStatus")) {
        event.preventDefault();
        const value = action.match(/'([^']+)'/)?.[1];
        changeState(
          value === "moreinfo"
            ? "more-info"
            : value === "review"
              ? ""
              : (value ?? ""),
        );
        return;
      }
      if (action.includes("setVersion")) {
        event.preventDefault();
        changeState(action.includes("v1") ? "v1" : "");
        return;
      }
      if (action.includes("filterReq")) {
        event.preventDefault();
        const filter = action.match(/'([^']+)'/)?.[1] ?? "all";
        root.querySelectorAll<HTMLElement>("tr[data-status]").forEach((row) => {
          row.hidden = filter !== "all" && row.dataset.status !== filter;
        });
        root
          .querySelectorAll<HTMLElement>('[data-org-click^="filterReq"]')
          .forEach((button) => {
            const active = button === target;
            button.classList.toggle("bg-light-primary", active);
            button.classList.toggle("text-white", active);
            button.classList.toggle("bg-light-surface-card", !active);
            button.classList.toggle("border", !active);
            button.classList.toggle("border-light-outline-variant", !active);
            button.classList.toggle("text-primary-navy", !active);
            button.setAttribute("aria-pressed", String(active));
          });
        return;
      }
      if (action.includes("setSetupState")) {
        event.preventDefault();
        const input =
          byId("setup-join-form")?.querySelector<HTMLInputElement>("input");
        if (!input?.value.trim()) {
          notice("Enter an organization registration number.");
          return;
        }
        saveOrganizationRecord("access-request", input.value.trim());
        changeState("pending");
        return;
      }
      if (action.includes("setPayState")) {
        event.preventDefault();
        if (action.includes("ready")) {
          changeState("");
          return;
        }
        changeState("processing");
        return;
      }
      if (action.includes("document.getElementById")) {
        event.preventDefault();
        const id = action.match(/getElementById\('([^']+)'\)/)?.[1];
        if (id) {
          if (id === "invite-sent") {
            const panel = byId("invite-panel");
            const email = panel?.querySelector<HTMLInputElement>(
              'input[type="email"]',
            );
            if (!email?.checkValidity() || !email.value) {
              email?.reportValidity();
              return;
            }
            const result = inviteOrganizationUser(email.value, panel?.querySelector("select")?.value ?? "");
            if (result !== "sent") {
              notice(result === "duplicate" ? "This email already has access or a pending invitation." : "Unable to request access for this user.");
              return;
            }
            changeState("sent");
            return;
          }
          if (id === "invite-panel") { changeState("invite"); return; }
          if (id === "cmp-draft") {
            const form = target.closest("form");
            if (form) saveFields("compliance", form);
          }
          if (id === "amend-sent" || id === "renewal-msg")
            saveOrganizationRecord(id, true);
          show(id, action.includes("!document"));
        }
        return;
      }
      if (text.includes("Resend verification code")) {
        event.preventDefault();
        notice(
          resendOrganizationCode()
            ? "Demo verification code refreshed."
            : "Register or sign in to request a demo code.",
        );
      } else if (
        text.includes("Select File") ||
        text.includes("Replace File") ||
        text === "Replace" ||
        text === "Upload Another"
      ) {
        event.preventDefault();
        selectFile(target);
      } else if (text === "Remove") {
        event.preventDefault();
        const row = target.parentElement?.parentElement;
        if (row) row.hidden = true;
        const index = fileRows.indexOf(row);
        if (index >= 0)
          saveOrganizationRecord("document-removed-" + index, true);
      } else if (text.includes("Download Certificate PDF")) {
        event.preventDefault();
        const certificate = mockDatabase.certificates[0];
        if (certificate && !state) downloadDemoCertificate(certificate);
        else notice("No issued certificate is available in this demo state.");
      } else if (text.includes("Copy Verification Link")) {
        event.preventDefault();
        const certificate = mockDatabase.certificates[0];
        if (!certificate || !navigator.clipboard) {
          notice("Clipboard access is unavailable.");
          return;
        }
        void navigator.clipboard
          .writeText(
            window.location.origin +
              "/verify-certificate?ref=" +
              encodeURIComponent(certificate.verificationReference),
          )
          .then(() => notice("Demo verification link copied."))
          .catch(() => notice("Clipboard access is unavailable."));
      }
    }
    function onChange(event: Event) {
      const target = event.target as HTMLElement;
      if (wizard && target.matches("input, select, textarea")) {
        saveFields("wizard-" + wizard[1]);
        saveOrganizationRecord("wizard-changed-" + wizard[1], true);
      }
      const action = target.dataset.orgChange;
      const id = action?.match(/getElementById\('([^']+)'\)/)?.[1];
      if (id) {
        const element = byId(id);
        if (element) element.hidden = action?.includes("hidden=true") ?? false;
      }
    }
    function onSubmit(event: SubmitEvent) {
      const form = event.target as HTMLFormElement;
      if (form.dataset.orgRecovery) return;
      event.preventDefault();
      const inputs = Array.from(
        form.querySelectorAll<HTMLInputElement>("input"),
      );
      const passwordInputs = inputs.filter(
        (input) => input.type === "password" || /pass|confirm/.test(input.id),
      );
      if (route === "login") {
        const email =
          form.querySelector<HTMLInputElement>('input[type="email"]')?.value ??
          "";
        const password =
          form.querySelector<HTMLInputElement>("#signin-pass")?.value ?? "";
        const result = loginOrganization(email, password);
        if (result === "ok") go("dashboard");
        else if (result === "verify") go("verify");
        else notice("The work email or password is incorrect.");
      } else if (route === "register") {
        if (!registration?.validate()) return;
        const email =
          form.querySelector<HTMLInputElement>('input[type="email"]')?.value ??
          "";
        const password = passwordInputs[0]?.value ?? "";
        const name = inputs[0]?.value ?? "";
        if (
          password.length < 8 ||
          password !== passwordInputs[1]?.value ||
          !form.querySelector<HTMLInputElement>('input[type="checkbox"]')
            ?.checked ||
          !registerOrganizationAccount(name, email, password)
        ) {
          registration.showEmailError("An account with this email already exists.");
          return;
        }
        go("register?state=created");
      } else if (route === "verify") {
        if (state === "verified" && getOrganizationAccount()) {
          go(getOrganizationAccount()?.organizationId ? "dashboard" : "setup");
        } else if (verifyOrganizationCode(inputs[0]?.value ?? ""))
          changeState("verified");
        else notice("The verification code is invalid or expired. Use 123456 or request a new code.");
      } else if (route === "setup") {
        const result = setupOrganization(
          inputs[0]?.value ?? "",
          inputs[1]?.value ?? "",
        );
        if (result === "created") go("registration");
        else if (result === "duplicate") changeState("duplicate");
        else notice("Enter a legal name and registration number.");
      } else if (route === "settings/security") {
        if (
          updateOrganizationPassword(
            passwordInputs[0]?.value ?? "",
            passwordInputs[1]?.value ?? "",
          )
        )
          changeState("updated");
        else
          notice(
            "Check the current password and use at least eight characters for the new password.",
          );
      } else if (route === "compliance/questionnaire") {
        saveFields("compliance", form);
        changeState("submitted");
      } else if (route === "breaches/report") {
        saveFields("breach", form);
        changeState("submitted");
      } else if (route === "settings/notifications") {
        saveFields("notifications", form);
        changeState("saved");
      } else if (route === "registration/respond") {
        saveFields("registration-response", form);
        changeState("sent");
      } else if (
        route === "complaints/details" ||
        route === "requests/details"
      ) {
        saveFields(route + "-response", form);
        changeState("sent");
      } else {
        const id = form.dataset.orgSubmit?.match(
          /getElementById\('([^']+)'\)/,
        )?.[1];
        if (id) {
          saveFields(id, form);
          show(id);
        }
      }
    }
    const dropButton = Array.from(
      root.querySelectorAll<HTMLElement>("button"),
    ).find((button) => button.textContent?.trim() === "Select File");
    const dropZone = dropButton?.parentElement;
    const onDragOver = (event: DragEvent) => {
      event.preventDefault();
    };
    const onDrop = (event: DragEvent) => {
      event.preventDefault();
      const name = event.dataTransfer?.files[0]?.name;
      if (name && dropButton) updateFileRow(dropButton, name);
    };
    dropZone?.addEventListener("dragover", onDragOver);
    dropZone?.addEventListener("drop", onDrop);
    root.addEventListener("click", onClick, true);
    root.addEventListener("change", onChange);
    root.addEventListener("input", onChange);
    root.addEventListener("submit", onSubmit, true);
    return () => {
      root.removeEventListener("click", onClick, true);
      root.removeEventListener("change", onChange);
      root.removeEventListener("input", onChange);
      root.removeEventListener("submit", onSubmit, true);
      registration?.cleanup();
      dropZone?.removeEventListener("dragover", onDragOver);
      dropZone?.removeEventListener("drop", onDrop);
      if (paymentTimer) window.clearTimeout(paymentTimer);
      fileInput?.remove();
    };
  }, [allowed, pathname, route, router, screen, state, account]);

  if (!allowed) return null;
  return (
    <div ref={rootRef} key={screen}>
      {children}
      {recoveryOpen && route === "login" && <OrganizationPasswordRecovery onClose={() => {
        setRecoveryOpen(false);
        if (state === "recovery") router.replace("/organizations/login");
      }} />}
    </div>
  );
}
