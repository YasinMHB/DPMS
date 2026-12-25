"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";

export function ApplicationStatusTrackerMoreInfoRequired() {
  return <div className={"organizations-portal min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col"}>
<header className="bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-xl py-3">
<div className="max-w-6xl mx-auto flex items-center justify-between gap-gutter-md">
<div className="flex items-center gap-gutter-sm">
<div className="w-10 h-10 rounded bg-primary-navy text-white flex items-center justify-center shrink-0"><span aria-hidden="true" className="material-symbols-outlined text-headline-sm">verified_user</span></div>
<div className="flex flex-col">
<span className="font-title text-title-sm text-primary-navy uppercase leading-tight" data-design-text-token="title-sm">Somali Data Protection Authority</span>
<span className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider" data-design-text-token="label-md">Application Status Tracker</span>
</div>
</div>
<Link className="font-label text-label-lg text-light-primary hover:text-primary-navy whitespace-nowrap" href="/organizations/dashboard">Approved Workspace →</Link>
</div>
</header>
<main className="flex-1 px-gutter-md lg:px-gutter-xl py-section-sm">
<div className="max-w-5xl mx-auto flex flex-col gap-gutter-lg">
<div className="flex flex-col gap-gutter-xs">
<h1 className="font-headline text-headline-lg text-primary-navy" data-design-text-token="headline-lg">Registration Application Status</h1>
<p className="font-body text-body-md text-light-on-surface-muted" data-design-text-token="body-md">Track your organization&#39;s submission through the DPMS review workflow.</p>
</div>

<div className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-sm flex flex-wrap items-center gap-gutter-xs">
<span className="font-label text-label-md text-light-on-surface-muted px-2">Preview status:</span>
<button className="st-btn px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant font-label text-label-md" data-org-click="setStatus(&#39;draft&#39;)" type="button">Draft</button>
<button className="st-btn px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant font-label text-label-md" data-org-click="setStatus(&#39;submitted&#39;)" type="button">Submitted</button>
<button className="st-btn px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant font-label text-label-md" data-org-click="setStatus(&#39;review&#39;)" type="button">Under Review</button>
<button className="st-btn px-3 py-1 rounded-full bg-light-primary text-white font-label text-label-md" data-org-click="setStatus(&#39;moreinfo&#39;)" type="button">More Info Required</button>
<button className="st-btn px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant font-label text-label-md" data-org-click="setStatus(&#39;rejected&#39;)" type="button">Rejected</button>
<button className="st-btn px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant font-label text-label-md" data-org-click="setStatus(&#39;approved&#39;)" type="button">Approved</button>
</div>

<section className="bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-lg">
<div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
<div><span className="font-label text-label-md text-light-on-surface-muted uppercase block">Application Ref</span><span className="font-mono text-mono-sm text-primary-navy">APP-2026-00941</span></div>
<div><span className="font-label text-label-md text-light-on-surface-muted uppercase block">Submission Date</span><span className="font-body text-body-sm tabular-nums">2026-12-15</span></div>
<div><span className="font-label text-label-md text-light-on-surface-muted uppercase block">Last Update</span><span className="font-body text-body-sm tabular-nums">2026-12-16</span></div>
<div><span className="font-label text-label-md text-light-on-surface-muted uppercase block">Current Status</span><span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-md bg-light-warning-tint text-light-on-warning-tint" id="status-pill">More Information Required</span></div>
</div>

<div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
<div className="p-3 rounded bg-light-success-tint text-light-on-success-tint font-label text-label-md flex items-center gap-2"><span aria-hidden="true" className="material-symbols-outlined text-title-sm">check_circle</span>1. Draft</div>
<div className="p-3 rounded bg-light-success-tint text-light-on-success-tint font-label text-label-md flex items-center gap-2"><span aria-hidden="true" className="material-symbols-outlined text-title-sm">check_circle</span>2. Submitted</div>
<div className="p-3 rounded bg-light-primary-tint text-light-on-primary-tint font-label text-label-md flex items-center gap-2"><span aria-hidden="true" className="material-symbols-outlined text-title-sm">rate_review</span>3. Under Review</div>
<div className="p-3 rounded bg-light-warning-tint text-light-on-warning-tint font-label text-label-md flex items-center gap-2" id="timeline-outcome">4. More Info Required</div>
</div>

<div className="p-gutter-lg rounded-md bg-light-warning-tint/60 border border-light-outline-variant flex flex-col gap-gutter-md" id="outcome-moreinfo">
<div className="flex items-start justify-between gap-gutter-md">
<div>
<h2 className="font-title text-title-md text-primary-navy">DPA Review Comments — Additional Information Required</h2>
<p className="font-body text-body-sm text-light-on-surface-muted mt-1">Review Progress: 14 / 16 fields verified (87.5%) · 2 fields flagged for clarification.</p>
</div>
<Link className="px-gutter-md py-2 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy shrink-0" href="/organizations/registration/respond">Respond Now</Link>
</div>
<p className="font-body text-body-sm text-light-on-surface">
            Please upload a clearer scan of the operating license showing the expiry date and clarify whether third-party cloud processors are used.
          </p>
</div>


</section>
</div>
</main>

</div>;
}
