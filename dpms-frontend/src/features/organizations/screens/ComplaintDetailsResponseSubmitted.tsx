"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function ComplaintDetailsResponseSubmitted() {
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
<nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">Organization Portal / <Link className="hover:underline" href="/organizations/complaints">Complaints</Link> / <span className="text-primary-navy">{mockDatabase.organizationPortal.complaintId}</span></nav>
<h1 className="font-headline text-headline-lg text-primary-navy" data-design-text-token="headline-lg">Complaint Summary · CMP-2026-112</h1>
</div>
<span className="px-3 py-1 rounded-full bg-light-warning-tint text-light-on-warning-tint font-label text-label-md">Response Due: 2026-12-23</span>
</div>
<section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm max-w-4xl">
<h2 className="font-title text-title-md text-primary-navy">Permitted Case Details</h2>
<dl className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md font-body text-body-sm">
<div><dt className="text-light-on-surface-muted">Category</dt><dd className="font-semibold text-primary-navy">Data Subject Access Delay</dd></div>
<div><dt className="text-light-on-surface-muted">Notified Date</dt><dd className="tabular-nums">2026-12-10</dd></div>
<div><dt className="text-light-on-surface-muted">Complainant Identity</dt><dd className="text-light-on-surface-muted italic">Restricted by DPA Policy</dd></div>
</dl>
<p className="font-body text-body-sm text-light-on-surface pt-2 border-t border-light-outline-variant">
<strong>DPA Summary:</strong> A data subject reported that an access request submitted on 2026-11-02 has not received a final fulfillment confirmation. Please provide your access request fulfillment log or status explanation.
        </p>
</section>
<form className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md max-w-4xl" data-org-submit="event.preventDefault(); document.getElementById(&#39;cmp-resp-ok&#39;).hidden = false;">
<h2 className="font-title text-title-md text-primary-navy">Submit Organization Explanation</h2>
<textarea className="px-gutter-md py-2.5 rounded border border-light-outline-variant font-body text-body-md focus-visible:ring-2 focus-visible:ring-light-primary" required rows={4}>Our privacy desk fulfilled the request on 2026-12-08 via encrypted portal delivery (Ticket #DSR-884). Attached is the redacted delivery confirmation log.</textarea>
<div className="flex flex-wrap items-center justify-between gap-gutter-sm">
<span className="font-body text-body-sm text-light-on-surface-muted">Attachment: <span className="font-mono">DSR_884_Delivery_Log.pdf</span></span>
<button className="px-gutter-lg py-2.5 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy" type="submit">Submit Response to DPA</button>
</div>
<div className="p-3 rounded bg-light-success-tint text-light-on-success-tint font-body text-body-sm" id="cmp-resp-ok" role="status">Explanation recorded and forwarded to the assigned DPA case officer.</div>
</form>
</main>
</div>

</div>;
}
