"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { mockDatabase } from "@/data/mockDatabase";
import { AdminAccountDialog } from "./AdminAccountDialog";
import { AdminActionDialog, type AdminAction } from "./AdminActionDialog";
import { addBuilderQuestion, readBuilder, showAdminPreview, type BuilderDraft } from "./adminInteractions";
import {
  addAdminRequest, canAccessAdminRoute, certificateDecision, createStaffAccount, getAdminApplication, getAdminOrganization,
  getAdminAuditEvents, getAdminSourceRows, getLastStaffIdentifier, getPendingStaffEmail, getStaffAccount,
  getStaffAttemptsRemaining, readAdminChange,
  requestStaffReset, resetStaffPassword, resendStaffCode, saveAdminChange, signOutStaff,
  staffLogin, verifyStaffCode, verifyStaffResetCode,
} from "@/services/admin.service";

const subscribe = (callback: () => void) => {
  window.addEventListener("dpms-staff-session", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("dpms-staff-session", callback);
    window.removeEventListener("storage", callback);
  };
};
const sessionSnapshot = () => getStaffAccount()?.id ?? "";
const serverSnapshot = () => "";
const publicRoutes = /^(login|two-factor|recovery|restricted)$/;
const labelOf = (element: HTMLElement) => {
  const copy = element.cloneNode(true) as HTMLElement;
  copy.querySelectorAll("[aria-hidden=true], .material-symbols-outlined").forEach((icon) => icon.remove());
  return copy.textContent?.replace(/\s+/g, " ").trim() ?? "";
};

