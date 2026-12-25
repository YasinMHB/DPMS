"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function CreateOrganizationAccountAccountCreatedSuccessfully() {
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
<Link className="font-label text-label-lg text-light-primary hover:text-primary-navy whitespace-nowrap" href="/organizations/login">Sign In</Link>
</div>
</header>
<main className="flex-1 px-gutter-md py-section-sm">
<div className="max-w-2xl mx-auto flex flex-col gap-gutter-lg">





<div className="bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-xl flex flex-col items-center text-center gap-gutter-md" id="su-success-card">
<div className="w-12 h-12 rounded-full bg-light-success-tint text-light-success flex items-center justify-center">
<span aria-hidden="true" className="material-symbols-outlined text-headline-md">check_circle</span>
</div>
<h2 className="font-headline text-headline-md text-primary-navy" data-design-text-token="headline-md">Account Created Successfully</h2>
<p className="font-body text-body-md text-light-on-surface-muted max-w-md" data-design-text-token="body-md">
          We sent a verification code to <strong>{mockDatabase.organizationAccounts[0].email}</strong>. Verify your account to set up your organization profile.
        </p>
<Link className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-navy" href="/organizations/verify">
<span>Continue to Verification</span>
<span aria-hidden="true" className="material-symbols-outlined text-title-md">arrow_forward</span>
</Link>
</div>


</div>
</main>

</div>;
}
