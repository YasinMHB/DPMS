"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function InvoiceDetails() {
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
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">Organization Portal / <Link href="/organizations/payments" className="hover:underline">Payments</Link> / <span className="text-primary-navy">{mockDatabase.organizationPortal.invoiceId}</span></nav>
          <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-primary-navy">Invoice INV-2026-104</h1>
        </div>
        <span className="px-3 py-1 rounded-full bg-light-warning-tint text-light-on-warning-tint font-label text-label-md">Unpaid · Due 2027-01-14</span>
      </div>

      <section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg max-w-4xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md border-b border-light-outline-variant pb-4 font-body text-body-sm">
          <div>
            <span className="font-label text-label-md text-light-on-surface-muted uppercase block">Billed To</span>
            <strong className="text-primary-navy block">{mockDatabase.organizations[4].name}</strong>
            <span>Reg Ref: REG-SO-2019-4418 · Mogadishu, Somalia</span>
          </div>
          <div className="sm:text-right">
            <span className="font-label text-label-md text-light-on-surface-muted uppercase block">Issuing Authority</span>
            <strong className="text-primary-navy block">Somali Data Protection Authority</strong>
            <span>Invoice Date: <span className="tabular-nums">2026-12-15</span></span>
          </div>
        </div>

        <table className="w-full text-left border-collapse font-body text-body-sm">
          <thead className="border-b border-light-outline-variant font-label text-label-md text-light-on-surface-muted uppercase">
            <tr><th className="py-2">Fee Line Item</th><th className="py-2 text-right">Sample Amount</th></tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            <tr><td className="py-3">Annual Data Controller Certificate Renewal (2027 Cycle)</td><td className="py-3 text-right tabular-nums">$250.00</td></tr>
            <tr><td className="py-3 font-semibold text-primary-navy">Total Due (Illustrative Sample — Official schedule pending)</td><td className="py-3 text-right font-headline text-headline-sm text-primary-navy tabular-nums">$250.00</td></tr>
          </tbody>
        </table>

        <div className="flex justify-end gap-gutter-sm pt-2">
          <Link href="/organizations/payments" className="px-gutter-lg py-2.5 rounded border border-light-outline-variant font-label text-label-lg text-primary-navy">Back to Payments</Link>
          <Link href="/organizations/payments/checkout" className="px-gutter-lg py-2.5 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy">Proceed to Payment →</Link>
        </div>
      </section>
    </main>
  </div>

  


</div>;
}
