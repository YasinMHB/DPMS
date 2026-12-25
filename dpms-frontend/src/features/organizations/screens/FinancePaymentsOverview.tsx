"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function FinancePaymentsOverview() {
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
      <div>
        <nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">Organization Portal / <span className="text-primary-navy">Finance &amp; Payments</span></nav>
        <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-primary-navy">Finance &amp; Payments Overview</h1>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-muted uppercase">Outstanding Balance</span>
          <span className="font-headline text-headline-md text-light-warning tabular-nums">$250.00</span>
          <span className="font-body text-body-sm text-light-on-surface-muted">Sample Renewal Fee (Pending official schedule)</span>
        </article>
        <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-muted uppercase">Paid Year-to-Date</span>
          <span className="font-headline text-headline-md text-primary-navy tabular-nums">$500.00</span>
          <span className="font-body text-body-sm text-light-on-surface-muted">Initial Registration (Sample)</span>
        </article>
        <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-muted uppercase">Next Invoice Due</span>
          <span className="font-headline text-headline-md text-primary-navy tabular-nums">2027-01-14</span>
          <span className="font-body text-body-sm text-light-on-surface-muted">Certificate Renewal Cycle</span>
        </article>
      </section>

      <section className="bg-light-surface-card border border-light-outline-variant rounded-md overflow-hidden">
        <div className="p-gutter-lg border-b border-light-outline-variant">
          <h2 className="font-title text-title-md text-primary-navy">Invoices &amp; Fee Statements</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface border-b border-light-outline-variant font-label text-label-md text-light-on-surface-muted uppercase">
              <tr>
                <th className="py-3 px-gutter-lg">Invoice ID</th>
                <th className="py-3 px-gutter-md">Description</th>
                <th className="py-3 px-gutter-md">Sample Amount</th>
                <th className="py-3 px-gutter-md">Status</th>
                <th className="py-3 px-gutter-lg text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
              <tr className="hover:bg-light-surface/60">
                <td className="py-3.5 px-gutter-lg font-mono text-mono-sm text-primary-navy">{mockDatabase.organizationPortal.invoiceId}</td>
                <td className="py-3.5 px-gutter-md font-medium text-primary-navy">2027 Annual Certificate Renewal Fee</td>
                <td className="py-3.5 px-gutter-md tabular-nums">$250.00</td>
                <td className="py-3.5 px-gutter-md"><span className="px-2.5 py-0.5 rounded-full bg-light-warning-tint text-light-on-warning-tint font-label text-label-md">Unpaid</span></td>
                <td className="py-3.5 px-gutter-lg text-right"><Link href="/organizations/payments/invoice" className="font-label text-label-lg text-light-primary hover:underline">View &amp; Pay →</Link></td>
              </tr>
              <tr className="hover:bg-light-surface/60">
                <td className="py-3.5 px-gutter-lg font-mono text-mono-sm text-primary-navy">INV-2026-088</td>
                <td className="py-3.5 px-gutter-md">Initial Data Controller Registration Fee</td>
                <td className="py-3.5 px-gutter-md tabular-nums">$500.00</td>
                <td className="py-3.5 px-gutter-md"><span className="px-2.5 py-0.5 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md">Paid</span></td>
                <td className="py-3.5 px-gutter-lg text-right"><Link href="/organizations/payments/receipt" className="font-label text-label-lg text-light-primary hover:underline">View Receipt →</Link></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  </div>

  


</div>;
}
