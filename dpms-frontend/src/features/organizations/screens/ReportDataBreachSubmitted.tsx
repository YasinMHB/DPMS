"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function ReportDataBreachSubmitted() {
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
<div>
<nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">Organization Portal / <Link className="hover:underline" href="/organizations/breaches">Breach Reporting</Link> / <span className="text-primary-navy">New Report</span></nav>
<h1 className="font-headline text-headline-lg text-primary-navy" data-design-text-token="headline-lg">Report a Personal Data Breach</h1>
</div>
<form className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md max-w-4xl" data-org-submit="event.preventDefault(); document.getElementById(&#39;br-ok&#39;).hidden = false;">
<div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
<label className="flex flex-col gap-1"><span className="font-label text-label-lg text-primary-navy">Incident Discovery Date &amp; Time *</span><input className="px-gutter-md py-2 rounded border border-light-outline-variant font-body text-body-md focus-visible:ring-2 focus-visible:ring-light-primary" required type="datetime-local" defaultValue="2026-12-15T09:30" /></label>
<label className="flex flex-col gap-1"><span className="font-label text-label-lg text-primary-navy">Estimated Affected Individuals *</span><input className="px-gutter-md py-2 rounded border border-light-outline-variant font-mono text-mono-sm tabular-nums focus-visible:ring-2 focus-visible:ring-light-primary" min="1" required type="number" defaultValue="45" /></label>
<label className="sm:col-span-2 flex flex-col gap-1"><span className="font-label text-label-lg text-primary-navy">Incident Summary &amp; Root Cause *</span><textarea className="px-gutter-md py-2 rounded border border-light-outline-variant font-body text-body-md focus-visible:ring-2 focus-visible:ring-light-primary" required rows={3}>Unauthorized access attempt on branch reporting workstation; session terminated and credentials rotated within 20 minutes.</textarea></label>
<label className="sm:col-span-2 flex flex-col gap-1"><span className="font-label text-label-lg text-primary-navy">Immediate Containment &amp; Mitigation Actions *</span><textarea className="px-gutter-md py-2 rounded border border-light-outline-variant font-body text-body-md focus-visible:ring-2 focus-visible:ring-light-primary" required rows={3}>Account locked, endpoint isolated from core banking network, forensic log preserved.</textarea></label>
</div>
<div className="flex justify-end gap-gutter-sm pt-2">
<Link className="px-gutter-lg py-2.5 rounded border border-light-outline-variant font-label text-label-lg text-primary-navy" href="/organizations/breaches">Cancel</Link>
<button className="px-gutter-lg py-2.5 rounded bg-light-error text-white font-label text-label-lg hover:bg-primary-navy" type="submit">Submit Breach Notification</button>
</div>
<div className="p-3 rounded bg-light-success-tint text-light-on-success-tint font-body text-body-sm" id="br-ok" role="status">Breach notification submitted to DPA Incident Response Desk (Ref: BR-2026-005).</div>
</form>
</main>
</div>

</div>;
}
