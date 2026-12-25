"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";

export function RegistrationReviewConfirmation() {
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

<div className="max-w-5xl mx-auto flex flex-col gap-gutter-lg" id="review-view">
<div className="flex flex-col gap-gutter-xs">
<h1 className="font-headline text-headline-lg text-primary-navy" data-design-text-token="headline-lg">Review Your Registration Application</h1>
<p className="font-body text-body-md text-light-on-surface-muted" data-design-text-token="body-md">Verify all six sections before submitting. You can return to any section to edit details.</p>
</div>
<div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
<section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
<div className="flex items-center justify-between"><h2 className="font-title text-title-md text-primary-navy">1. Organization Information</h2><Link className="font-label text-label-md text-light-primary hover:underline" href="/organizations/registration/wizard/1">Edit</Link></div>
<p className="font-body text-body-sm text-light-on-surface-muted">Sample Financial Services Ltd. · REG-SO-2019-4418 · Bank/Financial Institution · License LIC-2024-88210</p>
</section>
<section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
<div className="flex items-center justify-between"><h2 className="font-title text-title-md text-primary-navy">2. Organization Address</h2><Link className="font-label text-label-md text-light-primary hover:underline" href="/organizations/registration/wizard/1">Edit</Link></div>
<p className="font-body text-body-sm text-light-on-surface-muted">Maka Al-Mukarama Road, Block 4, Hodan, Mogadishu, Banadir, Somalia</p>
</section>
<section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
<div className="flex items-center justify-between"><h2 className="font-title text-title-md text-primary-navy">3. Contact Information</h2><Link className="font-label text-label-md text-light-primary hover:underline" href="/organizations/registration/wizard/1">Edit</Link></div>
<p className="font-body text-body-sm text-light-on-surface-muted">compliance@samplefinance.so · +252 61 500 0100 · Main Contact: Amina Hassan Farah (Head of Data Compliance)</p>
</section>
<section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
<div className="flex items-center justify-between"><h2 className="font-title text-title-md text-primary-navy">4. Data Protection Registration</h2><Link className="font-label text-label-md text-light-primary hover:underline" href="/organizations/registration/wizard/1">Edit</Link></div>
<p className="font-body text-body-sm text-light-on-surface-muted">Role: Data Controller · Currently handles personal information: Yes</p>
</section>
<section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
<div className="flex items-center justify-between"><h2 className="font-title text-title-md text-primary-navy">5. Supporting Documents</h2><Link className="font-label text-label-md text-light-primary hover:underline" href="/organizations/registration/wizard/1">Edit</Link></div>
<p className="font-body text-body-sm text-light-on-surface-muted">2 files attached: reg_certificate_2026.pdf, operating_license_2024.pdf</p>
</section>
<section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
<div className="flex items-center justify-between"><h2 className="font-title text-title-md text-primary-navy">6. Declaration</h2><Link className="font-label text-label-md text-light-primary hover:underline" href="/organizations/registration/wizard/1">Edit</Link></div>
<p className="font-body text-body-sm text-light-on-surface-muted">Signed by Amina Hassan Farah (Head of Data Compliance) on 2026-12-15</p>
</section>
</div>
<div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm">
<Link className="px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-primary-navy font-label text-label-lg hover:bg-light-surface-subtle" href="/organizations/registration/wizard/1">Save Draft &amp; Back</Link>
<button className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy" data-org-click="setReviewMode(&#39;confirmed&#39;)" type="button">
<span>Submit Application</span>
<span aria-hidden="true" className="material-symbols-outlined text-title-md">send</span>
</button>
</div>
</div>


</main>

</div>;
}
