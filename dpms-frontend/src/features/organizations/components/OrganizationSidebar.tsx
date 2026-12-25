"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { canAccessOrganizationRoute, getOrganizationAccount } from "@/services/organization.service";

const items = [
  ["dashboard", "home", "Home"],
  ["registration/details", "badge", "Registration & Certificate"],
  ["certificate", "verified", "Certificate & Renewal"],
  ["compliance", "assignment_turned_in", "Compliance"],
  ["complaints", "chat_bubble_outline", "Complaints"],
  ["requests", "mark_email_unread", "DPA Requests"],
  ["breaches", "gpp_maybe", "Breach Reporting"],
  ["payments", "payments", "Payments"],
  ["settings/profile", "settings", "Settings"],
] as const;

export function OrganizationSidebar() {
  const path = usePathname().replace(/^\/organizations\//, "");
  const account = getOrganizationAccount();
  const active =
    path === "certificate"
      ? "certificate"
      : path.startsWith("registration")
        ? "registration/details"
        : path.startsWith("settings")
          ? "settings/profile"
          : items.find(
              ([route]) => path === route || path.startsWith(route + "/"),
            )?.[0];
  return (
    <nav aria-label="Organization workspace" className="flex flex-col gap-1">
      {items.filter(([route]) => account && canAccessOrganizationRoute(account, route)).map(([route, icon, label]) => (
        <Link
          key={route}
          href={"/organizations/" + route}
          aria-current={active === route ? "page" : undefined}
          className={
            "flex items-center gap-gutter-sm px-3 py-2.5 rounded font-label text-label-lg " +
            (active === route
              ? "bg-light-primary-tint text-light-primary"
              : "text-light-on-surface hover:bg-light-surface-subtle")
          }
        >
          <span
            className="material-symbols-outlined text-title-lg"
            aria-hidden="true"
          >
            {icon}
          </span>
          <span>{label}</span>
          {route === "requests" && (
            <span className="px-2 py-0.5 rounded-full bg-light-warning-tint text-light-on-warning-tint font-label text-label-md">
              1
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
