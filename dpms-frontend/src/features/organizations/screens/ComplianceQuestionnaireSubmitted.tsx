"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function ComplianceQuestionnaireSubmitted() {
  return <div className={"organizations-portal min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col"}>

<header className="sticky top-0 z-40 bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-lg py-2.5">
<div className="flex items-center justify-between gap-gutter-md">
<div className="flex items-center gap-gutter-sm min-w-0">
<button aria-label="Toggle navigation sidebar" className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-primary-navy hover:bg-light-surface-subtle shrink-0" id="sidebar-toggle" type="button">
<span aria-hidden="true" className="material-symbols-outlined">menu</span>
</button>
<div className="w-9 h-9 rounded bg-primary-navy text-white flex items-center justify-center shrink-0">
<span aria-hidden="true" className="material-symbols-outlined text-title-lg">verified_user</span>
</div>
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
<Link aria-label="Help and Support" className="hidden sm:inline-flex w-9 h-9 rounded border border-light-outline-variant items-center justify-center text-primary-navy hover:bg-light-surface-subtle" href="/resources">
<span aria-hidden="true" className="material-symbols-outlined text-title-lg">help_outline</span>
</Link>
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
<div className="p-3 rounded bg-light-surface border border-light-outline-variant font-body text-body-sm text-light-on-surface-muted">
<strong className="text-primary-navy block">Role: Data Controller</strong>
<span>Reg Ref: REG-SO-2019-4418</span>
</div>
</aside>

<main className="flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg min-w-0">
<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
<div>
<nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">Organization Portal / <Link className="hover:underline" href="/organizations/compliance">Compliance</Link> / <span className="text-primary-navy">CMP-Q4-2026</span></nav>
<h1 className="font-headline text-headline-lg text-primary-navy" data-design-text-token="headline-lg">Q4 2026 Compliance Questionnaire</h1>
</div>
<span className="px-3 py-1 rounded-full bg-light-warning-tint text-light-on-warning-tint font-label text-label-md self-start">Draft Saved · Due 2026-12-30</span>
</div>
<form className="flex flex-col gap-gutter-md max-w-4xl" data-org-submit="event.preventDefault(); document.getElementById(&#39;cmp-submitted&#39;).hidden = false;">

<section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
<span className="font-label text-label-md text-light-primary uppercase">Q1 · Yes / No</span>
<h2 className="font-title text-title-md text-primary-navy">Does your organization maintain an up-to-date Record of Processing Activities (ROPA)?</h2>
<div className="flex flex-wrap gap-gutter-md pt-1">
<label className="inline-flex items-center gap-2 font-body text-body-md"><input defaultChecked className="text-light-primary focus:ring-light-primary" name="q1" type="radio" defaultValue="yes" /><span>Yes</span></label>
<label className="inline-flex items-center gap-2 font-body text-body-md"><input className="text-light-primary focus:ring-light-primary" name="q1" type="radio" defaultValue="no" /><span>No</span></label>
</div>
</section>

<section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
<span className="font-label text-label-md text-light-primary uppercase">Q2 · Single Choice</span>
<h2 className="font-title text-title-md text-primary-navy">How often are staff data protection &amp; privacy training sessions conducted?</h2>
<div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-1 font-body text-body-md">
<label className="flex items-center gap-2 p-2.5 rounded border border-light-outline-variant"><input defaultChecked className="text-light-primary" name="q2" type="radio" /><span>Annually (Mandatory)</span></label>
<label className="flex items-center gap-2 p-2.5 rounded border border-light-outline-variant"><input className="text-light-primary" name="q2" type="radio" /><span>Bi-annually</span></label>
<label className="flex items-center gap-2 p-2.5 rounded border border-light-outline-variant"><input className="text-light-primary" name="q2" type="radio" /><span>Onboarding only</span></label>
<label className="flex items-center gap-2 p-2.5 rounded border border-light-outline-variant"><input className="text-light-primary" name="q2" type="radio" /><span>Not yet formalised</span></label>
</div>
</section>

