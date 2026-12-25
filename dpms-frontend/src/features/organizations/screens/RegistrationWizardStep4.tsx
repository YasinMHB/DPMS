"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";

export function RegistrationWizardStep4() {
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
<button className="step-tab text-left p-2.5 rounded hover:bg-light-surface-subtle font-label text-label-md bg-light-primary text-white" data-step="4" data-org-click="goStep(4)" type="button">4. Data Protection</button>
<button className="step-tab text-left p-2.5 rounded bg-light-surface text-light-on-surface-muted hover:bg-light-surface-subtle font-label text-label-md bg-light-surface text-light-on-surface-muted" data-step="5" data-org-click="goStep(5)" type="button">5. Documents</button>
<button className="step-tab text-left p-2.5 rounded bg-light-surface text-light-on-surface-muted hover:bg-light-surface-subtle font-label text-label-md bg-light-surface text-light-on-surface-muted" data-step="6" data-org-click="goStep(6)" type="button">6. Declaration</button>
</nav>







<section className="step-panel bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg" id="step-4">
<div>
<h2 className="font-headline text-headline-md text-primary-navy" data-design-text-token="headline-md">Step 4: Data Protection Registration</h2>
<p className="font-body text-body-sm text-light-on-surface-muted" data-design-text-token="body-sm">Identify your organization&#39;s data processing role and how personal information is handled.</p>
</div>
<div className="flex flex-col gap-gutter-md">
<div className="flex flex-col gap-gutter-xs">
<span className="font-label text-label-lg text-primary-navy">Organization role *</span>
<div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
<label className="flex items-center gap-2 p-gutter-md rounded border border-light-primary bg-light-primary-tint cursor-pointer"><input defaultChecked className="text-light-primary" name="dp-role" type="radio" /><span className="font-title text-title-sm text-primary-navy">Data Controller</span></label>
<label className="flex items-center gap-2 p-gutter-md rounded border border-light-outline-variant cursor-pointer"><input className="text-light-primary" name="dp-role" type="radio" /><span className="font-title text-title-sm text-primary-navy">Data Processor</span></label>
<label className="flex items-center gap-2 p-gutter-md rounded border border-light-outline-variant cursor-pointer"><input className="text-light-primary" name="dp-role" type="radio" /><span className="font-title text-title-sm text-primary-navy">Both</span></label>
</div>
</div>
<label className="flex flex-col gap-1"><span className="font-label text-label-lg text-primary-navy">Description of main activities *</span><textarea className="px-gutter-md py-2.5 rounded border border-light-outline-variant font-body text-body-md" rows={3}>Retail banking, customer account onboarding, and domestic payment processing services.</textarea></label>
<div className="flex flex-col gap-gutter-xs">
<span className="font-label text-label-lg text-primary-navy">Does the organization currently handle personal information? *</span>
<div className="flex items-center gap-gutter-md">
<label className="flex items-center gap-2 cursor-pointer"><input defaultChecked className="text-light-primary" name="handles-pi" data-org-change="document.getElementById(&#39;pi-desc-wrap&#39;).hidden=false;" type="radio" /><span className="font-body text-body-md">Yes</span></label>
<label className="flex items-center gap-2 cursor-pointer"><input className="text-light-primary" name="handles-pi" data-org-change="document.getElementById(&#39;pi-desc-wrap&#39;).hidden=true;" type="radio" /><span className="font-body text-body-md">No</span></label>
</div>
</div>
<label className="flex flex-col gap-1" id="pi-desc-wrap"><span className="font-label text-label-lg text-primary-navy">Description of how the organization handles personal information *</span><textarea className="px-gutter-md py-2.5 rounded border border-light-outline-variant font-body text-body-md" rows={3}>Customer identity, contact, and transaction records are encrypted at rest, access-controlled by role, and retained under internal security policy.</textarea></label>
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
