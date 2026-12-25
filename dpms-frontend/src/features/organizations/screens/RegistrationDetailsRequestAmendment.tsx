"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function RegistrationDetailsRequestAmendment() {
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
<span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant font-label text-label-md text-primary-navy">{mockDatabase.organizations[4].name}</span>
<span className="w-7 h-7 rounded-full bg-light-primary text-white font-label text-label-md flex items-center justify-center">AH</span>
</div>
</div>
</header>
<div className="flex-1 flex min-h-[1024px]" data-stitch-vh="min-h-[1024px]===min-h-screen">

<aside className="w-64 bg-light-surface-card border-r border-light-outline-variant p-gutter-md flex flex-col justify-between shrink-0 hidden lg:flex" id="org-sidebar">
<OrganizationSidebar />
</aside>

<main className="flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg min-w-0">
<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
<div>
<nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">Organization Portal / <span className="text-primary-navy">Registration Details</span></nav>
<h1 className="font-headline text-headline-lg text-primary-navy" data-design-text-token="headline-lg">Submitted Registration Record (Read-Only)</h1>
</div>
<button className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy shrink-0" data-org-click="document.getElementById(&#39;amend-panel&#39;).hidden = !document.getElementById(&#39;amend-panel&#39;).hidden;" type="button">
<span aria-hidden="true" className="material-symbols-outlined text-title-md">edit_note</span><span>Request Amendment</span>
</button>
</div>

<section className="bg-light-primary-tint/50 border border-primary-90 rounded-md p-gutter-lg flex flex-col gap-gutter-md" id="amend-panel">
<h2 className="font-title text-title-md text-primary-navy">Controlled Amendment Request</h2>
<p className="font-body text-body-sm text-light-on-surface-muted">Legal name, registration number, and official identifiers cannot be edited directly. Submit an amendment request for DPA review.</p>
<div className="flex flex-col sm:flex-row gap-gutter-sm">
<input className="flex-1 px-3 py-2 rounded border border-light-outline-variant bg-white font-body text-body-sm" placeholder="Describe the requested legal/registration change" type="text" />
<button className="px-gutter-md py-2 rounded bg-light-primary text-white font-label text-label-md" data-org-click="document.getElementById(&#39;amend-sent&#39;).hidden = false;" type="button">Submit Request</button>
</div>

</section>

<div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
<article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-2">
<h2 className="font-title text-title-md text-primary-navy">1. Organization Information</h2>
<p className="font-body text-body-sm text-light-on-surface-muted">Legal Name: Sample Financial Services Ltd. · Reg #: REG-SO-2019-4418 · Type: Bank/Financial Institution · License: LIC-2024-88210</p>
</article>
<article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-2">
<h2 className="font-title text-title-md text-primary-navy">2. Organization Address</h2>
<p className="font-body text-body-sm text-light-on-surface-muted">Maka Al-Mukarama Road, Block 4, Hodan, Mogadishu, Banadir, Somalia</p>
</article>
<article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-2">
<h2 className="font-title text-title-md text-primary-navy">3. Contact Information</h2>
<p className="font-body text-body-sm text-light-on-surface-muted">compliance@samplefinance.so · +252 61 500 0100 · Main Contact: Amina Hassan Farah</p>
</article>
<article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-2">
<h2 className="font-title text-title-md text-primary-navy">4. Data Protection Registration</h2>
<p className="font-body text-body-sm text-light-on-surface-muted">Role: Data Controller · Handles personal information: Yes</p>
</article>
<article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-2">
<h2 className="font-title text-title-md text-primary-navy">5. Supporting Documents</h2>
<p className="font-body text-body-sm text-light-on-surface-muted">reg_certificate_2026.pdf · operating_license_2024.pdf</p>
</article>
<article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-2">
<h2 className="font-title text-title-md text-primary-navy">6. Declaration</h2>
<p className="font-body text-body-sm text-light-on-surface-muted">Signed by Amina Hassan Farah (Head of Data Compliance) · 2026-01-10</p>
</article>
</div>
</main>
</div>

</div>;
}
