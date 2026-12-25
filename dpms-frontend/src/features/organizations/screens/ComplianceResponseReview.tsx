"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function ComplianceResponseReview() {
  return <div className={"organizations-portal min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col"}>
<header className="sticky top-0 z-40 bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-lg py-2.5">
<div className="flex items-center justify-between gap-gutter-md">
<div className="flex items-center gap-gutter-sm min-w-0">
<button aria-label="Toggle navigation sidebar" className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-primary-navy hover:bg-light-surface-subtle shrink-0" id="sidebar-toggle" type="button">
<span aria-hidden="true" className="material-symbols-outlined">menu</span>
</button>
<div className="w-9 h-9 rounded bg-primary-navy text-white flex items-center justify-center shrink-0"><span aria-hidden="true" className="material-symbols-outlined text-title-lg">verified_user</span></div>
<div className="flex flex-col min-w-0">
<span className="font-title text-body-sm font-semibold text-primary-navy uppercase leading-tight truncate">Somali Data Protection Authority</span>
<span className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider truncate">DPMS · Organization Portal</span>
</div>
</div>
<div className="flex items-center gap-gutter-sm shrink-0">
<span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant font-label text-label-md text-primary-navy">
<span aria-hidden="true" className="material-symbols-outlined text-title-sm text-light-primary">corporate_fare</span>
<span>{mockDatabase.organizations[4].name}</span>
</span>
<div className="relative">
<button className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded border border-light-outline-variant hover:bg-light-surface-subtle" data-org-click="document.getElementById(&#39;user-menu&#39;).hidden = !document.getElementById(&#39;user-menu&#39;).hidden;" type="button">
<span className="w-7 h-7 rounded-full bg-light-primary text-white font-label text-label-md flex items-center justify-center">AH</span>
<span className="hidden sm:inline font-label text-label-md text-primary-navy">Amina H.</span>
<span aria-hidden="true" className="material-symbols-outlined text-title-sm text-light-on-surface-muted">expand_more</span>
</button>
<div className="absolute right-0 mt-2 w-48 bg-light-surface-card border border-light-outline-variant rounded-md shadow-lg p-1.5 z-50 flex flex-col" hidden id="user-menu">
<Link className="px-3 py-2 rounded hover:bg-light-surface-subtle font-body text-body-sm text-light-error" href="/organizations/login">Sign Out</Link>
</div>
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
<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
<div>
<nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">Organization Portal / <Link className="hover:underline" href="/organizations/compliance">Compliance</Link> / <span className="text-primary-navy">CMP-Q2-2026 Review</span></nav>
<h1 className="font-headline text-headline-lg text-primary-navy" data-design-text-token="headline-lg">Compliance Response Review &amp; Versioning</h1>
</div>
<div className="flex flex-wrap items-center gap-gutter-xs">
<button className="px-3 py-1.5 rounded bg-light-primary text-white font-label text-label-md" id="btn-v2" data-org-click="setVersion(&#39;v2&#39;)" type="button">v2.0 (Current)</button>
<button className="px-3 py-1.5 rounded bg-light-surface-card border border-light-outline-variant text-primary-navy font-label text-label-md" id="btn-v1" data-org-click="setVersion(&#39;v1&#39;)" type="button">v1.0 (Initial)</button>
</div>
</div>
<div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
<section className="lg:col-span-8 bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
<div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
<h2 className="font-title text-title-md text-primary-navy" id="ver-heading">Submitted Answers — Version 2.0 (2026-07-04)</h2>
<span className="px-2.5 py-0.5 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md">DPA Verified</span>
</div>
<dl className="flex flex-col gap-gutter-md font-body text-body-sm">
<div className="p-3 rounded bg-light-surface border border-light-outline-variant">
<dt className="font-semibold text-primary-navy">Q1. Record of Processing Activities (ROPA) Maintained</dt>
<dd className="mt-1">Yes — ROPA_Register_2026_v2.pdf attached</dd>
</div>
<div className="p-3 rounded bg-light-surface border border-light-outline-variant">
<dt className="font-semibold text-primary-navy">Q3. Enforced Technical Safeguards</dt>
<dd className="mt-1" id="ver-q3">AES-256 Encryption at rest, RBAC, Multi-factor authentication (MFA), Automated 60-month retention purge</dd>
</div>
<div className="p-3 rounded bg-light-surface border border-light-outline-variant">
<dt className="font-semibold text-primary-navy">Q5. Customer Data Retention Period</dt>
<dd className="mt-1 tabular-nums" id="ver-q5">60 months (Updated from 84 months in v1.0)</dd>
</div>
</dl>
</section>
<aside className="lg:col-span-4 bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
<h2 className="font-title text-title-md text-primary-navy">Version Audit Trail</h2>
<ol className="flex flex-col gap-gutter-sm font-body text-body-sm">
<li className="p-3 rounded bg-light-primary-tint/50 border border-light-outline-variant">
<div className="flex justify-between font-semibold text-primary-navy"><span>v2.0 · Current</span><span className="tabular-nums">2026-07-04</span></div>
<p className="text-light-on-surface-muted mt-1">Updated retention policy &amp; automated purge evidence per DPA review note.</p>
</li>
<li className="p-3 rounded bg-light-surface border border-light-outline-variant">
<div className="flex justify-between font-semibold text-primary-navy"><span>v1.0 · Initial</span><span className="tabular-nums">2026-06-28</span></div>
<p className="text-light-on-surface-muted mt-1">Initial submission by Amina Hassan Farah.</p>
</li>
</ol>
</aside>
</div>
</main>
</div>

</div>;
}
