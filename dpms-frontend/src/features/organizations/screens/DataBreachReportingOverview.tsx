"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function DataBreachReportingOverview() {
  return <div className={"organizations-portal min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col"}>
  <header className="sticky top-0 z-40 bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-lg py-2.5">
    <div className="flex items-center justify-between gap-gutter-md">
      <div className="flex items-center gap-gutter-sm min-w-0">
        <button id="sidebar-toggle" type="button" aria-label="Toggle navigation sidebar" className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-primary-navy hover:bg-light-surface-subtle shrink-0"><span className="material-symbols-outlined" aria-hidden="true">menu</span></button>
        <div className="w-9 h-9 rounded bg-primary-navy text-white flex items-center justify-center shrink-0"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">verified_user</span></div>
        <div className="flex flex-col min-w-0"><span className="font-title text-body-sm font-semibold text-primary-navy uppercase leading-tight truncate">Somali Data Protection Authority</span><span className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider truncate">DPMS · Organization Portal</span></div>
      </div>
      <div className="flex items-center gap-gutter-sm shrink-0">
        <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant font-label text-label-md text-primary-navy"><span className="material-symbols-outlined text-title-sm text-light-primary" aria-hidden="true">corporate_fare</span><span>{mockDatabase.organizations[4].name}</span></span>
      </div>
    </div>
  </header>

  <div className="flex-1 flex min-h-[1024px]" data-stitch-vh="min-h-[1024px]===min-h-screen">
    <aside id="org-sidebar" className="w-64 bg-light-surface-card border-r border-light-outline-variant p-gutter-md flex flex-col justify-between shrink-0 hidden lg:flex">
      <OrganizationSidebar />
      <div className="p-3 rounded bg-light-surface border border-light-outline-variant font-body text-body-sm text-light-on-surface-muted"><strong className="text-primary-navy block">Role: Data Controller</strong><span>Reg Ref: REG-SO-2019-4418</span></div>
    </aside>

    <main className="flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">Organization Portal / <span className="text-primary-navy">Data Breach Reporting</span></nav>
          <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-primary-navy">Data Breach Reporting</h1>
        </div>
        <Link href="/organizations/breaches/report" className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded bg-light-error text-white font-label text-label-lg hover:bg-primary-navy self-start">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">report_problem</span><span>Report New Data Breach</span>
        </Link>
      </div>

      <div className="p-gutter-md rounded-md bg-light-warning-tint border border-light-outline-variant flex items-start gap-gutter-sm font-body text-body-sm text-light-on-warning-tint">
        <span className="material-symbols-outlined shrink-0" aria-hidden="true">schedule</span>
        <span><strong>Notification Window:</strong> Report personal data breaches promptly upon discovery. Exact statutory notification hours and thresholds are marked <em>[Pending official confirmation]</em>.</span>
      </div>

      <section className="bg-light-surface-card border border-light-outline-variant rounded-md overflow-hidden">
        <div className="p-gutter-lg border-b border-light-outline-variant">
          <h2 className="font-title text-title-md text-primary-navy">Submitted Breach Notifications</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface border-b border-light-outline-variant font-label text-label-md text-light-on-surface-muted uppercase">
              <tr>
                <th className="py-3 px-gutter-lg">Incident ID</th>
                <th className="py-3 px-gutter-md">Incident Summary</th>
                <th className="py-3 px-gutter-md">Reported Date</th>
                <th className="py-3 px-gutter-md">DPA Status</th>
                <th className="py-3 px-gutter-lg text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
              <tr className="hover:bg-light-surface/60">
                <td className="py-3.5 px-gutter-lg font-mono text-mono-sm text-primary-navy">{mockDatabase.organizationPortal.breachId}</td>
                <td className="py-3.5 px-gutter-md font-medium text-primary-navy">Misdirected Branch Statement Batch (Contained)</td>
                <td className="py-3.5 px-gutter-md tabular-nums">2026-10-03</td>
                <td className="py-3.5 px-gutter-md"><span className="px-2.5 py-0.5 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md">Closed · Remediated</span></td>
                <td className="py-3.5 px-gutter-lg text-right"><Link href="/organizations/breaches/details" className="font-label text-label-lg text-light-primary hover:underline">View Details →</Link></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  </div>

  


</div>;
}
