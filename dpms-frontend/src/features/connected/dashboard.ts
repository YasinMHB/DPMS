import { backend } from "@/services/api/backend";
import { list, object, text, words } from "./dom";
import type { Context } from "./types";

const total = (value: unknown, statuses?: string[]) =>
  list(value).reduce((sum, row) => sum + (
    !statuses || statuses.includes(text(row.status))
      ? Number(object(row._count)._all ?? 0) : 0
  ), 0);
const label = (value: string) => value.toLowerCase().replaceAll("_", " ").replace(/^./, s => s.toUpperCase());
const breakdown = (value: unknown) => value === undefined ? "Unavailable for your role"
  : list(value).map(row => label(text(row.status)) + ": " + Number(object(row._count)._all ?? 0)).join(" · ") || "No records yet";

export function paintLiveChrome(root: HTMLElement, unread: number) {
  root.querySelectorAll<HTMLElement>('aside a[href$="/notifications"] [data-component-variant="numeric"]').forEach(badge => {
    badge.textContent = String(unread);
    badge.hidden = unread === 0;
  });
  root.querySelectorAll<HTMLElement>('button[aria-label^="Notifications"]').forEach(button => {
    button.setAttribute("aria-label", "Notifications (" + unread + " unread)");
    button.querySelectorAll<HTMLElement>("span.rounded-full").forEach(dot => { dot.hidden = unread === 0; });
  });
  root.querySelectorAll<HTMLElement>("main span, main p").forEach(el => {
    if (el.children.length) return;
    const value = words(el);
    if (/^(Sample Data|Demonstration Data)$/i.test(value)) el.textContent = "Live data";
    else if (/\(Sample Data\)/i.test(value)) el.textContent = value.replace(/\s*\(Sample Data\)/i, "");
  });
}

