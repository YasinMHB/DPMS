"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function RegistrationWizardDraftSaved() {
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
<span className="px-3 py-1 rounded-full bg-light-success-tint text-light-on-success-tint font-label text-label-md" id="draft-saved-badge">Draft saved</span>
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
<button className="step-tab text-left p-2.5 rounded bg-light-primary text-white font-label text-label-md bg-light-primary text-white" data-step="1" data-org-click="goStep(1)" type="button">1. Org Info</button>
<button className="step-tab text-left p-2.5 rounded bg-light-surface text-light-on-surface-muted hover:bg-light-surface-subtle font-label text-label-md bg-light-surface text-light-on-surface-muted" data-step="2" data-org-click="goStep(2)" type="button">2. Address</button>
<button className="step-tab text-left p-2.5 rounded bg-light-surface text-light-on-surface-muted hover:bg-light-surface-subtle font-label text-label-md bg-light-surface text-light-on-surface-muted" data-step="3" data-org-click="goStep(3)" type="button">3. Contact</button>
<button className="step-tab text-left p-2.5 rounded bg-light-surface text-light-on-surface-muted hover:bg-light-surface-subtle font-label text-label-md bg-light-surface text-light-on-surface-muted" data-step="4" data-org-click="goStep(4)" type="button">4. Data Protection</button>
<button className="step-tab text-left p-2.5 rounded bg-light-surface text-light-on-surface-muted hover:bg-light-surface-subtle font-label text-label-md bg-light-surface text-light-on-surface-muted" data-step="5" data-org-click="goStep(5)" type="button">5. Documents</button>
<button className="step-tab text-left p-2.5 rounded bg-light-surface text-light-on-surface-muted hover:bg-light-surface-subtle font-label text-label-md bg-light-surface text-light-on-surface-muted" data-step="6" data-org-click="goStep(6)" type="button">6. Declaration</button>
</nav>

<section className="step-panel bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg" id="step-1">
<div>
<h2 className="font-headline text-headline-md text-primary-navy" data-design-text-token="headline-md">Step 1: Organization Information</h2>
<p className="font-body text-body-sm text-light-on-surface-muted" data-design-text-token="body-sm">Provide your official legal identity and licensing details.</p>
</div>
<div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
<label className="flex flex-col gap-1"><span className="font-label text-label-lg text-primary-navy">Legal organization name *</span><input className="px-gutter-md py-2.5 rounded border border-light-outline-variant font-body text-body-md" type="text" defaultValue={mockDatabase.organizations[4].name} /></label>
<label className="flex flex-col gap-1"><span className="font-label text-label-lg text-primary-navy">Trading name (if different)</span><input className="px-gutter-md py-2.5 rounded border border-light-outline-variant font-body text-body-md" type="text" defaultValue={mockDatabase.organizationPortal.tradingName} /></label>
<label className="flex flex-col gap-1"><span className="font-label text-label-lg text-primary-navy">Organization registration number *</span><input className="px-gutter-md py-2.5 rounded border border-light-outline-variant font-mono text-mono-sm" type="text" defaultValue={mockDatabase.organizationPortal.registrationNumber} /></label>
<label className="flex flex-col gap-1"><span className="font-label text-label-lg text-primary-navy">Organization type *</span>
<select className="px-gutter-md py-2.5 rounded border border-light-outline-variant font-body text-body-md">
<option>Bank/Financial Institution</option>
<option>Government Institution</option>
<option>Private Company</option>
<option>Hospital/Healthcare Institution</option>
<option>University/Educational Institution</option>
<option>NGO</option>
<option>Telecommunications Company</option>
<option>Other</option>
</select>
</label>
<label className="flex flex-col gap-1"><span className="font-label text-label-lg text-primary-navy">Sector *</span><input className="px-gutter-md py-2.5 rounded border border-light-outline-variant font-body text-body-md" type="text" defaultValue="Banking &amp; Financial Services" /></label>
<label className="flex flex-col gap-1"><span className="font-label text-label-lg text-primary-navy">Organization license number *</span><input className="px-gutter-md py-2.5 rounded border border-light-outline-variant font-mono text-mono-sm" type="text" defaultValue={mockDatabase.organizationPortal.licenseNumber} /></label>
<label className="flex flex-col gap-1"><span className="font-label text-label-lg text-primary-navy">License issue date *</span><input className="px-gutter-md py-2.5 rounded border border-light-outline-variant font-body text-body-md" type="date" defaultValue="2024-01-15" /></label>
<label className="flex flex-col gap-1"><span className="font-label text-label-lg text-primary-navy">License expiry date *</span><input className="px-gutter-md py-2.5 rounded border border-light-outline-variant font-body text-body-md" type="date" defaultValue="2027-01-14" /></label>
<label className="sm:col-span-2 flex flex-col gap-1"><span className="font-label text-label-lg text-primary-navy">Organization website</span><input className="px-gutter-md py-2.5 rounded border border-light-outline-variant font-body text-body-md" type="url" defaultValue="https://samplefinance.so" /></label>
</div>
</section>











<div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm">
<button className="px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-primary-navy font-label text-label-lg hover:bg-light-surface-subtle" data-org-click="document.getElementById(&#39;draft-saved-badge&#39;).hidden = false;" type="button">Save Draft</button>
<div className="flex items-center gap-gutter-sm">
<button className="px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-primary-navy font-label text-label-lg hover:bg-light-surface-subtle" disabled id="prev-btn" data-org-click="prevStep()" type="button">Previous</button>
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
