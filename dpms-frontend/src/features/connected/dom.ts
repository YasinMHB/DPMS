import { ApiError, errorMessage } from "@/services/api/client";
import {
  list,
  object,
  text,
  type Entity,
  type Values,
  type Portal,
} from "@/services/api/types";
export type Control =
  HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
export function words(el: Element | null) {
  if (!el) return "";
  const clone = el.cloneNode(true) as Element;
  clone
    .querySelectorAll('.material-symbols-outlined,[aria-hidden="true"]')
    .forEach((n) => n.remove());
  return clone.textContent?.replace(/\s+/g, " ").trim() ?? "";
}
export const controls = (root: ParentNode) =>
  Array.from(
    root.querySelectorAll<Control>(
      "main input:not([type=search]):not([type=file]),main select,main textarea",
    ),
  );
export const normal = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export function notice(root: HTMLElement, message: unknown, failed = false) {
  const main = root.querySelector("main") ?? root;
  let box = main.querySelector<HTMLElement>("[data-api-notice]");
  if (!box) {
    box = document.createElement("p");
    box.dataset.apiNotice = "true";
    box.className = "font-body text-body-sm p-3 rounded border";
    main.prepend(box);
  }
  box.setAttribute("role", failed ? "alert" : "status");
  box.textContent =
    typeof message === "string" ? message : errorMessage(message);
  box.hidden = false;
  if (message instanceof ApiError && message.fields.length)
    box.textContent +=
      " Please review: " +
      message.fields.map((f) => f.split(".").at(-1)).join(", ") +
      ".";
}
export function clearNotice(root: HTMLElement) {
  root.querySelector("[data-api-notice]")?.remove();
}
export function setText(el: Element | null, value: unknown) {
  if (!el) return;
  const leaf = Array.from(el.childNodes).find(
    (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim(),
  );
  if (leaf) leaf.textContent = text(value) || "—";
  else if (!el.children.length) el.textContent = text(value) || "—";
  else {
    const target = el.querySelector("span:not(.material-symbols-outlined),p,a");
    if (target) setText(target, value);
  }
}
export function fillFields(
  root: ParentNode,
  fields: Array<[string, string]>,
  data: Record<string, unknown>,
) {
  for (const [selector, key] of fields) {
    const el = root.querySelector<Control>(selector);
    if (!el) continue;
    el.name = key;
    el.dataset.apiField = key;
    const value = data[key];
    if (el instanceof HTMLInputElement && el.type === "checkbox")
      el.checked = value === true;
    else {
      const str = text(value);
      el.value =
        el instanceof HTMLInputElement && el.type === "date"
          ? str.slice(0, 10)
          : el instanceof HTMLInputElement &&
              el.type === "datetime-local" &&
              str.endsWith("Z")
            ? new Date(
                new Date(str).getTime() -
                  new Date(str).getTimezoneOffset() * 60000,
              )
                .toISOString()
                .slice(0, 16)
            : str;
      if (
        el instanceof HTMLSelectElement &&
        str &&
        !Array.from(el.options).some((o) => o.value === str)
      )
        el.add(new Option(str, str, true, true));
      el.value =
        el instanceof HTMLInputElement && el.type === "date"
          ? str.slice(0, 10)
          : el.type === "datetime-local"
            ? el.value
            : str;
    }
  }
}
export function readFields(
  root: ParentNode,
  fields: Array<[string, string]>,
  data: Values = {},
) {
  const out = { ...data };
  for (const [selector, key] of fields) {
    const el = root.querySelector<Control>(selector);
    if (!el) continue;
    delete out[key];
    if (el instanceof HTMLInputElement && el.type === "checkbox")
      out[key] = el.checked;
    else if (el.value.trim())
      out[key] =
        el.type === "number"
          ? Number(el.value)
          : el.type === "datetime-local"
            ? new Date(el.value).toISOString()
            : el.value.trim();
  }
  return out;
}
export function scalarFields(root: ParentNode, names: string[]) {
  return Array.from(
    root.querySelectorAll<Control>(
      "main input:not([type=radio]):not([type=checkbox]):not([type=file]):not([type=search]),main select,main textarea",
    ),
  )
    .slice(0, names.length)
    .map((el, i) => {
      el.dataset.apiField = names[i];
      el.name = names[i];
      return ['[data-api-field="' + names[i] + '"]', names[i]] as [
        string,
        string,
      ];
    });
}
export function radio(root: ParentNode, name: string, value?: string) {
  const items = Array.from(
    root.querySelectorAll<HTMLInputElement>(
      'input[type=radio][name="' + name + '"]',
    ),
  );
  if (value !== undefined)
    items.forEach((el) => {
      el.checked =
        normal(el.value === "on" ? words(el.closest("label")) : el.value) ===
        normal(value);
    });
  return items.find((el) => el.checked)?.value === "on"
    ? words(items.find((el) => el.checked)?.closest("label") ?? null)
    : (items.find((el) => el.checked)?.value ?? "");
}
export function checks(root: ParentNode, selector: string, values?: string[]) {
  const fields = Array.from(root.querySelectorAll<HTMLInputElement>(selector));
  if (values)
    fields.forEach((el) => {
      el.checked = values.some(
        (v) => normal(v) === normal(words(el.closest("label"))),
      );
    });
  return fields
    .filter((el) => el.checked)
    .map((el) => words(el.closest("label")).replace(/\s*\(.*\)$/, ""));
}
export function detailValues(root: HTMLElement, data: Record<string, unknown>) {
  const aliases: Record<string, string> = {
    legalorganizationname: "organizationName",
    organizationname: "organizationName",
    organization: "organizationName",
    registrationnumber: "registrationNumber",
    organizationregistrationnumber: "registrationNumber",
    applicationreference: "reference",
    casereference: "reference",
    complaintreference: "reference",
    certificatenumber: "certificateNumber",
    status: "status",
    applicationstatus: "status",
    certificatestatus: "status",
    issuedate: "issuedAt",
    issuedon: "issuedAt",
    expirydate: "expiresAt",
    expireson: "expiresAt",
    submissiondate: "submittedAt",
    submittedon: "submittedAt",
    fullname: "name",
    emailaddress: "email",
    email: "email",
    contactemail: "contactEmail",
    phone: "phone",
    sector: "sector",
    organizationtype: "organizationType",
    licensenumber: "licenseNumber",
    website: "website",
    region: "region",
    district: "district",
    city: "city",
    country: "country",
    mainactivities: "mainActivities",
    summary: "summary",
    findings: "findings",
    severity: "severity",
    reason: "reason",
    outcome: "outcome",
    totalamount: "total",
    currency: "currency",
  };
  Object.assign(aliases, {
    incidentdescription: "incidentDescription",
    descriptionoftheincident: "incidentDescription",
    complainantname: "complainantName",
    complainantemail: "complainantEmail",
    complainantphone: "complainantPhone",
    complainantlocation: "complainantLocation",
    organizationcontact: "contactName",
    submittedby: "submittedBy",
    declarant: "declarantName",
    maincontactfullname: "contactName",
    incidentdiscoverydatetime: "discoveredAt",
    incidentdiscovery: "discoveredAt",
    estimatedaffectedindividuals: "affectedIndividuals",
    incidentssummaryrootcause: "summary",
    immediatecontainmentmitigationactions: "mitigationActions",
    sharedsummary: "organizationSummary",
    requestsubject: "subject",
    requestdetails: "body",
    duedate: "dueAt",
  });
  root.querySelectorAll("main dt,main p,main span.font-label").forEach((dt) => {
    const label = words(dt);
    if (label.length > 80) return;
    const key =
      aliases[normal(label)] ??
      Object.keys(data).find((k) => normal(k) === normal(label));
    const next = dt.nextElementSibling;
    if (
      key &&
      next &&
      !next.querySelector("input,textarea,select") &&
      !next.matches("input,textarea,select")
    )
      setText(next, data[key]);
  });
  root.querySelectorAll("main label").forEach((label) => {
    const key = aliases[normal(words(label.querySelector("span")))];
    const input = label.querySelector<Control>("input,textarea,select");
    if (
      key &&
      input &&
      (input.hasAttribute("readonly") || input.hasAttribute("disabled"))
    )
      input.value = text(data[key]);
  });
}
const tableTemplates = new WeakMap<HTMLTableElement, HTMLTableRowElement>();
export function table(
  root: HTMLElement,
  rows: Entity[],
  href: (row: Entity) => string,
  select = "main table",
  columns?: string[],
) {
  const el = root.querySelector<HTMLTableElement>(select);
  if (!el) return;
  const body = el.tBodies[0];
  if (!body) return;
  const template =
    tableTemplates.get(el) ??
    (body.rows[0]?.cloneNode(true) as HTMLTableRowElement | undefined);
  if (!template) return;
  if (!tableTemplates.has(el)) tableTemplates.set(el, template);
  const heads = Array.from(el.querySelectorAll("thead th")).map((h) =>
    normal(words(h)),
  );
  body.replaceChildren();
  if (!rows.length) {
    const row = template.cloneNode(true) as HTMLTableRowElement;
    row.replaceChildren();
    const cell = document.createElement("td");
    cell.className = template.cells[0]?.className ?? "";
    cell.colSpan = Math.max(heads.length, 1);
    cell.textContent = "No records found.";
    row.append(cell);
    body.append(row);
    return;
  }
  for (const record of rows) {
    const row = template.cloneNode(true) as HTMLTableRowElement;
    row.hidden = false;
    row.dataset.apiId = record.id;
    Array.from(row.cells).forEach((cell, i) => {
      const head = heads[i] ?? "",
        key = columns?.[i];
      let value: unknown = key
        ? record[key]
        : head.includes("organization") || head === "name"
          ? (record.organizationName ??
            object(record.organization).name ??
            record.name)
          : head.includes("reference") || head.includes("caseid")
            ? record.reference
            : head.includes("certificate")
              ? record.certificateNumber
              : head.includes("registration")
                ? record.registrationNumber
                : head.includes("status")
                  ? record.status
                  : head.includes("email")
                    ? (record.email ?? object(record.user).email)
                    : head.includes("role")
                      ? (object(record.role).name ?? record.role)
                      : head.includes("reviewer") || head.includes("assigned")
                        ? (object(record.reviewer).name ?? record.reviewerId)
                        : head.includes("category")
                          ? (object(record.category).name ?? record.category)
                          : head.includes("type")
                            ? (record.type ?? record.kind)
                            : head.includes("currency")
                              ? record.currency
                              : head.includes("amount") ||
                                  head.includes("total")
                                ? (record.total ?? record.amount)
                                : head.includes("date") ||
                                    head.includes("submitted") ||
                                    head.includes("created")
                                  ? (record.submittedAt ?? record.createdAt)
                                  : head.includes("title") ||
                                      head.includes("subject")
                                    ? (record.title ?? record.subject)
                                    : head.includes("due")
                                      ? record.dueAt
                                      : undefined;
      const action =
        /action|view|detail|manage/.test(head) ||
        (i === row.cells.length - 1 && !!cell.querySelector("a,button"));
      if (action) {
        cell
          .querySelectorAll<HTMLAnchorElement>("a")
          .forEach((a) => (a.href = href(record)));
        cell.querySelectorAll<HTMLButtonElement>("button").forEach((b) => {
          b.dataset.apiHref = href(record);
        });
      } else setText(cell, value);
    });
    row.querySelectorAll<HTMLAnchorElement>("a").forEach((a) => {
      if (a.getAttribute("href")?.includes("/")) a.href = href(record);
    });
    body.append(row);
  }
}
export function linkScope(
  root: HTMLElement,
  portal: Portal | null,
  query: URLSearchParams,
) {
  root.querySelectorAll<HTMLAnchorElement>('a[href^="/"]').forEach((a) => {
    if (a.dataset.apiHrefBound) return;
    const url = new URL(a.getAttribute("href")!, window.location.origin);
    if (
      portal &&
      url.pathname.startsWith("/" + portal + "/") &&
      !/\/(?:login|register|verify|two-factor)/.test(url.pathname)
    ) {
      for (const key of ["organization", "id"]) {
        const v = query.get(key);
        if (
          v &&
          !url.searchParams.has(key) &&
          (key === "organization" ||
            (url.pathname.split("/")[2] ===
              window.location.pathname.split("/")[2] &&
              url.pathname.split("/").length > 3))
        )
          url.searchParams.set(key, v);
      }
      a.setAttribute("href", url.pathname + url.search);
    }
  });
}
export function userIdentity(
  root: HTMLElement,
  name: string,
  email: string,
  organization?: string,
) {
  const values: Record<string, string> = {
    "Halima Warsame": name,
    Halima: name.split(" ")[0],
    "halima.warsame@example.so": email,
    "Amina Hassan Farah": name,
    "Amina Hassan": name,
    "Amina H.": name,
    AH: name
      .split(/\s+/)
      .map((part) => part[0])
      .slice(0, 2)
      .join(""),
    "a.hassan@dpa.gov.so": email,
    "Abdirahman Hassan": name,
  };
  if (organization) {
    values["Sample Finance Limited"] = organization;
    values["Sample Finance Ltd"] = organization;
    values["Sample Finance Company"] = organization;
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  nodes.forEach((node) => {
    if (!node.parentElement?.closest("header,aside,footer")) return;
    if (node.parentElement?.closest("input,textarea,script,style")) return;
    for (const [from, to] of Object.entries(values))
      if (node.textContent?.includes(from))
        node.textContent = node.textContent.replaceAll(from, to);
  });
}
export { list, object, text };
