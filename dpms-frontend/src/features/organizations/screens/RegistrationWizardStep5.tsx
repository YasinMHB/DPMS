"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";

export function RegistrationWizardStep5() {
  return <div className={"organizations-portal min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col"}>

<header className="bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-xl py-3">
<div className="max-w-6xl mx-auto flex items-center justify-between gap-gutter-md">
<div className="flex items-center gap-gutter-sm">
<div className="w-10 h-10 rounded bg-primary-navy text-white flex items-center justify-center shrink-0"><span aria-hidden="true" className="material-symbols-outlined text-headline-sm">verified_user</span></div>
<div className="flex flex-col">
<span className="font-title text-title-sm text-primary-navy uppercase leading-tight" data-design-text-token="title-sm">Somali Data Protection Authority</span>
<span className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider" data-design-text-token="label-md">Organization Registration · Draft</span>
</div>
</div>
<div className="flex items-center gap-gutter-md">

<Link className="font-label text-label-lg text-light-primary hover:text-primary-navy whitespace-nowrap" href="/organizations/registration/status">Exit to Tracker</Link>
</div>
</div>
</header>
<main className="flex-1 px-gutter-md lg:px-gutter-xl py-section-sm">
<div className="max-w-5xl mx-auto flex flex-col gap-gutter-lg">

<div className="flex flex-col gap-gutter-xs">
<nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">
<Link className="hover:text-primary-navy" href="/organizations/registration">Registration Guide</Link> / <span className="text-primary-navy">Application Wizard</span>
</nav>
<h1 className="font-headline text-headline-lg text-primary-navy" data-design-text-token="headline-lg">Organization Registration Application</h1>
</div>

<nav aria-label="Registration steps" className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-sm grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-xs">
<button className="step-tab text-left p-2.5 rounded font-label text-label-md bg-light-surface text-light-on-surface-muted" data-step="1" data-org-click="goStep(1)" type="button">1. Org Info</button>
<button className="step-tab text-left p-2.5 rounded bg-light-surface text-light-on-surface-muted hover:bg-light-surface-subtle font-label text-label-md bg-light-surface text-light-on-surface-muted" data-step="2" data-org-click="goStep(2)" type="button">2. Address</button>
<button className="step-tab text-left p-2.5 rounded bg-light-surface text-light-on-surface-muted hover:bg-light-surface-subtle font-label text-label-md bg-light-surface text-light-on-surface-muted" data-step="3" data-org-click="goStep(3)" type="button">3. Contact</button>
<button className="step-tab text-left p-2.5 rounded bg-light-surface text-light-on-surface-muted hover:bg-light-surface-subtle font-label text-label-md bg-light-surface text-light-on-surface-muted" data-step="4" data-org-click="goStep(4)" type="button">4. Data Protection</button>
<button className="step-tab text-left p-2.5 rounded hover:bg-light-surface-subtle font-label text-label-md bg-light-primary text-white" data-step="5" data-org-click="goStep(5)" type="button">5. Documents</button>
<button className="step-tab text-left p-2.5 rounded bg-light-surface text-light-on-surface-muted hover:bg-light-surface-subtle font-label text-label-md bg-light-surface text-light-on-surface-muted" data-step="6" data-org-click="goStep(6)" type="button">6. Declaration</button>
</nav>









<section className="step-panel bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg" id="step-5">
<div>
<h2 className="font-headline text-headline-md text-primary-navy" data-design-text-token="headline-md">Step 5: Supporting Documents</h2>
<p className="font-body text-body-sm text-light-on-surface-muted" data-design-text-token="body-sm">Accepted formats: PDF, JPG, PNG · Max file size: [Configurable limit placeholder, e.g. 10 MB].</p>
</div>
<div className="border-2 border-dashed border-light-outline rounded-md p-gutter-lg text-center flex flex-col items-center gap-gutter-xs bg-light-surface">
<span aria-hidden="true" className="material-symbols-outlined text-light-primary text-headline-md">cloud_upload</span>
<span className="font-title text-title-sm text-primary-navy">Upload Organization Supporting Documents</span>
<span className="font-body text-body-sm text-light-on-surface-muted">Drag and drop files here, or browse from your computer</span>
<button className="mt-gutter-xs px-gutter-md py-2 rounded bg-light-primary-tint text-light-primary font-label text-label-md hover:bg-primary-90" type="button">Select File</button>
</div>
<div className="flex flex-col gap-gutter-sm">
<div className="p-gutter-md rounded border border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
<div className="flex items-center gap-gutter-sm">
<span aria-hidden="true" className="material-symbols-outlined text-light-success">check_circle</span>
<div><span className="font-title text-title-sm text-primary-navy block">Organization Registration Certificate</span><span className="font-body text-body-sm text-light-on-surface-muted">reg_certificate_2026.pdf · PDF · Uploaded 2026-12-10</span></div>
</div>
<div className="flex items-center gap-gutter-sm">
<span className="px-2.5 py-0.5 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md">Uploaded</span>
<button className="font-label text-label-md text-light-primary hover:underline" type="button">Replace</button>
<button className="font-label text-label-md text-light-error hover:underline" type="button">Remove</button>
</div>
</div>
<div className="p-gutter-md rounded border border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
<div className="flex items-center gap-gutter-sm">
<span aria-hidden="true" className="material-symbols-outlined text-light-success">check_circle</span>
<div><span className="font-title text-title-sm text-primary-navy block">Organization Operating License</span><span className="font-body text-body-sm text-light-on-surface-muted">operating_license_2024.pdf · PDF · Uploaded 2026-12-10</span></div>
</div>
<div className="flex items-center gap-gutter-sm">
<span className="px-2.5 py-0.5 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md">Uploaded</span>
<button className="font-label text-label-md text-light-primary hover:underline" type="button">Replace</button>
<button className="font-label text-label-md text-light-error hover:underline" type="button">Remove</button>
</div>
</div>
<div className="p-gutter-md rounded border border-light-outline-variant bg-light-warning-tint/40 flex flex-wrap items-center justify-between gap-gutter-md">
<div className="flex items-center gap-gutter-sm">
<span aria-hidden="true" className="material-symbols-outlined text-light-warning">info</span>
<div><span className="font-title text-title-sm text-primary-navy block">Other Supporting Documents (Optional / As Configured)</span><span className="font-body text-body-sm text-light-on-surface-muted">Specify additional document name if attaching extra files</span></div>
</div>
<span className="px-2.5 py-0.5 rounded-full bg-light-warning-tint text-light-on-warning-tint font-label text-label-md">Not attached</span>
</div>
<label className="flex flex-col gap-1"><span className="font-label text-label-md text-primary-navy">Additional document names</span><input className="px-gutter-md py-2 rounded border border-light-outline-variant font-body text-body-sm" placeholder="e.g. Board authorization letter" type="text" /></label>
</div>
</section>



<div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm">
<button className="px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-primary-navy font-label text-label-lg hover:bg-light-surface-subtle" data-org-click="document.getElementById(&#39;draft-saved-badge&#39;).hidden = false;" type="button">Save Draft</button>
<div className="flex items-center gap-gutter-sm">
<button className="px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-primary-navy font-label text-label-lg hover:bg-light-surface-subtle" id="prev-btn" data-org-click="prevStep()" type="button">Previous</button>
<button className="inline-flex items-center gap-gutter-xs px-gutter-lg py-2.5 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy" id="next-btn" data-org-click="nextStep()" type="button">
<span>Continue</span>
<span aria-hidden="true" className="material-symbols-outlined text-title-sm">arrow_forward</span>
</button>

</div>
</div>
</div>
</main>

</div>;
}
