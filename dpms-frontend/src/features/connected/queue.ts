import { get, post, query } from "@/services/api/client";
import { list, object, table, text, notice } from "./dom";
import type { Context } from "./types";

export async function paintQueue(c: Context) {
  const status = c.query.get("status") ?? "";
  const page = Math.max(1, c.page || 1);
  const [summary, result] = await Promise.all([
    get<{ counts: Record<string, number>; total: number }>("/staff/registrations/summary"),
    get<{ applications: Record<string, unknown>[] }>(query("/staff/registrations", {
      page: String(page), limit: "10", status: status || undefined,
    })),
  ]);
  c.rows = list(result.applications).map(r => ({
    ...r, id: text(r.id), organizationName: text(object(r.organization).name),
    type: text(object(r.organization).type) || "Not provided",
    reviewer: text(object(r.reviewer).name) || "Unassigned",
    progress: r.status === "APPROVED" || r.status === "ISSUED" ? "Decision recorded" : r.reviewerId ? "Assigned" : "Awaiting assignment",
  }));
  table(c.root, c.rows, r => "/admin/applications/review?id=" + r.id, "main table",
    ["reference", "organizationName", "type", "submittedAt", "status", "reviewer", "progress"]);
  c.root.querySelectorAll<HTMLTableRowElement>("main table tbody tr[data-api-id]").forEach(row => {
    const record = c.rows.find(r => r.id === row.dataset.apiId);
    if (!record || !["SUBMITTED", "UNDER_REVIEW"].includes(text(record.status))) return;
    const cell = row.cells[row.cells.length - 1];
    if (!record.reviewerId && record.status === "SUBMITTED" && c.me) {
      cell.querySelectorAll<HTMLElement>("a,button").forEach(action => {
        action.dataset.queueControl = "true";
        action.onclick = async event => {
          event.preventDefault();
          action.setAttribute("aria-disabled", "true");
          try {
            await post("/staff/registrations/" + record.id + "/assign", {
              reviewerId: c.me!.user.id, expectedRevision: record.revision,
            });
            c.go("/admin/applications/review", { id: record.id });
          } catch {
            notice(c.root, "Unable to assign this application to your account. Check reviewer eligibility or refresh the queue.", true);
          } finally {
            action.removeAttribute("aria-disabled");
          }
        };
      });
    }
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.queueControl = "true";
    button.className = "ml-2 text-admin-light-secondary font-admin-label";
    button.textContent = record.reviewer === "Unassigned" ? "Assign" : "Reassign";
    button.onclick = async () => {
      try {
        const people = await get<{ reviewers: { id: string; name: string }[] }>(
          query("/staff/reviewers", { permission: "registrations.review", organizationId: text(record.organizationId) }));
        if (!people.reviewers.length) {
          c.dialog({ title: "No eligible reviewers", fields: [], submit: "Close", action: async () => {} });
          return;
        }
        c.dialog({ title: "Assign reviewer", fields: [{
          name: "reviewerId", label: "Independent reviewer", type: "select", required: true,
          options: people.reviewers.map(p => ({ value: p.id, label: p.name })),
        }], submit: "Assign", action: async values => {
          await post("/staff/registrations/" + record.id + "/assign", { ...values, expectedRevision: record.revision });
          await c.reload();
        } });
      } catch {
        button.textContent = "Unable to load reviewers";
      }
    };
    cell.append(button);
  });
  const labels = ["All", "Submitted", "Under Review", "More Info Required", "Approved", "Rejected"];
  const statuses = ["", "SUBMITTED", "UNDER_REVIEW", "MORE_INFO_REQUIRED", "APPROVED", "REJECTED"];
  c.root.querySelectorAll<HTMLButtonElement>("main button").forEach(button => {
    const index = labels.findIndex(label => button.textContent?.trim().startsWith(label + " ("));
    if (index < 0) return;
    const key = statuses[index];
    button.dataset.queueControl = "true";
    button.textContent = labels[index] + " (" + (key ? summary.counts[key] ?? 0 : summary.total) + ")";
    button.setAttribute("aria-pressed", String(key === status));
    button.onclick = () => c.go("/admin/applications" + (key ? "?status=" + key : ""));
  });
  const total = status ? summary.counts[status] ?? 0 : summary.total;
  const footer = Array.from(c.root.querySelectorAll("main span")).find(el => el.textContent?.trim().startsWith("Showing "));
  if (!footer) return;
  footer.textContent = total ? "Showing " + ((page - 1) * 10 + 1) + "–" + Math.min(page * 10, total) + " of " + total + " applications" : "No applications found";
  const controls = footer.parentElement?.lastElementChild;
  if (!controls || controls === footer) return;
  const make = (label: string, n: number, disabled: boolean) => {
    const el = document.createElement("button");
    el.type = "button";
    el.dataset.queueControl = "true";
    el.className = "px-2.5 py-1 rounded-admin border border-admin-light-outline-variant font-admin-label text-admin-label-sm";
    el.textContent = label;
    el.disabled = disabled;
    if (!disabled) el.onclick = () => {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (n > 1) params.set("page", String(n));
      c.go("/admin/applications" + (params.size ? "?" + params : ""));
    };
    return el;
  };
  const pages = Math.ceil(total / 10);
  controls.replaceChildren(make("Previous", page - 1, page <= 1));
  for (let n = 1; n <= pages; n++) controls.append(make(String(n), n, n === page));
  controls.append(make("Next", page + 1, page >= pages));
}
