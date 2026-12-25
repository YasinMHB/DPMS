"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function CorrectiveActionsUploadEvidence() {
  return <div className={"organizations-portal min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col"}>
<header className="sticky top-0 z-40 bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-lg py-2.5">
<div className="flex items-center justify-between gap-gutter-md">
<div className="flex items-center gap-gutter-sm min-w-0">
<button aria-label="Toggle navigation sidebar" className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-primary-navy hover:bg-light-surface-subtle shrink-0" id="sidebar-toggle" type="button"><span aria-hidden="true" className="material-symbols-outlined">menu</span></button>
<div className="w-9 h-9 rounded bg-primary-navy text-white flex items-center justify-center shrink-0"><span aria-hidden="true" className="material-symbols-outlined text-title-lg">verified_user</span></div>
<div className="flex flex-col min-w-0">
<span className="font-title text-body-sm font-semibold text-primary-navy uppercase leading-tight truncate">Somali Data Protection Authority</span>
<span className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider truncate">DPMS · Organization Portal</span>
</div>
</div>
<div className="flex items-center gap-gutter-sm shrink-0">
<span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant font-label text-label-md text-primary-navy"><span aria-hidden="true" className="material-symbols-outlined text-title-sm text-light-primary">corporate_fare</span><span>{mockDatabase.organizations[4].name}</span></span>
<div className="relative">
<button className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded border border-light-outline-variant hover:bg-light-surface-subtle" data-org-click="document.getElementById(&#39;user-menu&#39;).hidden = !document.getElementById(&#39;user-menu&#39;).hidden;" type="button"><span className="w-7 h-7 rounded-full bg-light-primary text-white font-label text-label-md flex items-center justify-center">AH</span><span className="hidden sm:inline font-label text-label-md text-primary-navy">Amina H.</span><span aria-hidden="true" className="material-symbols-outlined text-title-sm text-light-on-surface-muted">expand_more</span></button>
<div className="absolute right-0 mt-2 w-48 bg-light-surface-card border border-light-outline-variant rounded-md shadow-lg p-1.5 z-50 flex flex-col" hidden id="user-menu"><Link className="px-3 py-2 rounded hover:bg-light-surface-subtle font-body text-body-sm text-light-error" href="/organizations/login">Sign Out</Link></div>
</div>
</div>
</div>
</header>
<div className="flex-1 flex min-h-[1024px]" data-stitch-vh="min-h-[1024px]===min-h-screen">
<aside className="w-64 bg-light-surface-card border-r border-light-outline-variant p-gutter-md flex flex-col justify-between shrink-0 hidden lg:flex" id="org-sidebar">
<OrganizationSidebar />
<div className="p-3 rounded bg-light-surface border border-light-outline-variant font-body text-body-sm text-light-on-surface-muted"><strong className="text-primary-navy block">Role: Data Controller</strong><span>Reg Ref: REG-SO-2019-4418</span></div>
</aside>
<main className="flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg min-w-0">
<div>
<nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">Organization Portal / <Link className="hover:underline" href="/organizations/compliance">Compliance</Link> / <span className="text-primary-navy">Corrective Actions</span></nav>
<h1 className="font-headline text-headline-lg text-primary-navy" data-design-text-token="headline-lg">Corrective Actions</h1>
</div>
<section className="flex flex-col gap-gutter-md max-w-5xl">
<article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
<div className="flex flex-wrap items-center justify-between gap-2">
<div className="flex items-center gap-2">
<span className="font-mono text-mono-sm text-primary-navy">CA-2026-014</span>
<span className="px-2.5 py-0.5 rounded-full bg-light-error-tint text-light-on-error-tint font-label text-label-md">High Priority</span>
</div>
<span className="px-2.5 py-0.5 rounded-full bg-light-warning-tint text-light-on-warning-tint font-label text-label-md">Action Required · Due 2026-12-24</span>
</div>
<h2 className="font-title text-title-md text-primary-navy">Publish Updated Customer Consent &amp; Retention Schedule</h2>
<p className="font-body text-body-sm text-light-on-surface">Upload proof of published 60-month retention schedule on customer onboarding portals and branch disclosures.</p>
<div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-2 border-t border-light-outline-variant">
<span className="font-body text-body-sm text-light-on-surface-muted">Assigned by DPA Compliance Unit · 2026-12-01</span>
<button className="px-gutter-md py-2 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy" data-org-click="document.getElementById(&#39;ca-upload&#39;).hidden = false;" type="button">Submit Remediation Evidence</button>
</div>
<div className="p-3 rounded bg-light-success-tint text-light-on-success-tint font-body text-body-sm" id="ca-upload" role="status">Evidence queued for DPA verification (Status updated to: Evidence Submitted).</div>
</article>
<article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
<div className="flex flex-wrap items-center justify-between gap-2">
<div className="flex items-center gap-2">
<span className="font-mono text-mono-sm text-primary-navy">CA-2026-011</span>
<span className="px-2.5 py-0.5 rounded-full bg-light-surface-subtle text-light-on-surface-muted font-label text-label-md">Standard</span>
</div>
<span className="px-2.5 py-0.5 rounded-full bg-light-primary-tint text-light-on-primary-tint font-label text-label-md">Under DPA Verification</span>
</div>
<h2 className="font-title text-title-md text-primary-navy">Document Third-Party Payment Processor Agreements</h2>
<p className="font-body text-body-sm text-light-on-surface">Submitted signed Data Processing Addenda (DPA) for external clearing partners on 2026-11-28.</p>
</article>
</section>
</main>
</div>

</div>;
}
