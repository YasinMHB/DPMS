"use client";
import { ConnectedWorkflows } from "@/features/integration/ConnectedWorkflows";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function ComplaintsOverview() {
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
        <div className="relative">
          <button type="button" data-org-click="document.getElementById(&#39;user-menu&#39;).hidden = !document.getElementById(&#39;user-menu&#39;).hidden;" className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded border border-light-outline-variant hover:bg-light-surface-subtle"><span className="w-7 h-7 rounded-full bg-light-primary text-white font-label text-label-md flex items-center justify-center">AH</span><span className="hidden sm:inline font-label text-label-md text-primary-navy">Amina H.</span><span className="material-symbols-outlined text-title-sm text-light-on-surface-muted" aria-hidden="true">expand_more</span></button>
          <div id="user-menu" hidden className="absolute right-0 mt-2 w-48 bg-light-surface-card border border-light-outline-variant rounded-md shadow-lg p-1.5 z-50 flex flex-col"><Link href="/organizations/login" className="px-3 py-2 rounded hover:bg-light-surface-subtle font-body text-body-sm text-light-error">Sign Out</Link></div>
        </div>
      </div>
    </div>
  </header>

  <div className="flex-1 flex min-h-[1024px]" data-stitch-vh="min-h-[1024px]===min-h-screen">
    <aside id="org-sidebar" className="w-64 bg-light-surface-card border-r border-light-outline-variant p-gutter-md flex flex-col justify-between shrink-0 hidden lg:flex">
      <OrganizationSidebar />
      <div className="p-3 rounded bg-light-surface border border-light-outline-variant font-body text-body-sm text-light-on-surface-muted"><strong className="text-primary-navy block">Role: Data Controller</strong><span>Reg Ref: REG-SO-2019-4418</span></div>
    </aside>

    <main className="flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg min-w-0">
<ConnectedWorkflows view="organization-complaints" />
      <div>
        <nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">Organization Portal / <span className="text-primary-navy">Complaints</span></nav>
        <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-primary-navy">Complaints Overview</h1>
      </div>

      <div className="p-gutter-md rounded-md bg-light-primary-tint border border-light-outline-variant flex items-start gap-gutter-sm font-body text-body-sm text-light-on-primary-tint">
        <span className="material-symbols-outlined text-light-primary shrink-0" aria-hidden="true">privacy_tip</span>
        <span><strong>Permitted Summary View:</strong> To protect complainant confidentiality, only DPA-permitted case summaries, response deadlines, and official status updates are displayed here.</span>
      </div>

      <section className="bg-light-surface-card border border-light-outline-variant rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface border-b border-light-outline-variant font-label text-label-md text-light-on-surface-muted uppercase">
              <tr>
                <th className="py-3 px-gutter-lg">Case Reference</th>
                <th className="py-3 px-gutter-md">Permitted Category</th>
                <th className="py-3 px-gutter-md">Notified Date</th>
                <th className="py-3 px-gutter-md">Status</th>
                <th className="py-3 px-gutter-lg text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
              <tr className="hover:bg-light-surface/60">
                <td className="py-3.5 px-gutter-lg font-mono text-mono-sm text-primary-navy">{mockDatabase.organizationPortal.complaintId}</td>
                <td className="py-3.5 px-gutter-md">Data Subject Access Delay</td>
                <td className="py-3.5 px-gutter-md tabular-nums">2026-12-10</td>
                <td className="py-3.5 px-gutter-md"><span className="px-2.5 py-0.5 rounded-full bg-light-warning-tint text-light-on-warning-tint font-label text-label-md">Response Requested</span></td>
                <td className="py-3.5 px-gutter-lg text-right"><Link href="/organizations/complaints/details" className="font-label text-label-lg text-light-primary hover:underline">View Summary →</Link></td>
              </tr>
              <tr className="hover:bg-light-surface/60">
                <td className="py-3.5 px-gutter-lg font-mono text-mono-sm text-primary-navy">CMP-2026-074</td>
                <td className="py-3.5 px-gutter-md">Marketing Consent Opt-Out</td>
                <td className="py-3.5 px-gutter-md tabular-nums">2026-08-19</td>
                <td className="py-3.5 px-gutter-md"><span className="px-2.5 py-0.5 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md">Resolved · Closed</span></td>
                <td className="py-3.5 px-gutter-lg text-right"><Link href="/organizations/complaints/details" className="font-label text-label-lg text-light-primary hover:underline">View Record →</Link></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  </div>

  


</div>;
}
