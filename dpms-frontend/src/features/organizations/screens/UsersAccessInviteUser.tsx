"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function UsersAccessInviteUser() {
  return (
    <div
      className={
        "organizations-portal min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col"
      }
    >
      <header className="sticky top-0 z-40 bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-lg py-2.5">
        <div className="flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              aria-label="Toggle navigation sidebar"
              className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-primary-navy hover:bg-light-surface-subtle shrink-0"
              id="sidebar-toggle"
              type="button"
            >
              <span aria-hidden="true" className="material-symbols-outlined">
                menu
              </span>
            </button>
            <div className="w-9 h-9 rounded bg-primary-navy text-white flex items-center justify-center shrink-0">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-title-lg"
              >
                verified_user
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-title text-body-sm font-semibold text-primary-navy uppercase leading-tight truncate">
                Somali Data Protection Authority
              </span>
              <span className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider truncate">
                DPMS · Organization Portal
              </span>
            </div>
          </div>
          <div className="flex items-center gap-gutter-sm shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant font-label text-label-md text-primary-navy">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-title-sm text-light-primary"
              >
                corporate_fare
              </span>
              <span>{mockDatabase.organizations[4].name}</span>
            </span>
          </div>
        </div>
      </header>
      <div
        className="flex-1 flex min-h-[1024px]"
        data-stitch-vh="min-h-[1024px]===min-h-screen"
      >
        <aside
          className="w-64 bg-light-surface-card border-r border-light-outline-variant p-gutter-md flex flex-col justify-between shrink-0 hidden lg:flex"
          id="org-sidebar"
        >
          <OrganizationSidebar />
          <div className="p-3 rounded bg-light-surface border border-light-outline-variant font-body text-body-sm text-light-on-surface-muted">
            <strong className="text-primary-navy block">
              Role: Data Controller
            </strong>
            <span>Reg Ref: REG-SO-2019-4418</span>
          </div>
        </aside>
        <main className="flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <nav
                aria-label="Breadcrumb"
                className="font-body text-body-sm text-light-on-surface-muted"
              >
                Organization Portal / Settings /{" "}
                <span className="text-primary-navy">Users &amp; Access</span>
              </nav>
              <h1
                className="font-headline text-headline-lg text-primary-navy"
                data-design-text-token="headline-lg"
              >
                Users &amp; Access Management
              </h1>
            </div>
            <button
              className="px-gutter-md py-2 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy"
              data-org-click="document.getElementById(&#39;invite-panel&#39;).hidden = false;"
              type="button"
            >
              + Request User Access
            </button>
          </div>
          <nav
            aria-label="Settings sections"
            className="flex flex-wrap gap-2 border-b border-light-outline-variant pb-3"
          >
            <Link
              className="px-3 py-1.5 rounded bg-light-surface-card border border-light-outline-variant text-primary-navy font-label text-label-md"
              href="/organizations/settings/profile"
            >
              Organization Profile
            </Link>
            <Link
              aria-current="page"
              className="px-3 py-1.5 rounded bg-light-primary text-white font-label text-label-md"
              href="/organizations/settings/users"
            >
              Users &amp; Access
            </Link>
            <Link
              className="px-3 py-1.5 rounded bg-light-surface-card border border-light-outline-variant text-primary-navy font-label text-label-md"
              href="/organizations/settings/notifications"
            >
              Notifications
            </Link>
            <Link
              className="px-3 py-1.5 rounded bg-light-surface-card border border-light-outline-variant text-primary-navy font-label text-label-md"
              href="/organizations/settings/security"
            >
              Account Security
            </Link>
          </nav>
          <div className="p-gutter-md rounded-md bg-light-primary-tint border border-light-outline-variant font-body text-body-sm text-light-on-primary-tint">
            <strong>Approval Governance:</strong> New organization portal users
            and role escalations remain pending until verified by your Primary
            Organization Administrator (and DPA Admin where required).
          </div>
          <section
            className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm max-w-3xl"
            id="invite-panel"
          >
            <h2 className="font-title text-title-md text-primary-navy">
              Invite Team Member (Subject to Approval)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <input
                className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-sm focus-visible:ring-2 focus-visible:ring-light-primary"
                placeholder="colleague@samplefinancial.so"
                type="email"
              />
              <select className="px-3 py-2 rounded border border-light-outline-variant font-body text-body-sm focus-visible:ring-2 focus-visible:ring-light-primary">
                <option>Compliance Contributor</option>
                <option>Finance &amp; Billing</option>
                <option>Read-Only Viewer</option>
              </select>
            </div>
            <button
              className="self-start px-gutter-md py-2 rounded bg-light-primary text-white font-label text-label-md"
              data-org-click="document.getElementById(&#39;invite-sent&#39;).hidden = false;"
              type="button"
            >
              Submit Access Request
            </button>
          </section>
          <section className="bg-light-surface-card border border-light-outline-variant rounded-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-body text-body-sm">
                <thead className="bg-light-surface border-b border-light-outline-variant font-label text-label-md text-light-on-surface-muted uppercase">
                  <tr>
                    <th className="py-3 px-gutter-lg">Name</th>
                    <th className="py-3 px-gutter-md">Work Email</th>
                    <th className="py-3 px-gutter-md">Role</th>
                    <th className="py-3 px-gutter-lg">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  <tr>
                    <td className="py-3 px-gutter-lg font-medium text-primary-navy">
                      Amina Hassan Farah
                    </td>
                    <td className="py-3 px-gutter-md">
                      amina.farah@samplefinancial.so
                    </td>
                    <td className="py-3 px-gutter-md">Primary DPO / Admin</td>
                    <td className="py-3 px-gutter-lg">
                      <span className="px-2.5 py-0.5 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md">
                        Active
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-gutter-lg font-medium text-primary-navy">
                      Abdiqani Mohamed Ali
                    </td>
                    <td className="py-3 px-gutter-md">
                      a.mohamed@samplefinancial.so
                    </td>
                    <td className="py-3 px-gutter-md">
                      Compliance Contributor
                    </td>
                    <td className="py-3 px-gutter-lg">
                      <span className="px-2.5 py-0.5 rounded-full bg-light-warning-tint text-light-on-warning-tint font-label text-label-md">
                        Pending Approval
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