export function paintAdminDashboard(c: Context, data: Record<string, unknown>) {
  const overview = c.root.querySelector('[aria-label="Operational Overviews"]');
  const metrics: Array<{ path: string; key: string; caption: string; count?: string[] }> = [
    { path: "/admin/organizations", key: "organizations", caption: "Organizations in registry" },
    { path: "/admin/complaints", key: "complaints", caption: "Open complaints", count: ["SUBMITTED", "UNDER_REVIEW", "AWAITING_INFORMATION", "INVESTIGATING"] },
    { path: "/admin/compliance/builder", key: "compliance", caption: "Open submissions", count: ["SUBMITTED", "UNDER_REVIEW", "CHANGES_REQUIRED"] },
    { path: "/admin/certificates/details", key: "activeCertificates", caption: "Active certificates" },
  ];
  for (const metric of metrics) {
    const card = overview?.querySelector('a[href="' + metric.path + '"]');
    if (!card) continue;
    const number = card.querySelector('[data-design-text-token="headline-lg"]');
    if (number) number.textContent = data[metric.key] === undefined ? "—"
      : String(metric.count ? total(data[metric.key], metric.count) : data[metric.key]);
    const caption = number?.nextElementSibling;
    if (caption) caption.textContent = metric.caption;
    const details = card.querySelector(".grid");
    if (details) {
      const key = metric.key === "organizations" ? "registrations" : metric.key;
      details.textContent = metric.key === "activeCertificates"
        ? (data[metric.key] === undefined ? "Unavailable for your role" : "Currently valid certificates")
        : breakdown(data[key]);
      details.className = "pt-2 border-t border-admin-light-outline-variant text-admin-body-sm text-admin-light-on-surface-variant";
    }
  }
  for (const metric of [
    { path: "/admin/requests", key: "requests", title: "DPA requests", statuses: ["SENT"] },
    { path: "/admin/breaches", key: "breaches", title: "Open reports", statuses: ["SUBMITTED", "UNDER_ASSESSMENT", "FOLLOW_UP_REQUIRED"] },
    { path: "/admin/finance", key: "invoices", title: "Outstanding invoices", statuses: ["ISSUED", "PARTIALLY_PAID", "OVERDUE"] },
  ]) {
    const card = c.root.querySelector('[aria-label="Secondary Operational Metrics"] a[href="' + metric.path + '"]');
    if (!card) continue;
    const heading = card.querySelector('[data-design-text-token="label-md"]');
    if (heading && metric.key === "invoices") heading.textContent = "Finance overview";
    const value = card.querySelector('[data-design-text-token="headline-md"]');
    if (value) value.textContent = data[metric.key] === undefined ? "Unavailable" : total(data[metric.key], metric.statuses) + " " + metric.title;
    const detail = card.querySelector('[data-design-text-token="body-sm"]');
    if (detail) detail.textContent = breakdown(data[metric.key]);
  }
  const article = Array.from(c.root.querySelectorAll("main article")).find(el => words(el.querySelector("h2")).startsWith("Registrations & Complaints Trend"));
  if (article) {
    const heading = article.querySelector("h2");
    if (heading) heading.textContent = "Registrations & Complaints Trend (Last 12 Months)";
    const plot = article.querySelector<HTMLElement>('[class*="grid-cols-6"]');
    const trend = list(data.trend);
    if (plot) {
      const template = plot.firstElementChild?.cloneNode(true) as HTMLElement | undefined;
      plot.replaceChildren();
      const max = Math.max(1, ...trend.flatMap(r => [Number(r.registrations ?? 0), Number(r.complaints ?? 0)]));
      for (const row of trend) {
        if (!template) break;
        const column = template.cloneNode(true) as HTMLElement;
        const bars = column.querySelectorAll<HTMLElement>("[title]");
        ["registrations", "complaints"].forEach((key, i) => {
          if (!bars[i]) return;
          const count = row[key];
          bars[i].style.height = (Number(count ?? 0) / max * 100) + "%";
          bars[i].title = label(key) + ": " + (count === undefined ? "Unavailable" : count);
        });
        const month = column.querySelector("span");
        if (month) month.textContent = new Date(text(row.month) + "-01T00:00:00Z").toLocaleString("en", { month: "short", timeZone: "UTC" });
        plot.append(column);
      }
      if (!trend.some(r => Number(r.registrations ?? 0) + Number(r.complaints ?? 0))) {
        const message = document.createElement("p");
        message.className = "col-span-full text-admin-body-sm text-admin-light-on-surface-variant";
        message.textContent = "No activity available for this period.";
        plot.append(message);
      }
    }
  }
  const workload = Array.from(c.root.querySelectorAll("main article")).find(el => words(el.querySelector("h2")) === "Officer Workload")?.querySelector("tbody");
  if (workload) {
    const template = workload.rows[0]?.cloneNode(true) as HTMLTableRowElement | undefined;
    workload.replaceChildren();
    for (const row of list(data.workload)) {
      if (!template) break;
      const tr = template.cloneNode(true) as HTMLTableRowElement;
      [row.name, row.applications, row.complaints, row.pending].forEach((v, i) => { if (tr.cells[i]) tr.cells[i].textContent = text(v); });
      workload.append(tr);
    }
    if (!workload.rows.length) {
      const cell = workload.insertRow().insertCell();
      cell.colSpan = 4;
      cell.textContent = "No active assignments available.";
    }
  }
  const activity = Array.from(c.root.querySelectorAll("main section")).find(el => words(el.querySelector("h2")) === "Recent Operational Activity")?.querySelector<HTMLElement>("div.divide-y");
  if (activity) {
    const template = activity.firstElementChild?.cloneNode(true) as HTMLElement | undefined;
    activity.replaceChildren();
    for (const row of list(data.activity)) {
      if (!template) break;
      const item = template.cloneNode(true) as HTMLElement;
      const spans = item.querySelectorAll("span");
      [label(text(row.entityType)), label(text(row.action)), text(row.occurredAt)].forEach((v, i) => { if (spans[i]) spans[i].textContent = v; });
      activity.append(item);
    }
    if (!activity.children.length) activity.textContent = data.activity === undefined ? "Activity is unavailable for your role." : "No recent activity.";
  }
  const filter = c.root.querySelector<HTMLSelectElement>('[aria-label="Timeframe filter"]');
  if (filter) {
    filter.replaceChildren(new Option("Last 12 Months", "last12"));
    filter.disabled = true;
  }
}

export async function paintCitizenDashboard(c: Context) {
  const heading = c.root.querySelector("main h1");
  if (heading) heading.textContent = c.me ? "Welcome back, " + c.me.user.name : "Welcome back";
  const track = c.root.querySelector('main a[href="/citizens/complaints"] span[data-design-text-token="label-md"]');
  if (track) {
    const icon = track.querySelector("span");
    track.textContent = "View complaints ";
    if (icon) track.append(icon);
  }
  const section = Array.from(c.root.querySelectorAll("main section")).find(el => words(el.querySelector("h2")) === "Recent Notifications");
  const ul = section?.querySelector("ul");
  if (!ul) return;
  const template = ul.firstElementChild?.cloneNode(true) as HTMLElement | undefined;
  const notifications = (await backend.notifications()).notifications;
  ul.replaceChildren();
  for (const n of notifications.slice(0, 3)) {
    if (!template) break;
    const li = template.cloneNode(true) as HTMLElement;
    li.querySelector("span")!.textContent = n.title;
    const body = li.querySelector("p");
    if (body) body.textContent = n.body;
    if (n.readAt) li.querySelector('[aria-label="Unread"]')?.remove();
    ul.append(li);
  }
  if (!ul.children.length) {
    const li = document.createElement("li");
    li.className = "py-2.5 text-on-surface-muted";
    li.textContent = "No recent notifications.";
    ul.append(li);
  }
}
