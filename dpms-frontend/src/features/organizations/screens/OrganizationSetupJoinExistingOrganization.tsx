"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */

import { mockDatabase } from "@/data/mockDatabase";
export function OrganizationSetupJoinExistingOrganization() {
  return <div className={"organizations-portal min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col"}>
<header className="bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-xl py-3">
<div className="max-w-5xl mx-auto flex items-center justify-between gap-gutter-md">
<div className="flex items-center gap-gutter-sm">
<div className="w-10 h-10 rounded bg-primary-navy text-white flex items-center justify-center shrink-0">
<span aria-hidden="true" className="material-symbols-outlined text-headline-sm">verified_user</span>
</div>
<div className="flex flex-col">
<span className="font-title text-title-sm text-primary-navy uppercase leading-tight" data-design-text-token="title-sm">Somali Data Protection Authority</span>
<span className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider" data-design-text-token="label-md">DPMS Organization Portal</span>
</div>
</div>
<span className="font-body text-body-sm text-light-on-surface-muted" data-design-text-token="body-sm">Signed in as <strong>{mockDatabase.organizationAccounts[0].name}</strong></span>
</div>
</header>
<main className="flex-1 px-gutter-md py-section-sm">
<div className="max-w-3xl mx-auto flex flex-col gap-gutter-lg">
<div className="flex flex-col gap-gutter-xs">
<span className="font-label text-label-md text-light-tertiary uppercase tracking-wider" data-design-text-token="label-md">Onboarding Step</span>
<h1 className="font-headline text-headline-lg text-primary-navy" data-design-text-token="headline-lg">Set Up Your Organization Profile</h1>
<p className="font-body text-body-md text-light-on-surface-muted" data-design-text-token="body-md">
          Create a new organization profile to start registration, or request access to an existing organization subject to DPA-approved verification.
        </p>
</div>









<section className="bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md" id="setup-join-form">
<h2 className="font-headline text-headline-sm text-primary-navy" data-design-text-token="headline-sm">Request Access to an Existing Organization</h2>
<p className="font-body text-body-sm text-light-on-surface-muted" data-design-text-token="body-sm">
          Search by organization registration number or legal name. Your request requires verification before access is enabled.
        </p>
<div className="flex flex-col sm:flex-row gap-gutter-sm">
<input className="flex-1 px-gutter-md py-2.5 rounded border border-light-outline-variant font-mono text-mono-sm" placeholder="Enter registration number" type="text" defaultValue={mockDatabase.organizationPortal.registrationNumber} />
<button className="px-gutter-lg py-2.5 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy" data-org-click="setSetupState(&#39;pending&#39;)" type="button">Request Access</button>
</div>
</section>
</div>
</main>

</div>;
}
