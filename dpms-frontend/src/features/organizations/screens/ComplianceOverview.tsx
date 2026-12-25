"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function ComplianceOverview() {
  return <div className={"organizations-portal min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col"}>

  
  <header className="sticky top-0 z-40 bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-lg py-2.5">
    <div className="flex items-center justify-between gap-gutter-md">
      <div className="flex items-center gap-gutter-sm min-w-0">
        <button id="sidebar-toggle" type="button" aria-label="Toggle navigation sidebar" className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-primary-navy hover:bg-light-surface-subtle shrink-0">
          <span className="material-symbols-outlined" aria-hidden="true">menu</span>
        </button>
        <div className="w-9 h-9 rounded bg-primary-navy text-white flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">verified_user</span>
        </div>
        <div className="flex flex-col min-w-0">
          <span data-design-text-token="title-sm" className="font-title text-body-sm font-semibold text-primary-navy uppercase leading-tight truncate">Somali Data Protection Authority</span>
          <span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider truncate">DPMS · Organization Portal</span>
        </div>
      </div>

      <div className="flex items-center gap-gutter-sm shrink-0">
        <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant font-label text-label-md text-primary-navy">
          <span className="material-symbols-outlined text-title-sm text-light-primary" aria-hidden="true">corporate_fare</span>
          <span>{mockDatabase.organizations[4].name}</span>
        </span>

        <div className="relative">
          <button id="notif-btn" type="button" aria-label="Notifications" data-org-click="document.getElementById(&#39;notif-menu&#39;).hidden = !document.getElementById(&#39;notif-menu&#39;).hidden;" className="relative w-9 h-9 rounded border border-light-outline-variant flex items-center justify-center text-primary-navy hover:bg-light-surface-subtle">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">notifications</span>
            <span className="w-2 h-2 rounded-full bg-light-error absolute top-1.5 right-1.5" aria-hidden="true"></span>
          </button>
          <div id="notif-menu" hidden className="absolute right-0 mt-2 w-80 bg-light-surface-card border border-light-outline-variant rounded-md shadow-lg p-gutter-md z-50 flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between"><span className="font-title text-title-sm text-primary-navy">Notifications</span><span className="font-label text-label-md text-light-primary">2 New</span></div>
            <div className="p-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-sm"><strong>DPA Request REQ-2026-041</strong> awaiting response.</div>
            <div className="p-2.5 rounded bg-light-surface border border-light-outline-variant font-body text-body-sm"><strong>Compliance Q1</strong> assigned for review.</div>
          </div>
        </div>

        <Link href="/resources" aria-label="Help and Support" className="hidden sm:inline-flex w-9 h-9 rounded border border-light-outline-variant items-center justify-center text-primary-navy hover:bg-light-surface-subtle">
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">help_outline</span>
        </Link>

        <div className="relative">
          <button type="button" data-org-click="document.getElementById(&#39;user-menu&#39;).hidden = !document.getElementById(&#39;user-menu&#39;).hidden;" className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded border border-light-outline-variant hover:bg-light-surface-subtle">
            <span className="w-7 h-7 rounded-full bg-light-primary text-white font-label text-label-md flex items-center justify-center">AH</span>
            <span className="hidden sm:inline font-label text-label-md text-primary-navy">Amina H.</span>
            <span className="material-symbols-outlined text-title-sm text-light-on-surface-muted" aria-hidden="true">expand_more</span>
          </button>
          <div id="user-menu" hidden className="absolute right-0 mt-2 w-48 bg-light-surface-card border border-light-outline-variant rounded-md shadow-lg p-1.5 z-50 flex flex-col">
            <Link href="/organizations/login" className="px-3 py-2 rounded hover:bg-light-surface-subtle font-body text-body-sm text-light-error">Sign Out</Link>
          </div>
        </div>
      </div>
    </div>
  </header>

  
  <div className="flex-1 flex min-h-[1024px]" data-stitch-vh="min-h-[1024px]===min-h-screen">
    
    <aside id="org-sidebar" className="w-64 bg-light-surface-card border-r border-light-outline-variant p-gutter-md flex flex-col justify-between shrink-0 hidden lg:flex">
      <OrganizationSidebar />
      <div className="p-3 rounded bg-light-surface border border-light-outline-variant font-body text-body-sm text-light-on-surface-muted">
        <strong className="text-primary-navy block">Role: Data Controller</strong>
        <span>Reg Ref: REG-SO-2019-4418</span>
      </div>
    </aside>

    
    <main className="flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">Organization Portal / <span className="text-primary-navy">Compliance</span></nav>
          <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-primary-navy">Compliance Overview</h1>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <Link href="/organizations/corrective-actions" className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded border border-light-outline-variant bg-light-surface-card text-primary-navy font-label text-label-lg hover:bg-light-surface-subtle">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">build</span><span>Corrective Actions (2)</span>
          </Link>
          <Link href="/organizations/compliance/questionnaire" className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">edit_document</span><span>Continue Q4 Assessment</span>
          </Link>
        </div>
      </div>

      
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-muted uppercase">Current Cycle</span>
          <span className="font-headline text-headline-md text-primary-navy tabular-nums">2026 · Q4</span>
          <span className="font-body text-body-sm text-light-on-surface-muted">Due 2026-12-30</span>
        </article>
        <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-muted uppercase">Questionnaire Progress</span>
          <span className="font-headline text-headline-md text-light-primary tabular-nums">5 of 7</span>
          <span className="font-body text-body-sm text-light-on-surface-muted">Sections completed (Draft)</span>
        </article>
        <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-muted uppercase">Open Corrective Actions</span>
          <span className="font-headline text-headline-md text-light-warning tabular-nums">2</span>
          <span className="font-body text-body-sm text-light-on-surface-muted">1 due within 10 days</span>
        </article>
        <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-muted uppercase">Prior Cycle Status</span>
          <span className="inline-flex items-center self-start gap-1 px-2.5 py-0.5 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md">Verified · v2.0</span>
          <span className="font-body text-body-sm text-light-on-surface-muted">2026 Q2 Assessment</span>
        </article>
      </section>

      
      <section className="bg-light-surface-card border border-light-outline-variant rounded-md overflow-hidden">
        <div className="p-gutter-lg border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-title text-title-md text-primary-navy">Assigned Compliance Assessments</h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">Periodic compliance questionnaires issued by the Somali Data Protection Authority.</p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-light-surface-subtle text-light-on-surface-muted font-label text-label-md">Sample Cycles</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface border-b border-light-outline-variant font-label text-label-md text-light-on-surface-muted uppercase">
              <tr>
                <th className="py-3 px-gutter-lg">Assessment Title</th>
                <th className="py-3 px-gutter-md">Reference</th>
                <th className="py-3 px-gutter-md">Due Date</th>
                <th className="py-3 px-gutter-md">Status</th>
                <th className="py-3 px-gutter-lg text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
              <tr className="hover:bg-light-surface/60">
                <td className="py-3.5 px-gutter-lg font-medium text-primary-navy">Annual Financial Sector Data Governance Review (Q4 2026)</td>
                <td className="py-3.5 px-gutter-md font-mono text-mono-sm">CMP-Q4-2026</td>
                <td className="py-3.5 px-gutter-md tabular-nums">2026-12-30</td>
                <td className="py-3.5 px-gutter-md"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-warning-tint text-light-on-warning-tint font-label text-label-md">In Progress (Draft)</span></td>
                <td className="py-3.5 px-gutter-lg text-right"><Link href="/organizations/compliance/questionnaire" className="font-label text-label-lg text-light-primary hover:underline">Resume Form →</Link></td>
              </tr>
              <tr className="hover:bg-light-surface/60">
                <td className="py-3.5 px-gutter-lg font-medium text-primary-navy">Mid-Year Security &amp; Retention Assessment (Q2 2026)</td>
                <td className="py-3.5 px-gutter-md font-mono text-mono-sm">CMP-Q2-2026</td>
                <td className="py-3.5 px-gutter-md tabular-nums">2026-06-30</td>
                <td className="py-3.5 px-gutter-md"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md">Submitted · v2.0</span></td>
                <td className="py-3.5 px-gutter-lg text-right"><Link href="/organizations/compliance/review" className="font-label text-label-lg text-light-primary hover:underline">Review &amp; Versions →</Link></td>
              </tr>
              <tr className="hover:bg-light-surface/60">
                <td className="py-3.5 px-gutter-lg font-medium text-primary-navy">Initial Post-Registration Baseline Checklist (Q1 2026)</td>
                <td className="py-3.5 px-gutter-md font-mono text-mono-sm">CMP-Q1-2026</td>
                <td className="py-3.5 px-gutter-md tabular-nums">2026-03-15</td>
                <td className="py-3.5 px-gutter-md"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md">Approved</span></td>
                <td className="py-3.5 px-gutter-lg text-right"><Link href="/organizations/compliance/review" className="font-label text-label-lg text-light-primary hover:underline">View Record →</Link></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  </div>

  


</div>;
}
