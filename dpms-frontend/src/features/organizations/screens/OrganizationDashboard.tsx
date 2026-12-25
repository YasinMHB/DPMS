"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function OrganizationDashboard() {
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
              id="sidebar-toggle"
              type="button"
              aria-label="Toggle navigation sidebar"
              className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-primary-navy hover:bg-light-surface-subtle shrink-0"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                menu
              </span>
            </button>
            <div className="w-9 h-9 rounded bg-primary-navy text-white flex items-center justify-center shrink-0">
              <span
                className="material-symbols-outlined text-title-lg"
                aria-hidden="true"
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
                className="material-symbols-outlined text-title-sm text-light-primary"
                aria-hidden="true"
              >
                corporate_fare
              </span>
              <span>{mockDatabase.organizations[4].name}</span>
            </span>

            <div className="relative">
              <button
                id="notif-btn"
                type="button"
                aria-label="Notifications"
                data-org-click="document.getElementById(&#39;notif-menu&#39;).hidden = !document.getElementById(&#39;notif-menu&#39;).hidden;"
                className="relative w-9 h-9 rounded border border-light-outline-variant flex items-center justify-center text-primary-navy hover:bg-light-surface-subtle"
              >
                <span
                  className="material-symbols-outlined text-title-lg"
                  aria-hidden="true"
                >
                  notifications
                </span>
                <span
                  className="w-2 h-2 rounded-full bg-light-error absolute top-1.5 right-1.5"
                  aria-hidden="true"
                ></span>
              </button>
              <div
                id="notif-menu"
                hidden
                className="absolute right-0 mt-2 w-80 bg-light-surface-card border border-light-outline-variant rounded-md shadow-lg p-gutter-md z-50 flex flex-col gap-gutter-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-title text-title-sm text-primary-navy">
                    Notifications
                  </span>
                  <span className="font-label text-label-md text-light-primary">
                    2 New
                  </span>
                </div>
                <div className="p-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-sm">
                  <strong>DPA Request REQ-2026-041</strong> awaiting response.
                </div>
                <div className="p-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-sm">
                  <strong>Compliance Q1</strong> assigned for review.
                </div>
              </div>
            </div>

            <Link
              href="/resources"
              aria-label="Help and Support"
              className="hidden sm:inline-flex w-9 h-9 rounded border border-light-outline-variant items-center justify-center text-primary-navy hover:bg-light-surface-subtle"
            >
              <span
                className="material-symbols-outlined text-title-lg"
                aria-hidden="true"
              >
                help_outline
              </span>
            </Link>

            <div className="relative">
              <button
                type="button"
                data-org-click="document.getElementById(&#39;user-menu&#39;).hidden = !document.getElementById(&#39;user-menu&#39;).hidden;"
                className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded border border-light-outline-variant hover:bg-light-surface-subtle"
              >
                <span className="w-7 h-7 rounded-full bg-light-primary text-white font-label text-label-md flex items-center justify-center">
                  AH
                </span>
                <span className="hidden sm:inline font-label text-label-md text-primary-navy">
                  Amina H.
                </span>
                <span
                  className="material-symbols-outlined text-title-sm text-light-on-surface-muted"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </button>
              <div
                id="user-menu"
                hidden
                className="absolute right-0 mt-2 w-48 bg-light-surface-card border border-light-outline-variant rounded-md shadow-lg p-1.5 z-50 flex flex-col"
              >
                <Link
                  href="/organizations/login"
                  className="px-3 py-2 rounded hover:bg-light-surface-subtle font-body text-body-sm text-light-error"
                >
                  Sign Out
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div
        className="flex-1 flex min-h-[1024px]"
        data-stitch-vh="min-h-[1024px]===min-h-screen"
      >
        <aside
          id="org-sidebar"
          className="w-64 bg-light-surface-card border-r border-light-outline-variant p-gutter-md flex flex-col justify-between shrink-0 hidden lg:flex"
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <nav
                aria-label="Breadcrumb"
                className="font-body text-body-sm text-light-on-surface-muted"
              >
                Organization Portal /{" "}
                <span className="text-primary-navy">Home</span>
              </nav>
              <h1
                data-design-text-token="headline-lg"
                className="font-headline text-headline-lg text-primary-navy"
              >
                Organization Dashboard
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <Link
                href="/organizations/certificate"
                className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded border border-light-outline-variant bg-light-surface-card text-primary-navy font-label text-label-lg hover:bg-light-surface-subtle"
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  verified
                </span>
                <span>View Certificate</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
            <section className="lg:col-span-7 bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div>
                  <h2 className="font-title text-title-md text-primary-navy">
                    12-Month Case &amp; Compliance Activity
                  </h2>
                  <span className="font-body text-body-sm text-light-on-surface-muted">
                    Illustrative sample data (Jan–Dec 2026)
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-light-surface-subtle text-light-on-surface-muted font-label text-label-md">
                  Sample Data
                </span>
              </div>

              <div
                className="h-44 flex items-end gap-2 pt-4 border-b border-light-outline-variant"
                role="img"
                aria-label="12-month sample activity bar chart"
              >
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-light-primary rounded-t h-10"></div>
                  <span className="font-label text-label-md text-light-on-surface-muted">
                    J
                  </span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-light-primary rounded-t h-14"></div>
                  <span className="font-label text-label-md text-light-on-surface-muted">
                    F
                  </span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-light-primary rounded-t h-8"></div>
                  <span className="font-label text-label-md text-light-on-surface-muted">
                    M
                  </span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-light-primary rounded-t h-16"></div>
                  <span className="font-label text-label-md text-light-on-surface-muted">
                    A
                  </span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-light-primary rounded-t h-12"></div>
                  <span className="font-label text-label-md text-light-on-surface-muted">
                    M
                  </span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-light-primary rounded-t h-20"></div>
                  <span className="font-label text-label-md text-light-on-surface-muted">
                    J
                  </span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-light-primary rounded-t h-14"></div>
                  <span className="font-label text-label-md text-light-on-surface-muted">
                    J
                  </span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-light-primary rounded-t h-10"></div>
                  <span className="font-label text-label-md text-light-on-surface-muted">
                    A
                  </span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-teal rounded-t h-24"></div>
                  <span className="font-label text-label-md text-light-on-surface-muted">
                    S
                  </span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-light-primary rounded-t h-16"></div>
                  <span className="font-label text-label-md text-light-on-surface-muted">
                    O
                  </span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-light-primary rounded-t h-12"></div>
                  <span className="font-label text-label-md text-light-on-surface-muted">
                    N
                  </span>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-teal rounded-t h-20"></div>
                  <span className="font-label text-label-md text-light-on-surface-muted">
                    D
                  </span>
                </div>
              </div>
            </section>

            <section className="lg:col-span-5 bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-md text-primary-navy">
                Recent Activity &amp; Case Updates
              </h2>
              <ul className="flex flex-col gap-gutter-sm font-body text-body-sm">
                <li className="pb-2 border-b border-light-outline-variant flex justify-between gap-2">
                  <span>
                    DPA Request{" "}
                    <span className="font-mono">
                      {mockDatabase.organizationPortal.requestId}
                    </span>{" "}
                    received
                  </span>
                  <span className="text-light-on-surface-muted tabular-nums">
                    2026-12-15
                  </span>
                </li>
                <li className="pb-2 border-b border-light-outline-variant flex justify-between gap-2">
                  <span>
                    Case{" "}
                    <span className="font-mono">
                      {mockDatabase.organizationPortal.complaintId}
                    </span>{" "}
                    (Permitted summary only)
                  </span>
                  <span className="text-light-on-surface-muted tabular-nums">
                    2026-12-10
                  </span>
                </li>
                <li className="pb-2 border-b border-light-outline-variant flex justify-between gap-2">
                  <span>
                    Annual fee invoice{" "}
                    <span className="font-mono">INV-2026-088</span> paid
                  </span>
                  <span className="text-light-on-surface-muted tabular-nums">
                    2026-01-15
                  </span>
                </li>
                <li className="flex justify-between gap-2">
                  <span>
                    Certificate{" "}
                    <span className="font-mono">DPA 20260001482</span> issued
                  </span>
                  <span className="text-light-on-surface-muted tabular-nums">
                    2026-01-15
                  </span>
                </li>
              </ul>
            </section>
          </div>

          {/* <section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg grid grid-cols-2 md:grid-cols-5 gap-gutter-md">
        <div><span className="font-label text-label-md text-light-on-surface-muted uppercase block">Organization</span><span className="font-title text-title-sm text-primary-navy">{mockDatabase.organizations[4].name}</span></div>
        <div><span className="font-label text-label-md text-light-on-surface-muted uppercase block">Type</span><span className="font-body text-body-sm text-light-on-surface">Bank / Financial</span></div>
        <div><span className="font-label text-label-md text-light-on-surface-muted uppercase block">DP Role</span><span className="font-body text-body-sm text-light-on-surface">Data Controller</span></div>
        <div><span className="font-label text-label-md text-light-on-surface-muted uppercase block">Registration</span><span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md">Approved</span></div>
        <div><span className="font-label text-label-md text-light-on-surface-muted uppercase block">Certificate</span><span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md">Active</span></div>
      </section> */}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
            <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
              <div>
                <h2 className="font-title text-title-md text-primary-navy mb-gutter-sm">
                  Registration Summary
                </h2>
                <dl className="grid grid-cols-2 gap-2 font-body text-body-sm">
                  <dt className="text-light-on-surface-muted">Reference</dt>
                  <dd className="font-mono text-primary-navy">
                    APP-2026-00941
                  </dd>
                  <dt className="text-light-on-surface-muted">Status</dt>
                  <dd className="text-light-success font-semibold">Approved</dd>
                  <dt className="text-light-on-surface-muted">Approved Date</dt>
                  <dd className="tabular-nums">2026-01-15</dd>
                </dl>
              </div>
              <Link
                href="/organizations/registration/details"
                className="font-label text-label-lg text-light-primary hover:underline"
              >
                View Registration Details →
              </Link>
            </article>

            <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
              <div>
                <h2 className="font-title text-title-md text-primary-navy mb-gutter-sm">
                  Certificate Summary
                </h2>
                <dl className="grid grid-cols-2 gap-2 font-body text-body-sm">
                  <dt className="text-light-on-surface-muted">
                    Certificate ID
                  </dt>
                  <dd className="font-mono text-primary-navy">
                    DPA 20260001482
                  </dd>
                  <dt className="text-light-on-surface-muted">Issue Date</dt>
                  <dd className="tabular-nums">2026-01-15</dd>
                  <dt className="text-light-on-surface-muted">Expiry Date</dt>
                  <dd className="tabular-nums">2027-01-14</dd>
                </dl>
              </div>
              <Link
                href="/organizations/certificate"
                className="font-label text-label-lg text-light-primary hover:underline"
              >
                Manage Certificate &amp; QR →
              </Link>
            </article>

            <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-title text-title-md text-primary-navy">
                Outstanding Actions
              </h2>
              <div className="p-2.5 rounded bg-light-warning-tint/60 border border-light-outline-variant flex items-center justify-between">
                <span className="font-body text-body-sm">
                  <strong>1 Pending DPA Request</strong> (Due 2026-12-22)
                </span>
                <span className="font-label text-label-md text-light-primary">
                  Review
                </span>
              </div>
              <div className="p-2.5 rounded bg-light-primary-tint/60 border border-light-outline-variant flex items-center justify-between">
                <span className="font-body text-body-sm">
                  <strong>1 Compliance Questionnaire</strong>
                </span>
                <span className="font-label text-label-md text-light-primary">
                  Open
                </span>
              </div>
              <div className="p-2.5 rounded bg-light-surface border border-light-outline-variant flex items-center justify-between">
                <span className="font-body text-body-sm">
                  <strong>0 Outstanding Invoices</strong>
                </span>
                <span className="font-label text-label-md text-light-success">
                  Paid
                </span>
              </div>
            </article>
          </div>
        </main>
      </div>
    </div>
  );
}
