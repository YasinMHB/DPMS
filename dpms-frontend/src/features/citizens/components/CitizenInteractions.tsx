"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  getCurrentCitizen, getCitizenComplaints, getComplaintByReference, getOrganizationBySlug, logoutCitizen, respondToCitizenComplaint, submitCitizenComplaint,
  updateCitizenPassword, updateCitizenPreferences, updateCitizenProfile,
} from "@/services/citizen.service";
import { mockDatabase } from "@/data/mockDatabase";
import { notifyConnectedComplaint } from "@/services/portal-workflows.service";

type Field = { value: string; checked?: boolean; label?: string };
type Draft = Record<string, Field[]>;
const submissionKey = "dpms-demo-citizen-submission";
let demoDraft: Draft = {};
let demoEvidence: string[] | null = null;
const changedSteps = new Set<string>();

function readDraft(): Draft {
  return demoDraft;
}

export function CitizenInteractions({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const root = rootRef.current!;
    if (!root) return;
    const citizen = getCurrentCitizen();
    const wizard = pathname.startsWith("/citizens/complaints/new/");
    const fields = () => Array.from(root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
      "main input:not([type=password]):not([type=file]):not([type=search]), main textarea, main select",
    ));
    function saveStep() {
      if (!wizard) return;
      const draft = readDraft();
      draft[pathname] = fields().map((field) => ({
        value: field.value,
        ...(field instanceof HTMLInputElement && /^(checkbox|radio)$/.test(field.type) ? {
          checked: field.checked, label: (field.closest("label")?.textContent ?? "").trim().replace(/\s+/g, " "),
        } : {}),
      }));
      demoDraft = { ...draft };
    }
    if (wizard) {
      const saved = readDraft()[pathname];
      if (!saved && citizen && pathname === "/citizens/complaints/new/complainant") {
        const inputs = fields();
        [citizen.name, citizen.phone, citizen.email, citizen.location ?? "Mogadishu / Hodan"].forEach((value, index) => {
          if (inputs[index]) inputs[index].value = value;
        });
      }
      if (!saved && citizen && pathname === "/citizens/complaints/new/declaration") {
        fields().filter((field) => field instanceof HTMLInputElement && field.type === "text").forEach((field) => { field.value = citizen.name; });
      }
      if (saved) fields().forEach((field, index) => {
        const value = saved[index];
        if (!value) return;
        if (field instanceof HTMLInputElement && value.checked !== undefined) field.checked = value.checked;
        else field.value = value.value;
      });
    }

    const evidenceList = root.querySelector<HTMLElement>('[aria-label="Uploaded files"]');
    const evidenceTemplate = evidenceList?.firstElementChild?.cloneNode(true) as HTMLElement | undefined;
    let replacing: HTMLElement | null = null;
    let fileInput: HTMLInputElement | undefined;
    function saveEvidence() {
      if (!evidenceList) return;
      const names = Array.from(evidenceList.children).map((card) => card.getAttribute("data-file-name") ?? "sms_screenshot_dec05.png");
      demoEvidence = names;
    }
    function setFileName(card: HTMLElement, name: string) {
      card.dataset.fileName = name;
      const title = card.querySelector("p");
      if (title?.firstChild) title.firstChild.textContent = `${name} `;
      const badge = title?.querySelector("span");
      if (badge) badge.textContent = "(Demo)";
    }
    function addFiles(files: FileList | File[]) {
      if (!evidenceList || !evidenceTemplate) return;
      Array.from(files).forEach((file) => {
        const card = replacing ?? evidenceTemplate.cloneNode(true) as HTMLElement;
        setFileName(card, file.name);
        if (!replacing) evidenceList.appendChild(card);
        replacing = null;
      });
      saveEvidence();
    }
    function onFilesChanged() {
      if (fileInput?.files) addFiles(fileInput.files);
      if (fileInput) fileInput.value = "";
    }
    function onDrag(event: DragEvent) {
      if (evidenceList && (event.target as Element).closest('[data-evidence-drop]')) event.preventDefault();
    }
    function onDrop(event: DragEvent) {
      if (!evidenceList || !(event.target as Element).closest('[data-evidence-drop]')) return;
      event.preventDefault();
      replacing = null;
      if (event.dataTransfer) addFiles(event.dataTransfer.files);
    }
    if (evidenceList && evidenceTemplate) {
      const select = Array.from(root.querySelectorAll("button")).find((button) => button.textContent?.trim() === "Select Files");
      select?.parentElement?.setAttribute("data-evidence-drop", "true");
      fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.multiple = true;
      fileInput.hidden = true;
      root.appendChild(fileInput);
      fileInput.addEventListener("change", onFilesChanged);
      {
        const saved = demoEvidence;
        if (saved) {
          evidenceList.replaceChildren();
          saved.forEach((name) => {
            const card = evidenceTemplate.cloneNode(true) as HTMLElement;
            if (name !== "sms_screenshot_dec05.png") setFileName(card, name);
            evidenceList.appendChild(card);
          });
        }
      }
      root.addEventListener("dragover", onDrag);
      root.addEventListener("drop", onDrop);
    }
    let responseFile: HTMLInputElement | undefined;
    function onResponseFile() {
      if (responseFile?.files?.[0]) notice(root.querySelector("#resp-form")!, `Selected ${responseFile.files[0].name} for this demo.`);
    }
    if (root.querySelector("#resp-form")) {
      responseFile = document.createElement("input");
      responseFile.type = "file";
      responseFile.hidden = true;
      root.appendChild(responseFile);
      responseFile.addEventListener("change", onResponseFile);
    }

    const show = (selector: string, visible: boolean) => {
      const element = root.querySelector<HTMLElement>(selector);
      if (element) element.hidden = !visible;
    };
    function syncControls() {
      const checked = (selector: string) => root.querySelector<HTMLInputElement>(selector)?.checked ?? false;
      show("#relationship-wrap", checked('.behalf-radio[value="Yes"]'));
      show("#cat-other-wrap", checked('.cat-radio[value="other"]'));
      show("#chan-other-wrap", checked("#chan-other"));
      show("#pi-other-wrap", checked("#pi-other"));
      show("#imp-other-wrap", checked("#imp-other"));
      show("#org-response-wrap", checked('.org-contacted-radio[value="Yes"]'));
      show("#req-other-wrap", checked("#req-other"));
    }
    function filterDirectory() {
      const query = root.querySelector<HTMLInputElement>("#org-search")?.value.trim().toLowerCase() ?? "";
      const type = root.querySelector<HTMLSelectElement>("#filter-type")?.value ?? "";
      const sector = root.querySelector<HTMLSelectElement>("#filter-sector")?.value ?? "";
      let count = 0;
      root.querySelectorAll<HTMLElement>(".org-card").forEach((card) => {
        const match = (!query || (card.dataset.name ?? "").toLowerCase().includes(query)) &&
          (!type || card.dataset.type === type) && (!sector || card.dataset.sector === sector);
        card.hidden = !match;
        if (match) count++;
      });
      show("#state-results", count > 0);
      show("#state-empty", count === 0);
      const label = root.querySelector<HTMLElement>("#result-count");
      if (label) label.textContent = String(count);
    }
    function filterPolicies() {
      const query = root.querySelector<HTMLInputElement>("#lib-search")?.value.trim().toLowerCase() ?? "";
      const type = root.querySelector<HTMLSelectElement>("#lib-type")?.value ?? "";
      root.querySelectorAll<HTMLElement>(".lib-row").forEach((row) => {
        row.hidden = !((!query || (row.dataset.org ?? "").toLowerCase().includes(query)) && (!type || row.dataset.type === type));
      });
    }
    function filterSelection() {
      const query = root.querySelector<HTMLInputElement>("#org-sel-search")?.value.trim().toLowerCase() ?? "";
      let count = 0;
      root.querySelectorAll<HTMLElement>("#org-sel-results > label").forEach((card) => {
        const match = (card.textContent ?? "").toLowerCase().includes(query);
        card.hidden = !match;
        if (match) count++;
      });
      show("#org-sel-results", count > 0);
      show("#org-sel-empty", count === 0);
    }
    function notice(target: Element, message: string, success = true) {
      const parent = target.closest("form, footer, section") ?? target.parentElement;
      if (!parent) return;
      let note = parent.querySelector<HTMLElement>("[data-demo-notice]");
      if (!note) {
        note = document.createElement("p");
        note.dataset.demoNotice = "true";
        note.setAttribute("role", "status");
        parent.appendChild(note);
      }
      note.className = `font-body text-body-sm ${success ? "text-success" : "text-error"}`;
      note.textContent = message;
    }
    function onChange(event: Event) {
      const target = event.target as HTMLElement;
      if (wizard && target.matches("input, textarea, select")) changedSteps.add(pathname);
      syncControls();
      saveStep();
      if (target.id === "lib-search" || target.id === "lib-type") filterPolicies();
      if (target.id === "org-sel-search") filterSelection();
      if (target.matches('input[name="selected-org"]')) {
        const badge = root.querySelector<HTMLElement>("#org-sel-results label > span");
        root.querySelectorAll<HTMLElement>("#org-sel-results > label").forEach((label) => {
          const selected = !!label.querySelector<HTMLInputElement>("input:checked");
          label.classList.toggle("border-primary", selected);
          label.classList.toggle("border-2", selected);
          label.classList.toggle("border-outline", !selected);
          if (badge && selected) label.appendChild(badge);
        });
      }
      if (target instanceof HTMLInputElement && /^(radio|checkbox)$/.test(target.type)) {
        const group = target.closest("fieldset");
        group?.querySelectorAll<HTMLElement>("label").forEach((label) => {
          const input = label.querySelector<HTMLInputElement>("input");
          if (!input || !label.classList.contains("border")) return;
          label.classList.toggle("border-primary", input.checked);
          label.classList.toggle("bg-primary-container/40", input.checked);
          label.classList.toggle("border-outline-strong", !input.checked);
        });
      }
    }
    function onClick(event: MouseEvent) {
      const target = (event.target as Element).closest<HTMLElement>("button, a, .filter-tab");
      if (!target) return;
      const text = (target.textContent ?? "").trim();
      if (text === "Choose File" && responseFile) responseFile.click();
      if (target instanceof HTMLAnchorElement && target.dataset.demoComplaintLink) {
        event.preventDefault();
        router.push(target.getAttribute("href") ?? "/citizens/complaints");
        return;
      }
      if (target instanceof HTMLAnchorElement && target.dataset.demoOrganizationLink) {
        event.preventDefault();
        router.push(target.getAttribute("href") ?? "/citizens/organizations");
        return;
      }
      if (fileInput && text === "Select Files") { replacing = null; fileInput.click(); }
      if (fileInput && text === "Replace" && evidenceList?.contains(target)) {
        replacing = target.closest<HTMLElement>("[data-file-name]") ?? target.parentElement?.parentElement ?? null;
        fileInput.click();
      }
      if (text === "Remove" && evidenceList?.contains(target)) {
        target.parentElement?.parentElement?.remove();
        saveEvidence();
      }
      if (target.matches("#apply-search-btn")) { event.preventDefault(); filterDirectory(); }
      if (target.matches("#clear-filters-btn, #empty-reset-btn, #error-retry-btn")) {
        event.preventDefault();
        root.querySelectorAll<HTMLInputElement | HTMLSelectElement>("#org-search, #filter-type, #filter-sector").forEach((field) => { field.value = ""; });
        filterDirectory();
      }
      if (target.matches(".filter-tab")) {
        const filter = target.dataset.filter;
        root.querySelectorAll<HTMLElement>(".filter-tab").forEach((tab) => {
          const active = tab === target;
          tab.setAttribute("aria-selected", String(active));
          tab.className = active
            ? "filter-tab px-3.5 py-1.5 rounded bg-primary text-on-primary font-label text-label-md"
            : "filter-tab px-3.5 py-1.5 rounded bg-surface border border-outline text-on-surface hover:bg-surface-subtle font-label text-label-md";
        });
        root.querySelectorAll<HTMLElement>(".cmp-row").forEach((row) => { row.hidden = filter !== "all" && !(row.dataset.status ?? "").split(" ").includes(filter ?? ""); });
      }
      if (target.id === "edit-profile-btn") {
        const inputs = Array.from(root.querySelectorAll<HTMLInputElement>(".profile-input"));
        const editing = inputs[0]?.readOnly ?? false;
        if (!editing && inputs.length >= 3) {
          if (!updateCitizenProfile({ name: inputs[0].value, email: inputs[1].value, phone: inputs[2].value, location: inputs[3]?.value })) {
            notice(target, "Enter a name and email address.", false);
            return;
          }
          notice(target, "Profile saved.");
        }
        inputs.forEach((input) => { input.readOnly = !editing; input.classList.toggle("bg-surface-muted", !editing); input.classList.toggle("bg-surface", editing); });
        const label = target.querySelector("span:last-child");
        if (label) label.textContent = editing ? "Save Profile" : "Edit Profile";
      }
      if (text.includes("Update Password") && target.tagName === "BUTTON") {
        event.preventDefault();
        const inputs = Array.from(target.closest("form")?.querySelectorAll<HTMLInputElement>('input[type="password"]') ?? []);
        const ok = updateCitizenPassword(inputs[0]?.value ?? "", inputs[1]?.value ?? "");
        notice(target, ok ? "Password updated." : "Check the current password and use at least 8 characters for the new password.", ok);
        if (ok) inputs.forEach((input) => { input.value = ""; });
      }
      if (text === "Save Draft" && target.tagName === "BUTTON") {
        event.preventDefault();
        saveStep();
        notice(target, "Draft saved for this session.");
      }
      if (target instanceof HTMLAnchorElement && target.getAttribute("href") === "/citizens/complaints/new/review" && pathname.endsWith("/declaration")) {
        const inputs = fields().filter((field): field is HTMLInputElement => field instanceof HTMLInputElement);
        const checks = inputs.filter((field) => field.type === "checkbox");
        const names = inputs.filter((field) => field.type === "text");
        if (checks.some((field) => !field.checked) || !names[0]?.value.trim() || names[0].value.trim() !== names[1]?.value.trim()) {
          event.preventDefault();
          notice(target, "Confirm both declarations and enter matching names before reviewing.", false);
          return;
        }
      }
      if (text === "Send Inquiry" && pathname === "/citizens/support") {
        const form = target.closest("form");
        if (form?.reportValidity()) { notice(form, "Inquiry submitted in this demo."); form.reset(); }
      }
      if (target instanceof HTMLAnchorElement && target.getAttribute("href") === "/citizens/complaints/confirmation") {
        event.preventDefault();
        const draft = readDraft();
        const organizationFields = draft["/citizens/complaints/new/organization"] ?? [];
        const checkedIndex = organizationFields.filter((field) => field.checked).length
          ? organizationFields.filter((field) => field.value === "on").findIndex((field) => field.checked) : 0;
        const categoryFields = draft["/citizens/complaints/new/category"] ?? [];
        const category = categoryFields.find((field) => field.checked)?.label ?? "Personal information shared without authorization";
        const complaint = submitCitizenComplaint(mockDatabase.organizations[Math.max(0, checkedIndex)]?.id ?? "ORG-001", category, { steps: draft, evidenceNames: demoEvidence ?? ["sms_screenshot_dec05.png"] });
        if (!complaint) { notice(target, "Sign in before submitting a complaint.", false); return; }
        notifyConnectedComplaint();
        sessionStorage.setItem(submissionKey, complaint.reference);
        demoDraft = {};
        demoEvidence = null;
        changedSteps.clear();
        router.push("/citizens/complaints/confirmation");
        return;
      }
      if (target instanceof HTMLAnchorElement && target.getAttribute("href") === "/citizens/login" && getCurrentCitizen()) {
        logoutCitizen(); demoDraft = {}; demoEvidence = null; changedSteps.clear();
      }
      if (wizard && target instanceof HTMLAnchorElement) saveStep();
    }

    function onSubmit(event: SubmitEvent) {
      const form = event.target as HTMLFormElement;
      if (form.id === "resp-form") {
        const reference = pathname.split("/")[3];
        const response = form.querySelector("textarea")?.value ?? "";
        if (!respondToCitizenComplaint(reference, response)) {
          event.preventDefault();
          event.stopPropagation();
          notice(form, "This response could not be saved.", false);
        }
      }
      if (form.id === "pref-form") {
        const method = form.querySelector<HTMLInputElement>('input[name="pref-method"]:checked')?.value ?? "Email";
        const updates = Array.from(form.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')).map((field) => field.checked);
        updateCitizenPreferences(method, updates);
      }
      if (pathname === "/citizens/support") {
        event.preventDefault();
        notice(form, "Inquiry submitted in this demo.");
        form.reset();
      }
    }

    // Restore the source confirmation reference after a demo submission.
    if (citizen && citizen.name !== "Halima Warsame") {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      while (walker.nextNode()) nodes.push(walker.currentNode as Text);
      nodes.forEach((node) => { if (node.textContent?.includes("Halima Warsame")) node.textContent = node.textContent.replaceAll("Halima Warsame", citizen.name); });
    }
    if (pathname === "/citizens/dashboard" && citizen) {
      const complaints = getCitizenComplaints(citizen.id);
      const tbody = root.querySelector<HTMLTableSectionElement>("main table tbody");
      if (tbody) {
        Array.from(tbody.rows).forEach((row) => { row.hidden = !complaints.some((item) => item.reference === row.cells[0].textContent?.trim()); });
        const template = tbody.rows[0];
        complaints.filter((item) => !Array.from(tbody.rows).some((row) => row.cells[0].textContent?.trim() === item.reference)).forEach((item) => {
          if (!template) return;
          const row = template.cloneNode(true) as HTMLTableRowElement;
          row.hidden = false;
          const organization = mockDatabase.organizations.find((entry) => entry.id === item.organizationId);
          [item.reference, organization?.name ?? "", item.category, item.submittedAt].forEach((value, index) => { row.cells[index].textContent = value; });
          const status = row.cells[4].querySelector("span");
          if (status) status.textContent = item.status;
          row.cells[5].textContent = item.submittedAt;
          tbody.prepend(row);
        });
        if (!complaints.length) {
          const table = tbody.closest("table");
          if (table) table.hidden = true;
          const summary = Array.from(root.querySelectorAll("h2")).find((heading) => heading.textContent?.trim() === "My Complaints Summary");
          const description = summary?.parentElement?.querySelector("p");
          if (description) description.textContent = "No complaints submitted yet.";
        }
      }
      root.querySelectorAll<HTMLElement>("main span").forEach((span) => {
        if (span.firstChild?.textContent?.trim() === "View 3 records") span.firstChild.textContent = `View ${complaints.length} records `;
      });
      if (citizen.id !== "USR-CIT-001") root.querySelectorAll("main ul li").forEach((item) => { (item as HTMLElement).hidden = true; });
    }
    if (pathname === "/citizens/notifications" && citizen && citizen.id !== "USR-CIT-001") {
      root.querySelectorAll<HTMLElement>("main article").forEach((article) => { article.hidden = true; });
    }
    if (pathname === "/citizens/complaints" && citizen && !getCitizenComplaints(citizen.id).length) {
      show("#cmp-list", false);
      show("#cmp-empty", true);
    }
    if (pathname === "/citizens/settings/notifications" && citizen?.preferences) {
      const preferences = citizen.preferences;
      root.querySelectorAll<HTMLInputElement>('#pref-form input[name="pref-method"]').forEach((field) => { field.checked = field.value === preferences.method; });
      root.querySelectorAll<HTMLInputElement>('#pref-form input[type="checkbox"]').forEach((field, index) => { field.checked = preferences.updates[index] ?? true; });
    }
    if (pathname === "/citizens/complaints/new/review") {
      const steps = ["complainant", "organization", "category", "details", "impact", "evidence", "action", "declaration"];
      const sections = root.querySelectorAll<HTMLElement>("main .grid > section");
      steps.forEach((step, index) => {
        const key = `/citizens/complaints/new/${step}`;
        if (!changedSteps.has(key) && !(step === "evidence" && demoEvidence)) return;
        const values = readDraft()[key] ?? [];
        const summary = sections[index]?.querySelector("p");
        if (!summary) return;
        if (step === "organization") {
          const chosen = values.findIndex((field) => field.checked);
          const organization = mockDatabase.organizations[chosen];
          if (organization) summary.textContent = `${organization.name} · ${organization.type} (${organization.status})`;
        } else if (step === "evidence" && demoEvidence) {
          summary.textContent = `${demoEvidence.length} file${demoEvidence.length === 1 ? "" : "s"} attached${demoEvidence.length ? ` (${demoEvidence.join(", ")})` : ""}`;
        } else {
          summary.textContent = values.filter((field) => field.checked === undefined ? !!field.value : field.checked)
            .map((field) => field.checked === undefined ? field.value : field.label || field.value).join(" · ") || "No information provided";
        }
      });
    }
    if (pathname === "/citizens/profile" && citizen) {
      const inputs = root.querySelectorAll<HTMLInputElement>(".profile-input");
      [citizen.name, citizen.email, citizen.phone, citizen.location ?? "Mogadishu / Hodan"].forEach((value, index) => {
        if (inputs[index]) inputs[index].value = value;
      });
    }
    if (pathname === "/citizens/complaints" && citizen) {
      const template = root.querySelector<HTMLTableRowElement>(".cmp-row");
      const tbody = template?.parentElement;
      if (template && tbody) {
        const complaints = getCitizenComplaints(citizen.id);
        const existing = new Map(Array.from(root.querySelectorAll<HTMLTableRowElement>(".cmp-row")).map((row) => [row.cells[0].textContent?.trim(), row]));
        existing.forEach((row, reference) => { if (!complaints.some((item) => item.reference === reference)) row.hidden = true; });
        complaints.forEach((complaint) => {
          if (existing.has(complaint.reference)) return;
          const row = template.cloneNode(true) as HTMLTableRowElement;
          const organization = mockDatabase.organizations.find((item) => item.id === complaint.organizationId);
          const cells = row.cells;
          cells[0].textContent = complaint.reference;
          cells[1].textContent = organization?.name ?? "";
          cells[2].textContent = ({ "Shared without authorization": "Personal information shared without authorization", "Not adequately protected": "Personal information not adequately protected", "Accessed without authorization": "Personal information accessed without authorization" } as Record<string, string>)[complaint.category] ?? complaint.category;
          cells[3].textContent = complaint.submittedAt;
          const status = cells[4].querySelector("span");
          if (status) status.textContent = complaint.status === "Outcome Communicated" ? "Closed" : complaint.status;
          cells[5].textContent = complaint.submittedAt;
          const link = cells[6].querySelector("a");
          if (link) { link.href = `/citizens/complaints/${complaint.reference}`; link.dataset.demoComplaintLink = "true"; }
          row.dataset.status = ({ "Awaiting Information": "awaiting recent", "Under Review": "in-progress", "Outcome Communicated": "closed", Submitted: "recent" } as Record<string, string>)[complaint.status] ?? "recent";
          tbody.prepend(row);
        });
      }
    }
    if (/^\/citizens\/complaints\/CMP-[^/]+(?:\/|$)/.test(pathname)) {
      const reference = pathname.split("/")[3];
      const complaint = getComplaintByReference(reference);
      if (complaint && citizen?.id === complaint.citizenId && pathname === "/citizens/complaints/" + reference) {
        const heading = root.querySelector("main h1");
        const badge = heading?.parentElement?.querySelector("span");
        if (badge) badge.textContent = complaint.status;
        if (complaint.response) {
          const panel = document.createElement("section");
          panel.className = "bg-surface border border-outline rounded-md p-gutter-lg";
          const title = document.createElement("h2");
          title.className = "font-headline text-headline-sm text-navy";
          title.textContent = "Organization response";
          const response = document.createElement("p");
          response.className = "font-body text-body-md text-on-surface";
          response.textContent = complaint.response;
          panel.append(title, response);
          heading?.closest("section")?.after(panel);
        }
      }
      if (complaint && citizen?.id === complaint.citizenId && reference !== "CMP-2026-00418") {
        const organization = mockDatabase.organizations.find((item) => item.id === complaint.organizationId);
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const nodes: Text[] = [];
        while (walker.nextNode()) nodes.push(walker.currentNode as Text);
        nodes.forEach((node) => {
          if (!node.textContent) return;
          node.textContent = node.textContent.replaceAll("CMP-2026-00418", reference)
            .replaceAll("Banadir Telecom Services", organization?.name ?? "")
            .replaceAll("Personal information shared without authorization", complaint.category)
            .replaceAll("2026-12-08", complaint.submittedAt);
        });
        root.querySelectorAll<HTMLAnchorElement>('a[href*="/CMP-2026-00418/"]').forEach((link) => {
          link.href = link.href.replace("CMP-2026-00418", reference);
          link.dataset.demoComplaintLink = "true";
          if (link.pathname.endsWith("/respond") && complaint.status !== "Awaiting Information") link.hidden = true;
          if (link.pathname.endsWith("/outcome") && complaint.status !== "Outcome Communicated") link.hidden = true;
        });
        root.querySelectorAll<HTMLAnchorElement>('a[href="/citizens/complaints/CMP-2026-00418"]').forEach((link) => {
          link.href = `/citizens/complaints/${reference}`;
          link.dataset.demoComplaintLink = "true";
        });
      } else if (!complaint || citizen?.id !== complaint.citizenId) {
        router.replace("/citizens/complaints");
      }
    }
    if (pathname === "/citizens/complaints/confirmation") {
      const reference = sessionStorage.getItem(submissionKey);
      if (reference) root.querySelectorAll<HTMLElement>("main p").forEach((element) => {
        if (element.textContent?.trim() === "CMP-2026-00425") element.textContent = reference;
      });
    }
    if (pathname.startsWith("/citizens/organizations/")) {
      const slug = pathname.split("/")[3];
      const organization = getOrganizationBySlug(slug);
      if (organization && organization.slug !== "banadir-telecom") {
        const policy = mockDatabase.privacyPolicies.find((item) => item.organizationId === organization.id && item.status === "published");
        root.querySelectorAll<HTMLAnchorElement>('a[href*="/citizens/organizations/banadir-telecom"]').forEach((link) => {
          link.setAttribute("href", link.getAttribute("href")!.replace("banadir-telecom", organization.slug));
          link.dataset.demoOrganizationLink = "true";
        });
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const nodes: Text[] = [];
        while (walker.nextNode()) nodes.push(walker.currentNode as Text);
        nodes.forEach((node) => {
          if (!node.textContent) return;
          node.textContent = node.textContent.replaceAll("Banadir Telecom Services", organization.name)
            .replaceAll("Telecommunications company", organization.type)
            .replaceAll("Telecommunications", organization.sector)
            .replaceAll("Customer Personal Data Privacy Policy", policy?.title ?? "Privacy Policy")
            .replaceAll("v2.1", policy?.version ?? "Unavailable")
            .replaceAll("2026-09-01", policy?.publishedAt ?? "Unavailable");
        });
        if (!policy && pathname === `/citizens/organizations/${organization.slug}`) {
          const heading = Array.from(root.querySelectorAll("h2")).find((item) => item.textContent?.trim() === "Published Privacy Policy");
          if (heading) {
            heading.textContent = "Privacy Policy";
            const summary = heading.parentElement?.querySelector("p");
            if (summary) summary.textContent = "No published privacy policy available.";
          }
        }
      }
    }
    syncControls();
    root.addEventListener("input", onChange);
    root.addEventListener("change", onChange);
    root.addEventListener("click", onClick, true);
    root.addEventListener("submit", onSubmit, true);
    return () => {
      responseFile?.removeEventListener("change", onResponseFile);
      responseFile?.remove();
      fileInput?.removeEventListener("change", onFilesChanged);
      fileInput?.remove();
      root.removeEventListener("dragover", onDrag);
      root.removeEventListener("drop", onDrop);
      root.removeEventListener("input", onChange);
      root.removeEventListener("change", onChange);
      root.removeEventListener("click", onClick, true);
      root.removeEventListener("submit", onSubmit, true);
    };
  }, [pathname, router, children]);

  return <div ref={rootRef}>{children}</div>;
}
