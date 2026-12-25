"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function AccountSecurityPasswordUpdated() {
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
          <div>
            <nav
              aria-label="Breadcrumb"
              className="font-body text-body-sm text-light-on-surface-muted"
            >
              Organization Portal / Settings /{" "}
              <span className="text-primary-navy">Account Security</span>
            </nav>
            <h1
              className="font-headline text-headline-lg text-primary-navy"
              data-design-text-token="headline-lg"
            >
              Account Security
            </h1>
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
              className="px-3 py-1.5 rounded bg-light-surface-card border border-light-outline-variant text-primary-navy font-label text-label-md"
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
              aria-current="page"
              className="px-3 py-1.5 rounded bg-light-primary text-white font-label text-label-md"
              href="/organizations/settings/security"
            >
              Account Security
            </Link>
          </nav>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg max-w-5xl">
            <form
              className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
              data-org-submit="event.preventDefault(); document.getElementById(&#39;pw-ok&#39;).hidden = false;"
            >
              <h2 className="font-title text-title-md text-primary-navy">
                Change Password
              </h2>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary-navy">
                  Current Password
                </span>
                <input
                  className="px-3 py-2 rounded border border-light-outline-variant focus-visible:ring-2 focus-visible:ring-light-primary"
                  required
                  type="password"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-primary-navy">
                  New Password
                </span>
                <input
                  className="px-3 py-2 rounded border border-light-outline-variant focus-visible:ring-2 focus-visible:ring-light-primary"
                  required
                  type="password"
                />
              </label>
              <button
                className="self-start px-gutter-md py-2 rounded bg-light-primary text-white font-label text-label-lg"
                type="submit"
              >
                Update Password
              </button>
              <div
                className="p-2.5 rounded bg-light-success-tint text-light-on-success-tint font-body text-body-sm"
                id="pw-ok"
                role="status"
              >
                Password updated.
              </div>
            </form>
            <section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-primary-navy">
                  Two-Factor Authentication (2FA)
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md">
                  Enabled
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-muted">
                Authenticator app &amp; verified work phone are active for Amina
                Hassan Farah.
              </p>
              <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between font-body text-body-sm">
                <span>Current Session · Mogadishu, SO</span>
                <Link
                  className="font-label text-label-md text-light-error hover:underline"
                  href="/organizations/login"
                >
                  Sign Out All Sessions
                </Link>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
