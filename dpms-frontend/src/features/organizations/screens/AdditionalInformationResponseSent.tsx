"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";

export function AdditionalInformationResponseSent() {
  return <div className={"organizations-portal min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col"}>
<header className="bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-xl py-3">
<div className="max-w-6xl mx-auto flex items-center justify-between gap-gutter-md">
<div className="flex items-center gap-gutter-sm">
<div className="w-10 h-10 rounded bg-primary-navy text-white flex items-center justify-center shrink-0"><span aria-hidden="true" className="material-symbols-outlined text-headline-sm">verified_user</span></div>
<div className="flex flex-col">
<span className="font-title text-title-sm text-primary-navy uppercase leading-tight" data-design-text-token="title-sm">Somali Data Protection Authority</span>
<span className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider" data-design-text-token="label-md">Additional Information Response</span>
</div>
</div>
<Link className="font-label text-label-lg text-light-primary hover:text-primary-navy" href="/organizations/registration/status">← Back to Tracker</Link>
</div>
</header>
<main className="flex-1 px-gutter-md lg:px-gutter-xl py-section-sm">
<div className="max-w-4xl mx-auto flex flex-col gap-gutter-lg">
<div className="flex flex-wrap items-center justify-between gap-gutter-md">
<div>
<span className="font-mono text-mono-sm text-light-tertiary">Request Ref: REQ-APP-2026-018</span>
<h1 className="font-headline text-headline-lg text-primary-navy" data-design-text-token="headline-lg">Respond to DPA Information Request</h1>
</div>
<span className="px-3 py-1 rounded-full bg-light-warning-tint text-light-on-warning-tint font-label text-label-md">Awaiting Organization Response</span>
</div>

<section className="bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
<h2 className="font-title text-title-md text-primary-navy">DPA Reviewer Message</h2>
<p className="font-body text-body-md text-light-on-surface-muted">
          Please provide an updated scan of your operating license showing the expiry date clearly, and clarify whether any third-party cloud processors host customer personal data.
        </p>
<div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
<div><span className="font-label text-label-md text-light-on-surface-muted uppercase block">Affected Sections</span><span className="font-body text-body-sm text-primary-navy">Section 4 (Data Protection), Section 5 (Supporting Documents)</span></div>
<div><span className="font-label text-label-md text-light-on-surface-muted uppercase block">Required Documents</span><span className="font-body text-body-sm text-primary-navy">Operating License (Clear Scan)</span></div>
</div>
</section>

<form className="bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md" data-org-submit="event.preventDefault(); document.getElementById(&#39;resp-sent&#39;).hidden = false;">
<h2 className="font-title text-title-md text-primary-navy">Your Response</h2>
<label className="flex flex-col gap-1">
<span className="font-label text-label-lg text-primary-navy">Written Explanation *</span>
<textarea className="px-gutter-md py-2.5 rounded border border-light-outline-variant font-body text-body-md" required rows={4}>We have attached a high-resolution scan of our operating license (valid through 2027-01-14). Customer personal data is hosted on our primary banking infrastructure with encrypted backups.</textarea>
</label>
<div className="border border-dashed border-light-outline rounded p-gutter-md flex items-center justify-between gap-gutter-md bg-light-surface">
<div className="flex items-center gap-gutter-sm min-w-0"><span aria-hidden="true" className="material-symbols-outlined text-light-primary shrink-0">attach_file</span><span className="font-body text-body-sm truncate">operating_license_clear_2026.pdf (Attached)</span></div>
<button className="font-label text-label-md text-light-primary hover:underline shrink-0" type="button">Upload Another</button>
</div>
<div className="flex justify-end">
<button className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy" type="submit">
<span>Submit Response</span>
<span aria-hidden="true" className="material-symbols-outlined text-title-md">send</span>
</button>
</div>
<div className="p-gutter-md rounded bg-light-success-tint text-light-on-success-tint font-body text-body-sm" id="resp-sent" role="status">
          Response recorded and linked to Application APP-2026-00941. Original submitted snapshot remains preserved in audit history.
        </div>
</form>
</div>
</main>
</div>;
}
