"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function DpaRequestsInbox() {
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
          <nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">Organization Portal / <span className="text-primary-navy">DPA Requests</span></nav>
          <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-primary-navy">DPA Requests Inbox</h1>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-xs">
          <button type="button" data-org-click="filterReq(&#39;all&#39;)" className="px-3 py-1.5 rounded bg-light-primary text-white font-label text-label-md">All (3)</button>
          <button type="button" data-org-click="filterReq(&#39;pending&#39;)" className="px-3 py-1.5 rounded bg-light-surface-card border border-light-outline-variant text-primary-navy font-label text-label-md">Pending (1)</button>
          <button type="button" data-org-click="filterReq(&#39;responded&#39;)" className="px-3 py-1.5 rounded bg-light-surface-card border border-light-outline-variant text-primary-navy font-label text-label-md">Responded (2)</button>
        </div>
      </div>

      <section className="bg-light-surface-card border border-light-outline-variant rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface border-b border-light-outline-variant font-label text-label-md text-light-on-surface-muted uppercase">
              <tr>
                <th className="py-3 px-gutter-lg">Request ID</th>
                <th className="py-3 px-gutter-md">Subject</th>
                <th className="py-3 px-gutter-md">Due Date</th>
                <th className="py-3 px-gutter-md">Status</th>
                <th className="py-3 px-gutter-lg text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
              <tr data-status="pending" className="hover:bg-light-surface/60">
                <td className="py-3.5 px-gutter-lg font-mono text-mono-sm text-primary-navy">{mockDatabase.organizationPortal.requestId}</td>
                <td className="py-3.5 px-gutter-md font-medium text-primary-navy">Clarification on Cross-Border Card Settlement Transfers</td>
                <td className="py-3.5 px-gutter-md tabular-nums">2026-12-22</td>
                <td className="py-3.5 px-gutter-md"><span className="px-2.5 py-0.5 rounded-full bg-light-warning-tint text-light-on-warning-tint font-label text-label-md">Pending Response</span></td>
                <td className="py-3.5 px-gutter-lg text-right"><Link href="/organizations/requests/details" className="font-label text-label-lg text-light-primary hover:underline">Open &amp; Respond →</Link></td>
              </tr>
              <tr data-status="responded" className="hover:bg-light-surface/60">
                <td className="py-3.5 px-gutter-lg font-mono text-mono-sm text-primary-navy">REQ-2026-029</td>
                <td className="py-3.5 px-gutter-md">Annual DPO Contact Verification Notice</td>
                <td className="py-3.5 px-gutter-md tabular-nums">2026-09-30</td>
                <td className="py-3.5 px-gutter-md"><span className="px-2.5 py-0.5 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md">Closed · Verified</span></td>
                <td className="py-3.5 px-gutter-lg text-right"><Link href="/organizations/requests/details" className="font-label text-label-lg text-light-primary hover:underline">View Thread →</Link></td>
              </tr>
              <tr data-status="responded" className="hover:bg-light-surface/60">
                <td className="py-3.5 px-gutter-lg font-mono text-mono-sm text-primary-navy">REQ-2026-012</td>
                <td className="py-3.5 px-gutter-md">Supporting License Legibility Request</td>
                <td className="py-3.5 px-gutter-md tabular-nums">2026-01-12</td>
                <td className="py-3.5 px-gutter-md"><span className="px-2.5 py-0.5 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md">Closed · Accepted</span></td>
                <td className="py-3.5 px-gutter-lg text-right"><Link href="/organizations/requests/details" className="font-label text-label-lg text-light-primary hover:underline">View Thread →</Link></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  </div>

  


</div>;
}
