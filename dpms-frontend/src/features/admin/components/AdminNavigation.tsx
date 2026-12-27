"use client";

import Link from "next/link";
import { demoEnabled } from "@/lib/portal-mode";
import { usePathname } from "next/navigation";
import { canAccessAdminRoute, getStaffAccount } from "@/services/admin.service";
import { useSession } from "@/services/api/session";

const groups = [
  {
    label: "Core Modules",
    items: [
      ["dashboard", "home", "Home"],
      ["organizations", "corporate_fare", "Organizations"],
      ["applications", "fact_check", "Organization Submission Approval"],
      ["complaints", "gavel", "Complaints"],
      ["compliance/builder", "assignment_turned_in", "Compliance"],
      ["reports", "bar_chart", "Reports"],
      ["settings", "settings", "Settings"],
      ["users", "manage_accounts", "Users"],
    ],
  },
  {
    label: "Operations",
    items: [
      ["breaches", "report_problem", "Data Breach Reports"],
      ["requests", "forum", "DPA Requests"],
      ["finance", "payments", "Finance & Payments"],
      ["audit", "history", "Audit Log"],
    ],
  },
];

export function AdminNavigation() {
  const pathname = usePathname().replace(/^\/admin\/?/, "");
  const account = getStaffAccount();
  const { me } = useSession();
  const permissions: Record<string, string[]> = {
    dashboard: ["reports.read"],
    organizations: ["organizations.read"],
    applications: ["registrations.review"],
    complaints: ["complaints.review"],
    "compliance/builder": ["compliance.review"],
    reports: ["reports.read"],
    settings: ["settings.manage"],
    users: ["users.manage", "access.manage"],
    "certificates/details": ["certificates.read"],
    breaches: ["breaches.review"],
    requests: ["requests.manage"],
    finance: ["payments.manage"],
    audit: ["audit.read"],
  };
  return (
    <nav aria-label="Primary Navigation" className="p-3 flex flex-col gap-1">
      {groups.map((group) => {
        const visible = demoEnabled()
          ? group.items.filter(([route]) => canAccessAdminRoute(account, route))
          : group.items.filter(([route]) =>
              permissions[route]?.some((permission) =>
                me?.permissions.includes(permission),
              ),
            );
        if (!visible.length) return null;
        return (
          <div key={group.label} className="flex flex-col gap-1">
            <p className="px-3 pt-2 pb-1.5 font-admin-label text-admin-label-sm uppercase tracking-wider text-admin-light-on-surface-variant">
              {group.label}
            </p>
            {visible.map(([route, icon, label]) => {
              const active = pathname.split("/")[0] === route.split("/")[0];
              return (
                <Link
                  key={route}
                  href={"/admin/" + route}
                  aria-current={active ? "page" : undefined}
                  className={
                    "flex items-center gap-2.5 px-3 py-2 rounded-admin font-admin-label text-admin-label-md " +
                    (active
                      ? "bg-admin-light-secondary-container text-admin-light-on-secondary-container"
                      : "text-admin-light-on-surface hover:bg-admin-light-surface-container")
                  }
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    {icon}
                  </span>
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}
