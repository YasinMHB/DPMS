"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function DpaRequestDetailsResponseSent() {
  return <div className={"organizations-portal min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col"}>
<header className="sticky top-0 z-40 bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-lg py-2.5">
<div className="flex items-center justify-between gap-gutter-md">
<div className="flex items-center gap-gutter-sm min-w-0">
<button aria-label="Toggle navigation sidebar" className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-primary-navy hover:bg-light-surface-subtle shrink-0" id="sidebar-toggle" type="button"><span aria-hidden="true" className="material-symbols-outlined">menu</span></button>
<div className="w-9 h-9 rounded bg-primary-navy text-white flex items-center justify-center shrink-0"><span aria-hidden="true" className="material-symbols-outlined text-title-lg">verified_user</span></div>
<div className="flex flex-col min-w-0"><span className="font-title text-body-sm font-semibold text-primary-navy uppercase leading-tight truncate">Somali Data Protection Authority</span><span className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider truncate">DPMS · Organization Portal</span></div>
</div>
<div className="flex items-center gap-gutter-sm shrink-0">
<span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant font-label text-label-md text-primary-navy"><span aria-hidden="true" className="material-symbols-outlined text-title-sm text-light-primary">corporate_fare</span><span>{mockDatabase.organizations[4].name}</span></span>
</div>
</div>
</header>
<div className="flex-1 flex min-h-[1024px]" data-stitch-vh="min-h-[1024px]===min-h-screen">
<aside className="w-64 bg-light-surface-card border-r border-light-outline-variant p-gutter-md flex flex-col justify-between shrink-0 hidden lg:flex" id="org-sidebar">
<OrganizationSidebar />
<div className="p-3 rounded bg-light-surface border border-light-outline-variant font-body text-body-sm text-light-on-surface-muted"><strong className="text-primary-navy block">Role: Data Controller</strong><span>Reg Ref: REG-SO-2019-4418</span></div>
</aside>
<main className="flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg min-w-0">
<div className="flex flex-wrap items-center justify-between gap-gutter-md">
<div>
<nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">Organization Portal / <Link className="hover:underline" href="/organizations/requests">DPA Requests</Link> / <span className="text-primary-navy">{mockDatabase.organizationPortal.requestId}</span></nav>
<h1 className="font-headline text-headline-lg text-primary-navy" data-design-text-token="headline-lg">REQ-2026-041 · Cross-Border Transfer Clarification</h1>
</div>
<span className="px-3 py-1 rounded-full bg-light-warning-tint text-light-on-warning-tint font-label text-label-md">Due 2026-12-22</span>
</div>
<div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
<div className="lg:col-span-8 flex flex-col gap-gutter-md">

<section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
<div className="flex items-center justify-between"><span className="font-title text-title-sm text-primary-navy">Official Notice from DPA Supervision Unit</span><span className="font-body text-body-sm text-light-on-surface-muted tabular-nums">2026-12-15</span></div>
<p className="font-body text-body-md text-light-on-surface">Please provide documentation of the contractual safeguards and encryption standards governing cross-border settlement messages routed outside Somalia.</p>
</section>

<form className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md" data-org-submit="event.preventDefault(); document.getElementById(&#39;req-sent&#39;).hidden = false;">
<h2 className="font-title text-title-md text-primary-navy">Submit Official Response</h2>
<textarea className="px-gutter-md py-2.5 rounded border border-light-outline-variant font-body text-body-md focus-visible:ring-2 focus-visible:ring-light-primary" required rows={4}>Attached are our Standard Contractual Clauses (SCCs) and TLS 1.3 / AES-256 settlement gateway specifications.</textarea>
<div className="border border-dashed border-light-outline rounded p-gutter-md flex items-center justify-between gap-gutter-sm bg-light-surface">
<span className="font-body text-body-sm truncate">Cross_Border_Safeguards_SCC_2026.pdf (Attached)</span>
<button className="font-label text-label-md text-light-primary hover:underline shrink-0" type="button">Replace</button>
</div>
<div className="flex justify-end">
<button className="px-gutter-lg py-2.5 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy" type="submit">Send Official Response</button>
</div>
<div className="p-3 rounded bg-light-success-tint text-light-on-success-tint font-body text-body-sm" id="req-sent" role="status">Response logged in Communication History for REQ-2026-041.</div>
</form>
</div>

<aside className="lg:col-span-4 bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
<h2 className="font-title text-title-md text-primary-navy">Communication History</h2>
<div className="p-3 rounded bg-light-surface border border-light-outline-variant font-body text-body-sm">
<div className="flex justify-between font-semibold text-primary-navy"><span>DPA Supervision Unit</span><span className="tabular-nums">2026-12-15</span></div>
<p className="text-light-on-surface-muted mt-1">Issued formal clarification request REQ-2026-041.</p>
</div>
</aside>
</div>
</main>
</div>

</div>;
}