function downloadTable(root: HTMLElement, format: "csv" | "pdf", suppliedRows?: string[][]) {
  const table = root.querySelector("main table, table");
  const rows = suppliedRows ?? (table ? Array.from(table.querySelectorAll("tr")).filter((row) => !row.hidden)
    .map((row) => Array.from(row.querySelectorAll("th,td")).map((cell) => labelOf(cell as HTMLElement))) : []);
  if (!rows.length) return false;
  let content: string;
  if (format === "csv") content = rows.map((row) => row.map((cell) => '"' + cell.replace(/"/g, '""') + '"').join(",")).join("\n");
  else {
    const lines = rows.map((row) => row.join(" | ").replace(/[^\x20-\x7e]/g, "?").slice(0, 110));
    const stream = "BT /F1 10 Tf 40 800 Td 14 TL " + lines.slice(0, 52).map((line, index) =>
      (index ? "T* " : "") + "(" + line.replace(/[\\()]/g, "\\$&") + ") Tj").join("\n") + "\nET";
    const objects = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>", "<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream"];
    content = "%PDF-1.4\n";
    const offsets = [0];
    objects.forEach((obj, i) => { offsets.push(content.length); content += (i + 1) + " 0 obj\n" + obj + "\nendobj\n"; });
    const start = content.length;
    content += "xref\n0 6\n0000000000 65535 f \n" + offsets.slice(1).map((n) => String(n).padStart(10, "0") + " 00000 n \n").join("");
    content += "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + start + "\n%%EOF";
  }
  const url = URL.createObjectURL(new Blob([content], { type: format === "csv" ? "text/csv" : "application/pdf" }));
  const link = document.createElement("a");
  link.href = url; link.download = "dpms-demo-report." + format; link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export function AdminWorkspace({ screen, state, reference, children }: {
  screen: string; state?: string; reference?: string; children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [accountDialog, setAccountDialog] = useState(false);
  const [actionDialog, setActionDialog] = useState<AdminAction | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const session = useSyncExternalStore(subscribe, sessionSnapshot, serverSnapshot);
  const route = pathname.replace(/^\/admin\/?/, "") || "login";
  const account = getStaffAccount();
  const allowed = publicRoutes.test(route) || (!!session && canAccessAdminRoute(account, route));

  useEffect(() => {
    if (!allowed) router.replace(session ? "/admin/dashboard" : "/admin/login?state=expired");
    else if (route === "two-factor" && state === "verified" && !session) router.replace("/admin/login?state=expired");
  }, [allowed, session, router, route, state]);

  useEffect(() => {
    const element = rootRef.current;
    if (!element || !allowed) return;
    const root: HTMLDivElement = element;
    const navigation = root.querySelector('nav[aria-label="Primary Navigation"]')?.closest("aside");
    let mobileToggle: HTMLButtonElement | undefined;
    if (navigation?.classList.contains("hidden") && !root.querySelector('[aria-label="Open navigation"]')) {
      const header = root.querySelector("header");
      if (header) {
        mobileToggle = document.createElement("button");
        mobileToggle.type = "button"; mobileToggle.setAttribute("aria-label", "Open navigation");
        mobileToggle.className = "lg:hidden p-2 rounded-admin text-admin-light-on-surface-variant";
        const icon = document.createElement("span");
        icon.className = "material-symbols-outlined text-[20px]"; icon.textContent = "menu";
        mobileToggle.append(icon); header.prepend(mobileToggle);
      }
    }
    let questionType = "Short Text";
    let reportCategory = 0;
    let reportRows: string[][] = mockDatabase.adminReports.registrationSummary;
    const reportOptions = mockDatabase.adminReports.options;
    const updateReport = () => {
      const select = root.querySelector<HTMLSelectElement>('select[aria-label="Report type"]');
      const heading = root.querySelector<HTMLElement>("main h3");
      const article = heading?.closest("article");
      if (!select || !heading || !article) return;
      const type = select.value;
      const start = root.querySelector<HTMLInputElement>('[aria-label="Start date"]')?.value ?? "";
      const end = root.querySelector<HTMLInputElement>('[aria-label="End date"]')?.value ?? "";
      const summary = reportCategory === 0 && type === reportOptions[0][0];
      const datesChanged = root.querySelectorAll<HTMLInputElement>('main input[type="date"]');
      const original = summary && Array.from(datesChanged).every((input) => input.value === input.defaultValue);
      const invalid = !!start && !!end && start > end;
      const endInput = root.querySelector<HTMLInputElement>('[aria-label="End date"]');
      endInput?.setCustomValidity(invalid ? "End date must follow the start date." : "");
      heading.textContent = "Preview: " + type;
      const existing = article.querySelector("[data-admin-report]");
      existing?.remove();
      Array.from(article.children).forEach((child) => {
        if (!child.matches("header")) (child as HTMLElement).hidden = !original || invalid;
      });
      if (original && !invalid) { reportRows = mockDatabase.adminReports.registrationSummary; return; }
      const prefix = summary ? "09" : reportCategory === 0 ? (type === reportOptions[0][2] ? "09" : "06") : mockDatabase.adminReports.prefixes[reportCategory];
      const columns = prefix === "09" ? ["Reference", "Organization", "Type", "Submitted", "Status", "Reviewer", "Progress"] :
        mockDatabase.adminReports.columns[reportCategory];
      const source = prefix && !invalid ? getAdminSourceRows(prefix) : [];
      const matching = source.filter((row) => {
        const date = row.find((cell) => /^\d{4}-\d{2}-\d{2}$/.test(cell));
        return !date || ((!start || date >= start) && (!end || date <= end));
      });
      const rows = matching.map((row) => row.slice(0, columns.length));
      if (summary && matching.length) {
        const statuses = [...new Set(matching.map((row) => row[4]))];
        reportRows = [["Status", "Sample count"], ...statuses.map((status) => [status, String(matching.filter((row) => row[4] === status).length)])];
        heading.textContent = "Preview: Registration Status Summary (source sample)";
      } else reportRows = rows.length ? [columns, ...rows] : [];
      const panel = document.createElement("div");
      panel.dataset.adminReport = "true";
      panel.className = "overflow-x-auto font-admin-body text-admin-body-sm";
      if (!rows.length) panel.textContent = invalid ? "Choose a valid date range." : "No matching tabular source records are available.";
      else {
        const table = document.createElement("table");
        table.className = "w-full text-left";
        for (const [index, row] of reportRows.entries()) {
          const tr = document.createElement("tr");
          row.forEach((value) => {
            const cell = document.createElement(index ? "td" : "th");
            cell.className = "border-b border-admin-light-outline-variant p-2"; cell.textContent = value; tr.append(cell);
          });
          table.append(tr);
        }
        panel.append(table);
      }
      article.append(panel);
    };
    const draft = route === "compliance/builder" ? readAdminChange("compliance/builder:demo") as BuilderDraft | undefined : undefined;
    if (draft) {
      const title = root.querySelector<HTMLInputElement>("main input");
      const instructions = root.querySelector<HTMLTextAreaElement>("main textarea");
      if (title) title.value = draft.title;
      if (instructions) instructions.value = draft.instructions;
      draft.questions.forEach((question) => addBuilderQuestion(root, question.type, question.text));
    }
    const go = (path: string) => {
      const carry = reference && /^(applications|certificates|complaints|requests|organizations)\//.test(path) &&
        !/[?&]ref=/.test(path) ? (path.includes("?") ? "&" : "?") + "ref=" + encodeURIComponent(reference) : "";
      router.push("/admin/" + path + carry);
    };
    const notice = (message: string) => {
      let box = root.querySelector<HTMLElement>("[data-admin-notice]");
      if (!box) {
        box = document.createElement("p");
        box.dataset.adminNotice = "true"; box.setAttribute("role", "status");
        box.className = "p-3 rounded-admin bg-admin-light-secondary-container text-admin-light-on-secondary-container font-admin-body text-admin-body-sm";
        (root.querySelector("main") ?? root).prepend(box);
      }
      box.textContent = message;
    };
    const inputs = () => Array.from(root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("input,textarea,select"));
    const values = () => inputs().map((input) => input.value);
    const valid = () => {
      const invalid = inputs().find((input) => !input.disabled && !input.checkValidity());
      if (invalid) { invalid.reportValidity(); return false; }
      return true;
    };
    const record = (key: string, value: unknown) =>
      saveAdminChange(key + ":" + (reference ?? (key === "applications" ? "0142" : "demo")), value);
    const payload = () => inputs().filter((input) => !(input instanceof HTMLInputElement && input.type === "password"))
      .map((input) => ({ value: input.value, checked: input instanceof HTMLInputElement ? input.checked : undefined }));
    if (route === "login") {
      const email = root.querySelector<HTMLInputElement>('input[placeholder="officer@dpa.gov.so"]');
      const password = root.querySelector<HTMLInputElement>('input[type="password"]');
      if (email && !email.disabled) email.value = state === "invalid" ? getLastStaffIdentifier() : mockDatabase.staffAccounts[0].email;
      if (password && !password.disabled && password.value.includes("•")) password.value = state === "invalid" ? "" : mockDatabase.staffAccounts[0].password;
    }
    if (route === "two-factor" || (route === "recovery" && state === "code")) {
      const code = root.querySelector<HTMLInputElement>("input");
      if (code) { code.maxLength = 20; code.value = state === "invalid" ? "" : mockDatabase.settings.demoVerificationCode; }
    }
    if (route === "recovery" && state === "password") {
      root.querySelectorAll<HTMLInputElement>('input[type="password"]').forEach((input) => { input.value = ""; });
    }
    const replaceText = (container: Element, before: string, after: string) => {
      if (!before || before === after) return;
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        if (node.textContent?.includes(before)) node.textContent = node.textContent.replaceAll(before, after);
      }
    };
    const pendingEmail = getPendingStaffEmail();
    if (pendingEmail && (route === "two-factor" || (route === "recovery" && state === "code"))) {
      const main = root.querySelector("main");
      if (main) replaceText(main, "a.hassan@dpa.gov.so", pendingEmail);
    }
    if (route === "two-factor" && state === "verified" && account) {
      replaceText(root, "Assigned Role: DPA Officer", "Assigned Role: " + account.role);
    }
    if (route === "login" && state === "invalid") {
      const main = root.querySelector("main");
      if (main) replaceText(main, "2 attempts remaining", getStaffAttemptsRemaining() + " attempts remaining");
    }
    const addDetail = (title: string, entries: [string, string][]) => {
      const panel = document.createElement("section");
      panel.className = "p-5 rounded-admin-md border border-admin-light-outline-variant bg-admin-light-surface-container-lowest flex flex-col gap-3";
      const heading = document.createElement("h2");
      heading.className = "font-admin-title text-admin-title-lg text-admin-light-primary";
      heading.textContent = title;
      const list = document.createElement("dl");
      list.className = "grid grid-cols-1 sm:grid-cols-2 gap-3 font-admin-body text-admin-body-sm";
      for (const [name, value] of entries) {
        const item = document.createElement("div");
        const term = document.createElement("dt");
        term.className = "text-admin-light-on-surface-variant"; term.textContent = name;
        const detail = document.createElement("dd");
        detail.className = "text-admin-light-primary"; detail.textContent = value;
        item.append(term, detail); list.append(item);
      }
      panel.append(heading, list); (root.querySelector("main") ?? root).append(panel);
      return panel;
    };
    if (account) {
      const shellParts = [root.querySelector("aside"), root.querySelector("header")].filter((part): part is HTMLElement => !!part);
      const initials = account.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
      const nameParts = account.name.split(/\s+/);
      for (const part of shellParts) {
        for (const staff of mockDatabase.staffAccounts) {
          replaceText(part, staff.name, account.name);
          replaceText(part, staff.name.split(/\s+/).map((word) => word[0]).slice(0, 2).join("").toUpperCase(), initials);
        }
        replaceText(part, "H. Warsame", nameParts[0][0] + ". " + nameParts.slice(-1)[0]);
        replaceText(part, "A. Hassan", nameParts[0][0] + ". " + nameParts.slice(-1)[0]);
        part.querySelectorAll("p").forEach((p) => {
          if (["DPA Officer", "Super Admin", "Admin"].includes(p.textContent?.trim() ?? "")) p.textContent = account.role;
        });
      }
    }
    if (route === "applications/review" && reference && reference !== "0142") {
      const app = getAdminApplication(reference);
      const main = root.querySelector("main");
      const header = main?.querySelector("section");
      if (app && main && header) {
        replaceText(main, "Hormuud Telecom Somalia", app.name);
        replaceText(root, "APP-2026-0142", app.reference);
        replaceText(header, "2026-12-14", app.submitted);
        replaceText(header, "Halima Warsame", app.reviewer);
        replaceText(header, "Under Review", app.status);
        const progress = header.lastElementChild as HTMLElement | null;
        if (progress) progress.hidden = true;
        Array.from(main.children).forEach((child) => { if (child !== header) (child as HTMLElement).hidden = true; });
        const missing = document.createElement("p");
        missing.className = "p-4 rounded-admin-md border border-admin-light-outline-variant bg-admin-light-surface-container-low font-admin-body text-admin-body-sm";
        missing.textContent = "The source provides queue details for this application. Its full submission and document snapshot are unavailable in the demo.";
        main.appendChild(missing);
      } else notice("Application reference not found in the supplied demo records.");
    }
    if (route === "organizations/record" && reference) {
      const organization = getAdminOrganization(reference);
      const original = getAdminOrganization();
      const main = root.querySelector("main");
      if (organization && original && main && organization.registration !== original.registration) {
        replaceText(main, original.name, organization.name);
        replaceText(main, original.registration, organization.registration);
        const cards = Array.from(main.children).find((child) => child.classList.contains("grid"));
        if (cards instanceof HTMLElement) cards.hidden = true;
        const detail = document.createElement("p");
        detail.className = "p-4 rounded-admin-md border border-admin-light-outline-variant bg-admin-light-surface-container-low font-admin-body text-admin-body-sm";
        detail.textContent = organization.type + " · " + organization.role + " · " + organization.status + " · " + organization.certificate +
          ". Additional record details are unavailable in the supplied demo.";
        main.appendChild(detail);
      } else if (!organization) notice("Organization reference not found in the supplied demo records.");
    }
    const recordViews: Record<string, [string, string[]]> = {
      requests: ["34", ["Reference", "Organization", "Complaint", "Subject", "Status", "Officer"]],
      finance: ["52", ["Invoice", "Organization", "Application", "Date", "Amount", "Status"]],
      "corrective-actions": ["45", ["Reference", "Organization", "Related record", "Action", "Evidence", "Status"]],
      "certificates/renewals": ["21", ["Reference", "Organization", "Certificate", "Due date", "Documents", "Status"]],
      "complaints/review": ["24", ["Reference", "Date", "Category", "Organization", "Officer", "Status"]],
      "complaints/investigation": ["24", ["Reference", "Date", "Category", "Organization", "Officer", "Status"]],
      "complaints/closure": ["24", ["Reference", "Date", "Category", "Organization", "Officer", "Status"]],
    };
    if (reference && recordViews[route]) {
      const [prefix, labels] = recordViews[route];
      const suffix = reference.match(/(\d+)$/)?.[1];
      const row = getAdminSourceRows(prefix).find((item) => suffix && Number(item[0].match(/(\d+)$/)?.[1]) === Number(suffix));
      const main = root.querySelector("main");
      if (row && main) {
        if (route.startsWith("complaints/") && !main.textContent?.includes(row[0])) {
          Array.from(main.children).forEach((child) => { (child as HTMLElement).hidden = true; });
          const panel = addDetail("Complaint " + row[0], labels.map((label, index) => [label, row[index] ?? ""]));
          const next = document.createElement("button");
          next.type = "button";
          next.dataset.adminCaseAction = route === "complaints/review" ? "investigate" : "findings";
          next.className = "self-start rounded-admin bg-admin-light-secondary px-3 py-2 text-admin-light-on-secondary";
          next.textContent = route === "complaints/review" ? "Open Investigation Workspace" : "Record Findings";
          panel.append(next);
          notice("Full case documents are unavailable for this queue record in the supplied demo.");
        } else if (!route.startsWith("complaints/")) {
          const entries: [string, string][] = labels.map((label, index) => [label, row[index] ?? ""]);
          const details = readAdminChange("requests:" + row[0]) as { details?: string } | undefined;
          if (route === "requests" && details?.details) entries.push(["Questions & Required Evidence", details.details]);
          addDetail("Selected record · " + row[0], entries);
        }
      } else if (!row && !main?.textContent?.includes(reference) && !main?.textContent?.includes("CMP-2026-" + suffix)) notice("This reference is unavailable in the supplied demo records.");
    }
    if (route === "users") {
      const body = root.querySelector<HTMLTableSectionElement>("main tbody");
      const template = body?.querySelector("tr");
      for (const staff of mockDatabase.staffAccounts.slice(3)) {
        if (!body || !template) break;
        const row = template.cloneNode(true) as HTMLTableRowElement;
        const cells = [staff.name, staff.email, staff.role, "Demo provisioning", "Active", "This session"];
        Array.from(row.cells).forEach((cell, index) => { cell.textContent = cells[index] ?? ""; });
        body.append(row);
      }
    }
    if (route === "requests" && !reference) {
      const body = root.querySelector<HTMLTableSectionElement>("main tbody");
      const template = body?.querySelector("tr");
      getAdminSourceRows("34").filter((row) => row[0].startsWith("REQ-DEMO-")).reverse().forEach((values) => {
        if (!body || !template) return;
        const row = template.cloneNode(true) as HTMLTableRowElement;
        Array.from(row.cells).forEach((cell, index) => {
          if (index < 6) cell.textContent = values[index] ?? "";
          else {
            const button = document.createElement("button");
            button.type = "button"; button.textContent = "View Details";
            button.dataset.adminRequest = values[0];
            button.className = "font-admin-label text-admin-light-secondary hover:underline";
            cell.replaceChildren(button);
          }
        });
        body.prepend(row);
      });
    }
    if (route === "audit") {
      const body = root.querySelector<HTMLTableSectionElement>("main tbody");
      const template = body?.querySelector("tr");
      getAdminAuditEvents().slice().reverse().forEach((entry, index) => {
        if (!body || !template) return;
        const row = template.cloneNode(true) as HTMLTableRowElement;
        const cells = ["DEMO-" + (index + 1), entry.actor, entry.action, "Demo", "—", entry.at, "Recorded"];
        Array.from(row.cells).forEach((cell, position) => { cell.textContent = cells[position] ?? ""; });
        body.prepend(row);
      });
    }
    if (route === "applications") {
      root.querySelectorAll<HTMLTableRowElement>("main tbody tr").forEach((row) => {
        const ref = row.cells[0]?.textContent?.trim().slice(-4);
        const change = ref ? readAdminChange("applications:" + ref) as { status?: string } | undefined : undefined;
        if (change?.status && row.cells[4]) {
          const badge = row.cells[4].querySelector("span") ?? row.cells[4];
          badge.textContent = change.status;
        }
      });
    }
    if (account) {
      const saved = readAdminChange(route + ":" + (reference ?? "demo"));
      if (Array.isArray(saved) && route === "settings") inputs().forEach((input, index) => {
        const item = saved[index] as { value: string; checked?: boolean } | undefined;
        if (!item) return;
        if (input instanceof HTMLInputElement && input.type === "checkbox") input.checked = !!item.checked;
        else input.value = item.value;
      });
    }
    const filterTables = () => {
      const search = root.querySelector<HTMLInputElement>('main input[type="search"]');
      if (!search) return;
      const selects = Array.from(root.querySelectorAll<HTMLSelectElement>("main select"));
      const terms = search?.value.trim().toLowerCase() ?? "";
      root.querySelectorAll<HTMLTableRowElement>("main tbody tr").forEach((row) => {
        const text = row.textContent?.toLowerCase() ?? "";
        const matches = selects.every((select) => {
          const value = select.selectedOptions[0]?.textContent?.trim().toLowerCase() ?? "";
          return !value || /^(all|any|select)/.test(value) || text.includes(value.replace(" / ", " ")) ||
            text.includes(value.split(" / ")[0]);
        });
        row.hidden = !text.includes(terms) || !matches;
      });
    };
    const onInput = (event: Event) => {
      const target = event.target as HTMLElement;
      if (route === "dashboard" && target.matches('select[aria-label="Timeframe filter"]')) {
        const value = (target as HTMLSelectElement).value;
        const heading = Array.from(root.querySelectorAll("main h2")).find((item) => item.textContent?.includes("Registrations & Complaints Trend"));
        if (heading) heading.textContent = "Registrations & Complaints Trend (" + value + ")";
        if (value !== "Year-to-Date (2026)") showAdminPreview(root, "Timeframe data",
          "The supplied dashboard contains monthly sample totals for July through December 2026. Additional periods and daily totals are unavailable.");
        else root.querySelector("[data-admin-preview]")?.remove();
      }
      if (route === "reports" && target.matches('select[aria-label="Report type"], input[type="date"]')) updateReport();
      if (target.matches('main input[type="search"], main select')) filterTables();
    };
    const onSubmit = (event: Event) => {
      event.preventDefault();
      if (route === "login") {
        const email = root.querySelector<HTMLInputElement>('input[placeholder="officer@dpa.gov.so"]')?.value ?? "";
        const password = root.querySelector<HTMLInputElement>('input[type="password"]')?.value ?? "";
        const result = staffLogin(email, password);
        if (result === "two-factor") go("two-factor");
        else if (result === "ok") go("dashboard");
        else go("login?state=" + (result === "locked" ? "locked" : "invalid"));
      } else if (route === "two-factor") {
        if (state === "verified" && account) { go("dashboard"); return; }
        if (verifyStaffCode(values()[0] ?? "")) go("two-factor?state=verified");
        else go("two-factor?state=invalid");
      } else if (route === "dashboard") {
        const search = root.querySelector<HTMLInputElement>('header input[type="search"]')?.value.trim();
        if (search) go("organizations?q=" + encodeURIComponent(search));
      }
    };
    const onClick = (event: MouseEvent) => {
      const target = (event.target as Element).closest<HTMLElement>("button, a, tbody tr");
      const overlay = root.querySelector<HTMLElement>("[data-admin-navigation]");
      if (overlay && (event.target === overlay || target?.closest("[data-admin-navigation]") && target.matches("a, [data-admin-close-navigation]"))) {
        event.preventDefault();
        const href = target?.getAttribute("href");
        overlay.remove();
        if (href) router.push(href);
        return;
      }
      if (!target) return;
      if (target.closest("[data-admin-preview]")) return;
      if (target.matches("a")) {
        if (route === "settings" && labelOf(target).includes("Manage Lists")) {
          event.preventDefault();
          setActionDialog({ title: "Reference Data & Notification Templates", key: "settings/reference-data:demo",
            prompt: "Proposed list or template changes" });
          return;
        }
        if (route === "organizations" && target.getAttribute("href") === "/admin/organizations/record") {
          const row = target.closest("tr") as HTMLTableRowElement | null;
          const ref = row?.cells[1]?.textContent?.trim();
          if (ref) { event.preventDefault(); go("organizations/record?ref=" + encodeURIComponent(ref)); }
        }
        return;
      }
      const text = labelOf(target);
      const aria = target.getAttribute("aria-label") ?? "";
      if (target.dataset.adminRequest) { go("requests?ref=" + encodeURIComponent(target.dataset.adminRequest)); return; }
      if (target.dataset.adminCaseAction === "investigate") { go("complaints/investigation"); return; }
      if (target.dataset.adminCaseAction === "findings") {
        setActionDialog({ title: "Record Findings", key: route + ":" + (reference ?? "demo"), prompt: "Internal investigation findings" });
        return;
      }
      const actions: Record<string, string> = {
        "Request Citizen Info": "Citizen information requested",
        "Request Additional Info": "Additional breach information requested",
        "Request Clarification": "Clarification requested",
        "Create Corrective Action": "Corrective action created",
      };
      if (actions[text] && (text !== "Request Additional Info" || route === "breaches")) {
        setActionDialog({ title: text, key: route + ":" + (reference ?? "demo"), prompt: actions[text] + " · details" });
        return;
      }
      if (text === "Preview Document" || (text === "Preview" && route === "complaints/review")) {
        const name = target.parentElement?.textContent?.replace(/Preview\s*$/, "").trim() ?? "Source document";
        showAdminPreview(root, "Document preview", name + ". The file contents are unavailable in the supplied demo.");
        return;
      }
      if (route === "applications/review" && target.querySelector(".material-symbols-outlined")?.textContent?.trim() === "description") {
        const name = target.querySelector("p")?.textContent?.trim() ?? "Document";
        showAdminPreview(root, name, name === "reg_certificate_2026.pdf"
          ? "The source includes a sample certificate preview. Original file contents are unavailable."
          : "This document's file contents are unavailable in the supplied demo.");
        return;
      }
      if (aria === "Open navigation") {
        const sidebar = root.querySelector("aside");
        if (!sidebar) return;
        const backdrop = document.createElement("div");
        backdrop.dataset.adminNavigation = "true";
        backdrop.className = "fixed inset-0 z-40 bg-black/40";
        const drawer = sidebar.cloneNode(true) as HTMLElement;
        drawer.removeAttribute("id");
        drawer.className = "absolute inset-y-0 left-0 flex w-[260px] max-w-full flex-col justify-between overflow-y-auto bg-admin-light-surface-container-lowest";
        drawer.style.minHeight = "0";
        drawer.setAttribute("role", "dialog"); drawer.setAttribute("aria-modal", "true");
        drawer.setAttribute("aria-label", "Admin navigation");
        const close = document.createElement("button");
        close.type = "button"; close.dataset.adminCloseNavigation = "true"; close.textContent = "Close navigation";
        close.className = "px-4 py-3 text-left font-admin-label text-admin-label-md text-admin-light-primary";
        drawer.prepend(close); backdrop.append(drawer); root.append(backdrop); close.focus();
        return;
      }
      if (aria.startsWith("Notifications") || aria.startsWith("Help")) {
        showAdminPreview(root, aria.startsWith("Notifications") ? "Notifications" : "Help and Support", aria.startsWith("Notifications")
          ? "Live notifications require a connected service. Review the application and complaint queues for the supplied demo records."
          : "Use the sidebar to open the relevant queue. Portal testing instructions are in the admin documentation.");
        return;
      }
      if (aria === "Sign Out") { event.preventDefault(); signOutStaff(); go("login"); return; }
      if (/show password|hide password/i.test(aria)) {
        const input = target.parentElement?.querySelector<HTMLInputElement>("input");
        if (input) { input.type = input.type === "password" ? "text" : "password"; target.setAttribute("aria-label", input.type === "password" ? "Show password" : "Hide password"); }
        return;
      }
      if (target.matches("tr")) {
        if (route === "organizations") {
          const ref = (target as HTMLTableRowElement).cells[1]?.textContent?.trim();
          go("organizations/record" + (ref ? "?ref=" + encodeURIComponent(ref) : ""));
        }
        return;
      }
      if (target.getAttribute("type") === "submit") return;
      if (route === "organizations/record" && ["Overview", "Documents", "Certificates & History", "Compliance", "Communications"].includes(text)) {
        const main = root.querySelector("main");
        const grid = main && Array.from(main.children).find((child) => child.classList.contains("grid")) as HTMLElement | undefined;
        const existing = root.querySelector("[data-admin-preview]");
        existing?.remove();
        if (grid) grid.hidden = text !== "Overview";
        const original = getAdminOrganization(reference);
        if (text !== "Overview") {
          const summary = text === "Certificates & History" ? (original?.certificate ?? "No certificate information available.") :
            text === "Compliance" && !reference ? "v1.0 Approved (v2.0 currently under DPA review)" :
            "Additional information for this tab is unavailable in the supplied demo.";
          showAdminPreview(root, text, summary);
        }
        target.parentElement?.querySelectorAll("button").forEach((button) => {
          const selected = button === target;
          button.setAttribute("aria-pressed", String(selected));
          button.classList.toggle("bg-admin-light-primary", selected);
          button.classList.toggle("text-admin-light-on-primary", selected);
        });
        return;
      }
      if (route === "compliance/builder") {
        const palette = ["Short Text", "Yes / No", "Single Choice", "Multiple Choice", "Date", "File Upload (Evidence)", "Explanatory Response"];
        if (palette.includes(text)) {
          questionType = text;
          target.parentElement?.querySelectorAll("button").forEach((button) => {
            button.classList.toggle("bg-admin-light-secondary-container", button === target);
            button.setAttribute("aria-pressed", String(button === target));
          });
          return;
        }
        if (text.includes("Add Question")) { addBuilderQuestion(root, questionType)?.focus(); return; }
        if (text === "Preview") {
          const builder = readBuilder(root);
          showAdminPreview(root, builder.title, builder.instructions + "\n" +
            builder.questions.map((question, index) => (index + 1) + ". " + question.type + " · " + question.text).join("\n"));
          return;
        }
        if (text === "Save Draft" || text === "Publish Version") {
          const builder = readBuilder(root);
          if (text === "Publish Version" && (!builder.title.trim() || builder.questions.some((q) => !q.text.trim()))) {
            notice("Enter a title and complete all added questions before publishing."); return;
          }
          if (saveAdminChange("compliance/builder:demo", builder)) notice(text === "Save Draft" ? "Demo draft saved." : "Demo questionnaire version published.");
          return;
        }
      }
      if (route === "reports") {
        const category = text.match(/^([1-7])\. /);
        if (category) {
          reportCategory = Number(category[1]) - 1;
          const select = root.querySelector<HTMLSelectElement>('select[aria-label="Report type"]');
          if (select) {
            select.replaceChildren(...reportOptions[reportCategory].map((option) => new Option(option, option)));
          }
          updateReport();
          return;
        }
      }
      if (route === "recovery") {
        if (text === "Send Verification Code") {
          const email = root.querySelector<HTMLInputElement>('input[type="email"]');
          if (!email?.checkValidity() || !requestStaffReset(email?.value ?? "")) go("recovery?state=invalid");
          else go("recovery?state=code");
          return;
        }
        if (text === "Resend Code") { notice("Demo reset code refreshed."); return; }
        if (text === "Verify Code") {
          if (verifyStaffResetCode(values()[0] ?? "")) go("recovery?state=password");
          else notice("The code is invalid or expired.");
          return;
        }
        if (text === "Reset Password") {
          const [password, confirm] = values();
          if (password !== confirm || !resetStaffPassword(mockDatabase.settings.demoPasswordResetCode, password ?? "")) {
            notice("Verify the code first and use matching passwords with 12 characters, uppercase, lowercase, a number and a symbol."); return;
          }
          go("recovery?state=confirmed"); return;
        }
      }
      if (route === "two-factor" && text.includes("Resend")) {
        notice(resendStaffCode() ? "Demo verification code refreshed." : "Sign in again to request a code."); return;
      }
      if (route === "two-factor" && text.includes("Alternative")) {
        notice("Alternative delivery is unavailable in this demo. Use the configured code."); return;
      }
      if (route === "users" && text.includes("Add Internal User")) { go("users/new"); return; }
      if (route === "users/new" && text.includes("Create Staff Account")) {
        if (!valid()) return;
        if (!root.querySelector<HTMLInputElement>('main input[type="checkbox"]')?.checked) {
          notice("Confirm mandatory two-factor authentication before creating the account."); return;
        }
        const [name, email, role, department] = values();
        const result = createStaffAccount(name, email, role, department);
        if (result === "created") go("users/new?state=created");
        else notice(result === "duplicate" ? "A staff account already uses this email." : "Enter a staff name and an official @dpa.gov.so email.");
        return;
      }
      if (route === "applications/review") {
        if (text.includes("Request More Info")) { go("applications/request-info"); return; }
        if (text === "Reject") { go("certificates/decision?state=rejected"); return; }
        if (text.includes("Decision Summary")) { go("certificates/decision"); return; }
        if (/^(Verified|Verify|Flag|Flagged)$/.test(text)) {
          target.textContent = text.startsWith("Flag") ? "Verified" : "Flagged";
          record("applications/review", payload()); return;
        }
      }
      if (route === "applications/request-info" && text.includes("Submit Request")) {
        const [, field, explanation] = values();
        if (!field?.trim() || !explanation?.trim()) { go("applications/request-info?state=invalid"); return; }
        record("applications", { status: "More Info Required", details: payload() });
        go("applications/request-info?state=sent"); return;
      }
      if (route === "certificates/decision") {
        const decision = certificateDecision(state !== "missing-docs", state !== "rejected", state !== "hold");
        if (text.includes("Issuance") || text.includes("Return for Missing") || text.includes("Rejection Notice") || text.includes("Send Invoice")) {
          record("certificates", { decision, status: decision });
          record("applications", { status: decision === "issued" ? "Approved" : decision === "missing-docs" ? "More Info Required" :
            decision === "rejected" ? "Rejected" : "Under Review" });
          if (decision === "issued") go("certificates/decision?state=issued");
          else { notice("Demo decision recorded: " + decision + "."); }
          return;
        }
      }
      if (route === "requests/new" && text.includes("Submit DPA Request")) {
        const [organization, caseReference, subject, details] = values();
        if (!addAdminRequest(organization ?? "", caseReference ?? "", subject ?? "", details ?? "")) {
          go("requests/new?state=invalid"); return;
        }
        go("requests/new?state=sent"); return;
      }
      if (text.includes("Export Excel") || text.includes("Export Registry")) {
        notice(downloadTable(root, "csv", route === "reports" ? reportRows : undefined) ? "CSV export downloaded for spreadsheet use." : "No table is available to export."); return;
      }
      if (text.includes("Download PDF") || text.includes("Download Certificate PDF")) {
        notice(route === "reports" && downloadTable(root, "pdf", reportRows) ? "Unsigned demo report PDF downloaded." : "The source document file is unavailable in the demo."); return;
      }
      if (text.includes("Copy Verification Link")) {
        notice("A public verification reference is unavailable for this source certificate."); return;
      }
      if (route === "settings" && text.includes("Update Password & Preferences")) { setAccountDialog(true); return; }
      if (text.includes("Clear Filters")) {
        root.querySelectorAll<HTMLInputElement | HTMLSelectElement>("main input, main select").forEach((input) => {
          if (input instanceof HTMLSelectElement) input.selectedIndex = 0; else if (input.type === "search") input.value = "";
        }); filterTables(); return;
      }
      const filter = text.match(/^(All|Submitted|Under Review|More Info Required|Approved|Rejected|New|Awaiting Org Response|Response Received)\s*\(\d+\)/i);
      if (filter) {
        const selected = filter[1].toLowerCase();
        root.querySelectorAll<HTMLTableRowElement>("main tbody tr").forEach((row) => {
          row.hidden = selected !== "all" && !(row.textContent ?? "").toLowerCase().includes(selected);
        });
        return;
      }
      if (text.includes("Save Draft") || text.includes("Record Findings") || text.includes("Record Assessment") ||
          text.includes("Save Configuration") || text.includes("Approve Amendment") || text.includes("Reject Amendment") ||
          text.includes("Request Clarification") || text.includes("Approve Version") || text.includes("Confirm & Close Complaint") ||
          text.includes("Publish Version")) {
        if (!valid()) return;
        if (record(route.split("/")[0], { action: text, fields: payload() })) {
          if (text.includes("Save Configuration")) go("settings?state=saved");
          else notice("Demo changes recorded: " + text + ".");
        } else notice("Your role cannot perform this action.");
        return;
      }
      const destinations: [string, string][] = [
        ["Review Amendments", "organizations/amendments"], ["Request Citizen Info", "requests/new"],
        ["Open Investigation Workspace", "complaints/investigation"], ["Issue DPA Request", "requests/new"],
        ["Create DPA Request", "requests/new"], ["Create Corrective Action", "corrective-actions"],
        ["Request Additional Info", "applications/request-info"], ["View Certificate History", "certificates/renewals"],
        ["Preview", ""],
      ];
      const destination = destinations.find(([label]) => text.includes(label));
      if (destination?.[1]) { go(destination[1]); return; }
      if (text.includes("Cancel")) { router.back(); return; }
      if (text === "Previous" || text === "Next" || /^\d+$/.test(text)) {
        notice("The supplied demo contains one page of records for this view."); return;
      }
      if (text) notice("This control has no additional source content available in the demo: " + text + ".");
    };
    root.addEventListener("click", onClick, true);
    root.addEventListener("submit", onSubmit, true);
    root.addEventListener("input", onInput);
    root.addEventListener("change", onInput);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") root.querySelector("[data-admin-navigation]")?.remove();
      if (event.key === "Enter" && (event.target as HTMLElement).matches('header input[type="search"]')) {
        const query = (event.target as HTMLInputElement).value.trim();
        if (query) { event.preventDefault(); go("organizations?q=" + encodeURIComponent(query)); }
      }
    };
    root.addEventListener("keydown", onKeyDown);
    if (route === "organizations") {
      const query = new URLSearchParams(window.location.search).get("q");
      const search = root.querySelector<HTMLInputElement>('main input[type="search"]');
      if (query && search) { search.value = query; filterTables(); }
    }
    return () => {
      root.removeEventListener("click", onClick, true); root.removeEventListener("submit", onSubmit, true);
      root.removeEventListener("input", onInput); root.removeEventListener("change", onInput);
      root.removeEventListener("keydown", onKeyDown);
      mobileToggle?.remove();
      root.querySelector("[data-admin-navigation]")?.remove();
    };
  }, [allowed, account, reference, route, router, screen, state]);

  if (!allowed) return null;
  return <><div ref={rootRef} key={screen + ":" + (reference ?? "")}>{children}</div>
    {accountDialog && <AdminAccountDialog onClose={() => setAccountDialog(false)} />}
    {actionDialog && <AdminActionDialog action={actionDialog} onClose={() => setActionDialog(null)} />}</>;
}
