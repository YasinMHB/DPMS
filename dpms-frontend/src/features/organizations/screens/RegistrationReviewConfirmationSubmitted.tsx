"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function RegistrationReviewConfirmationSubmitted() {
  return <div className={"organizations-portal min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col"}>
<header className="bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-xl py-3">
<div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-gutter-md">
<div className="flex items-center gap-gutter-sm min-w-0">
<div className="w-10 h-10 rounded bg-primary-navy text-white flex items-center justify-center shrink-0"><span aria-hidden="true" className="material-symbols-outlined text-headline-sm">verified_user</span></div>
<div className="flex flex-col min-w-0">
<span className="font-title text-title-sm text-primary-navy uppercase leading-tight" data-design-text-token="title-sm">Somali Data Protection Authority</span>
<span className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider" data-design-text-token="label-md">Application Review &amp; Submission</span>
</div>
</div>
<div className="flex flex-wrap items-center gap-gutter-xs">
<button className="px-3 py-1 rounded-full bg-light-primary text-white font-label text-label-md whitespace-nowrap" data-org-click="setReviewMode(&#39;review&#39;)" type="button">Review Summary</button>
<button className="px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface font-label text-label-md whitespace-nowrap" data-org-click="setReviewMode(&#39;confirmed&#39;)" type="button">Submitted Confirmation</button>
</div>
</div>
</header>
<main className="flex-1 px-gutter-md lg:px-gutter-xl py-section-sm">



<div className="max-w-2xl mx-auto bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-lg" id="confirmed-view">
<div className="flex items-center gap-gutter-md">
<div className="w-12 h-12 rounded-full bg-light-success-tint text-light-success flex items-center justify-center shrink-0">
<span aria-hidden="true" className="material-symbols-outlined text-headline-md">check_circle</span>
</div>
<div>
<h1 className="font-headline text-headline-md text-primary-navy" data-design-text-token="headline-md">Registration Application Submitted</h1>
<p className="font-body text-body-sm text-light-on-surface-muted" data-design-text-token="body-sm">Your application has been recorded in the DPMS registry queue.</p>
</div>
</div>
<div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md p-gutter-md rounded bg-light-surface border border-light-outline-variant">
<div><span className="font-label text-label-md text-light-on-surface-muted uppercase block">Application Reference</span><span className="font-mono text-mono-sm text-primary-navy">APP-2026-00941</span></div>
<div><span className="font-label text-label-md text-light-on-surface-muted uppercase block">Organization Name</span><span className="font-title text-title-sm text-primary-navy">{mockDatabase.organizations[4].name}</span></div>
<div><span className="font-label text-label-md text-light-on-surface-muted uppercase block">Submission Date</span><span className="font-body text-body-sm text-light-on-surface tabular-nums">2026-12-15</span></div>
<div><span className="font-label text-label-md text-light-on-surface-muted uppercase block">Application Status</span><span className="px-2.5 py-0.5 rounded-full bg-light-primary-tint text-light-on-primary-tint font-label text-label-md">Submitted</span></div>
</div>
<div className="flex flex-col gap-gutter-xs">
<h2 className="font-title text-title-sm text-primary-navy">Next Steps</h2>
<p className="font-body text-body-sm text-light-on-surface-muted">
          DPA reviewers will inspect each submitted field and supporting document. You will receive email and in-portal notifications if additional information is required or once a decision is issued.
        </p>
</div>
<div className="flex justify-end">
<Link className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy" href="/organizations/registration/status">
<span>Return to Application Tracker</span>
<span aria-hidden="true" className="material-symbols-outlined text-title-md">arrow_forward</span>
</Link>
</div>
</div>
</main>

</div>;
}
