"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function CertificateRenewalRenewalSubmitted() {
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
              {mockDatabase.organizations[4].name}
            </span>
            <span className="w-7 h-7 rounded-full bg-light-primary text-white font-label text-label-md flex items-center justify-center">
              AH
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
        </aside>

        <main className="flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <nav
                aria-label="Breadcrumb"
                className="font-body text-body-sm text-light-on-surface-muted"
              >
                Organization Portal / Registration &amp; Certificate /{" "}
                <span className="text-primary-navy">Certificate</span>
              </nav>
              <h1
                className="font-headline text-headline-lg text-primary-navy"
                data-design-text-token="headline-lg"
              >
                DPMS Registration Certificate
              </h1>
            </div>
          </div>

          <section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-sm text-primary-navy">
              Certificate Issuance Conditions (DPMS Decision Rule)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
              <div className="p-3 rounded bg-light-success-tint text-light-on-success-tint font-label text-label-md flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-title-sm"
                >
                  check_circle
                </span>
                1. Documents Complete
              </div>
              <div className="p-3 rounded bg-light-success-tint text-light-on-success-tint font-label text-label-md flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-title-sm"
                >
                  check_circle
                </span>
                2. DPA Review Approved
              </div>
              <div
                className="p-3 rounded bg-light-success-tint text-light-on-success-tint font-label text-label-md flex items-center gap-2"
                id="cond-fee"
              >
                3. Registration Fee Paid
              </div>
            </div>
          </section>

          <section className="bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-8 flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <span className="font-mono text-title-md text-primary-navy">
                  DPA 20260001482
                </span>
                <span
                  className="px-3 py-1 rounded-full font-label text-label-md bg-light-success-tint text-light-on-success-tint"
                  id="cert-badge"
                >
                  Active
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <span className="font-label text-label-md text-light-on-surface-muted uppercase block">
                    Organization
                  </span>
                  <span className="font-title text-title-md text-primary-navy">
                    {mockDatabase.organizations[4].name}
                  </span>
                </div>
                <div>
                  <span className="font-label text-label-md text-light-on-surface-muted uppercase block">
                    Public Verification Link
                  </span>
                  <span className="font-mono text-body-sm text-light-primary">
                    verify/DPA-20260001482
                  </span>
                </div>
                <div>
                  <span className="font-label text-label-md text-light-on-surface-muted uppercase block">
                    Issue Date
                  </span>
                  <span className="font-body text-body-md tabular-nums">
                    2026-01-15
                  </span>
                </div>
                <div>
                  <span className="font-label text-label-md text-light-on-surface-muted uppercase block">
                    Expiry Date
                  </span>
                  <span className="font-body text-body-md tabular-nums">
                    2027-01-14
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm">
                <button
                  className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy"
                  type="button"
                >
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-title-md"
                  >
                    download
                  </span>
                  <span>Download Certificate PDF</span>
                </button>
                <button
                  className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded border border-light-outline-variant text-primary-navy font-label text-label-lg hover:bg-light-surface-subtle"
                  type="button"
                >
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-title-md"
                  >
                    content_copy
                  </span>
                  <span>Copy Verification Link</span>
                </button>
              </div>
            </div>
            <div className="lg:col-span-4 flex flex-col items-center justify-center p-gutter-lg bg-light-surface rounded border border-light-outline-variant gap-2">
              <div className="w-32 h-32 bg-white border border-light-outline-variant rounded flex items-center justify-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-primary-navy"
                  style={{ fontSize: "84px" }}
                >
                  qr_code_2
                </span>
              </div>
              <span className="font-label text-label-md text-light-on-surface-muted">
                Scan to verify public status
              </span>
            </div>
          </section>

          <section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-title text-title-md text-primary-navy">
                Certificate &amp; Registration Renewal
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-muted">
                Review existing organization details, attach updated supporting
                documents, and submit a renewal request when applicable.
              </p>
            </div>
            <button
              className="px-gutter-lg py-2.5 rounded border border-light-primary text-light-primary font-label text-label-lg hover:bg-light-primary-tint shrink-0"
              data-org-click="document.getElementById(&#39;renewal-msg&#39;).hidden = false;"
              type="button"
            >
              Start Renewal Application
            </button>
          </section>
          <div
            className="p-gutter-md rounded bg-light-primary-tint text-light-on-primary-tint font-body text-body-sm"
            id="renewal-msg"
          >
            Renewal workflow initialized using current registration record
            REG-SO-2019-4418.
          </div>
        </main>
      </div>
    </div>
  );
}