<section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
<span className="font-label text-label-md text-light-primary uppercase">Q3 · Multiple Choice</span>
<h2 className="font-title text-title-md text-primary-navy">Select all technical safeguards currently enforced on personal data repositories:</h2>
<div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-1 font-body text-body-md">
<label className="flex items-center gap-2 p-2.5 rounded border border-light-outline-variant"><input defaultChecked className="rounded text-light-primary" type="checkbox" /><span>Encryption at rest (AES-256)</span></label>
<label className="flex items-center gap-2 p-2.5 rounded border border-light-outline-variant"><input defaultChecked className="rounded text-light-primary" type="checkbox" /><span>Role-based access control (RBAC)</span></label>
<label className="flex items-center gap-2 p-2.5 rounded border border-light-outline-variant"><input defaultChecked className="rounded text-light-primary" type="checkbox" /><span>Multi-factor authentication (MFA)</span></label>
<label className="flex items-center gap-2 p-2.5 rounded border border-light-outline-variant"><input className="rounded text-light-primary" type="checkbox" /><span>Automated retention &amp; purge</span></label>
</div>
</section>

<section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
<label className="flex flex-col gap-1">
<span className="font-label text-label-md text-light-primary uppercase">Q4 · Short Text</span>
<span className="font-title text-title-sm text-primary-navy">Designated Data Protection Officer Name</span>
<input className="px-gutter-md py-2 rounded border border-light-outline-variant font-body text-body-md focus-visible:ring-2 focus-visible:ring-light-primary" type="text" defaultValue="Amina Hassan Farah" />
</label>
<label className="flex flex-col gap-1">
<span className="font-label text-label-md text-light-primary uppercase">Q5 · Numeric</span>
<span className="font-title text-title-sm text-primary-navy">Standard Customer Data Retention (Months)</span>
<input className="px-gutter-md py-2 rounded border border-light-outline-variant font-mono text-mono-sm tabular-nums focus-visible:ring-2 focus-visible:ring-light-primary" min="1" type="number" defaultValue="60" />
</label>
</section>

<section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-1">
<span className="font-label text-label-md text-light-primary uppercase">Q6 · Long Text</span>
<label className="font-title text-title-md text-primary-navy" htmlFor="q6-text">Describe your procedure for handling Data Subject Access &amp; Erasure Requests:</label>
<textarea className="mt-1 px-gutter-md py-2.5 rounded border border-light-outline-variant font-body text-body-md focus-visible:ring-2 focus-visible:ring-light-primary" id="q6-text" rows={3}>Requests are logged in the privacy desk within 24 hours, identity is verified via registered customer ID, and records are compiled or erased within the statutory response window.</textarea>
</section>

<section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
<span className="font-label text-label-md text-light-primary uppercase">Q7 · File Upload</span>
<h2 className="font-title text-title-md text-primary-navy">Attach Updated Privacy Notice or Data Governance Policy (PDF)</h2>
<div className="border border-dashed border-light-outline rounded p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm bg-light-surface">
<div className="flex items-center gap-gutter-sm min-w-0">
<span aria-hidden="true" className="material-symbols-outlined text-light-primary shrink-0">description</span>
<span className="font-body text-body-sm truncate">Privacy_Governance_Policy_2026_v3.pdf (1.4 MB)</span>
</div>
<button className="font-label text-label-md text-light-primary hover:underline" type="button">Replace File</button>
</div>
</section>
<div className="flex flex-wrap items-center justify-between gap-gutter-md pt-2">
<button className="px-gutter-lg py-2.5 rounded border border-light-outline-variant bg-light-surface-card font-label text-label-lg text-primary-navy hover:bg-light-surface-subtle" data-org-click="document.getElementById(&#39;cmp-draft&#39;).hidden = false;" type="button">Save Draft</button>
<button className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy" type="submit">
<span>Submit Compliance Response</span>
<span aria-hidden="true" className="material-symbols-outlined text-title-md">send</span>
</button>
</div>

<div className="p-gutter-md rounded bg-light-success-tint text-light-on-success-tint font-body text-body-sm" id="cmp-submitted" role="status">
          Compliance response submitted (Version 1.0). You can inspect version history in <Link className="underline font-semibold" href="/organizations/compliance/review">Response Review</Link>.
        </div>
</form>
</main>
</div>

</div>;
}
