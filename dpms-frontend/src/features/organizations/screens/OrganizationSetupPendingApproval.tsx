"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */

import { mockDatabase } from "@/data/mockDatabase";
export function OrganizationSetupPendingApproval() {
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





<div className="bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-md" id="setup-pending">
<div className="flex items-center gap-gutter-sm">
<span aria-hidden="true" className="material-symbols-outlined text-light-warning bg-light-warning-tint p-2.5 rounded">hourglass_top</span>
<div>
<h2 className="font-title text-title-lg text-primary-navy" data-design-text-token="title-lg">Access Request Pending Verification</h2>
<span className="font-body text-body-sm text-light-on-surface-muted" data-design-text-token="body-sm">Sample Financial Services Ltd. · Registration #REG-SO-2019-4418</span>
</div>
</div>
<p className="font-body text-body-md text-light-on-surface-muted" data-design-text-token="body-md">
          Your request to join this organization is awaiting administrator and DPA-approved verification. Access is not granted automatically.
        </p>
</div>




</div>
</main>

</div>;
}
