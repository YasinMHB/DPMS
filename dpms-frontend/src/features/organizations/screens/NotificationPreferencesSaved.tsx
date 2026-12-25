"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function NotificationPreferencesSaved() {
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
<nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">Organization Portal / Settings / <span className="text-primary-navy">Notifications</span></nav>
<h1 className="font-headline text-headline-lg text-primary-navy" data-design-text-token="headline-lg">Notification Preferences</h1>
</div>
<nav aria-label="Settings sections" className="flex flex-wrap gap-2 border-b border-light-outline-variant pb-3">
<Link className="px-3 py-1.5 rounded bg-light-surface-card border border-light-outline-variant text-primary-navy font-label text-label-md" href="/organizations/settings/profile">Organization Profile</Link>
<Link className="px-3 py-1.5 rounded bg-light-surface-card border border-light-outline-variant text-primary-navy font-label text-label-md" href="/organizations/settings/users">Users &amp; Access</Link>
<Link aria-current="page" className="px-3 py-1.5 rounded bg-light-primary text-white font-label text-label-md" href="/organizations/settings/notifications">Notifications</Link>
<Link className="px-3 py-1.5 rounded bg-light-surface-card border border-light-outline-variant text-primary-navy font-label text-label-md" href="/organizations/settings/security">Account Security</Link>
</nav>
<form className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md max-w-3xl" data-org-submit="event.preventDefault(); document.getElementById(&#39;notif-saved&#39;).hidden = false;">
<label className="flex items-center justify-between gap-gutter-md pb-3 border-b border-light-outline-variant">
<div><strong className="font-title text-title-sm text-primary-navy block">DPA Requests &amp; Official Notices</strong><span className="font-body text-body-sm text-light-on-surface-muted">Immediate email &amp; SMS alerts for statutory requests.</span></div>
<input defaultChecked className="rounded text-light-primary" type="checkbox" />
</label>
<label className="flex items-center justify-between gap-gutter-md pb-3 border-b border-light-outline-variant">
<div><strong className="font-title text-title-sm text-primary-navy block">Compliance Cycle Reminders</strong><span className="font-body text-body-sm text-light-on-surface-muted">Reminders 14 days and 3 days before questionnaire due dates.</span></div>
<input defaultChecked className="rounded text-light-primary" type="checkbox" />
</label>
<label className="flex items-center justify-between gap-gutter-md pb-3 border-b border-light-outline-variant">
<div><strong className="font-title text-title-sm text-primary-navy block">Certificate Expiry &amp; Invoices</strong><span className="font-body text-body-sm text-light-on-surface-muted">Annual renewal and payment receipt notifications.</span></div>
<input defaultChecked className="rounded text-light-primary" type="checkbox" />
</label>
<button className="self-start px-gutter-lg py-2.5 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy" type="submit">Save Preferences</button>
<div className="p-3 rounded bg-light-success-tint text-light-on-success-tint font-body text-body-sm" id="notif-saved" role="status">Notification preferences saved.</div>
</form>
</main>
</div>

</div>;
}
