"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function PaymentReceipt() {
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
          <nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">Organization Portal / <Link href="/organizations/payments" className="hover:underline">Payments</Link> / <span className="text-primary-navy">Receipt</span></nav>
          <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-primary-navy">Official Payment Receipt</h1>
        </div>
        <span className="px-3 py-1 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md">Paid · Verified</span>
      </div>

      <section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-md max-w-3xl">
        <div className="flex items-center justify-between border-b border-light-outline-variant pb-4">
          <div>
            <span className="font-label text-label-md text-light-on-surface-muted uppercase block">Receipt Number</span>
            <span className="font-mono text-title-md text-primary-navy">RCP-2026-00881</span>
          </div>
          <div className="text-right">
            <span className="font-label text-label-md text-light-on-surface-muted uppercase block">Transaction Reference</span>
            <span className="font-mono text-title-md text-primary-navy">TXN-2026-99412</span>
          </div>
        </div>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md font-body text-body-sm">
          <div><dt className="text-light-on-surface-muted">Organization</dt><dd className="font-semibold text-primary-navy">{mockDatabase.organizations[4].name}</dd></div>
          <div><dt className="text-light-on-surface-muted">Invoice Covered</dt><dd className="font-mono">INV-2026-088 / INV-2026-104</dd></div>
          <div><dt className="text-light-on-surface-muted">Payment Date</dt><dd className="tabular-nums">2026-12-15 14:22 UTC</dd></div>
          <div><dt className="text-light-on-surface-muted">Amount Settled (Sample)</dt><dd className="font-headline text-headline-sm text-light-success tabular-nums">$250.00</dd></div>
        </dl>
        <div className="pt-4 border-t border-light-outline-variant flex items-center justify-between">
          <Link href="/organizations/payments" className="font-label text-label-lg text-light-primary hover:underline">← Back to Payments</Link>
          <Link href="/organizations/certificate" className="px-gutter-lg py-2 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy">Return to Certificate</Link>
        </div>
      </section>
    </main>
  </div>

  


</div>;
}
