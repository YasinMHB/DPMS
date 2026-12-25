"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function RegistrationIntroduction() {
  return <div className={"organizations-portal min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col"}>

  
  <header className="bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-xl py-3">
    <div className="max-w-6xl mx-auto flex items-center justify-between gap-gutter-md">
      <div className="flex items-center gap-gutter-sm">
        <div className="w-10 h-10 rounded bg-primary-navy text-white flex items-center justify-center shrink-0"><span className="material-symbols-outlined text-headline-sm" aria-hidden="true">verified_user</span></div>
        <div className="flex flex-col">
          <span data-design-text-token="title-sm" className="font-title text-title-sm text-primary-navy uppercase leading-tight">Somali Data Protection Authority</span>
          <span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider">DPMS Organization Registration</span>
        </div>
      </div>
      <div className="flex items-center gap-gutter-md">
        <span data-design-text-token="body-sm" className="hidden sm:inline font-body text-body-sm text-light-on-surface-muted">{mockDatabase.organizations[4].name}</span>
        <Link href="/organizations/registration/status" className="font-label text-label-lg text-light-primary hover:text-primary-navy whitespace-nowrap">Application Tracker</Link>
      </div>
    </div>
  </header>

  <main className="flex-1 px-gutter-md lg:px-gutter-xl py-section-sm">
    <div className="max-w-5xl mx-auto flex flex-col gap-gutter-xl">
      <div className="flex flex-col gap-gutter-xs">
        <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase tracking-wider">Pre-Approval Onboarding</span>
        <h1 data-design-text-token="display-md" className="font-headline text-display-md-mobile lg:text-display-md text-primary-navy">Organization Registration Guide</h1>
        <p data-design-text-token="body-lg" className="font-body text-body-lg text-light-on-surface-muted max-w-prose">
          Complete the six-section DPMS registration application to submit your organization for Somali Data Protection Authority review.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
          <span className="material-symbols-outlined text-light-primary text-headline-sm" aria-hidden="true">assignment</span>
          <h2 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Why Registration Is Required</h2>
          <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
            Under the DPMS workflow, organizations acting as Data Controllers or Data Processors register their profile and data handling practices before receiving a verifiable DPMS certificate.
          </p>
        </article>

        <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
          <span className="material-symbols-outlined text-light-tertiary text-headline-sm" aria-hidden="true">person_check</span>
          <h2 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Who Should Complete It</h2>
          <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
            An authorized organization representative—such as a compliance officer, legal representative, or senior administrator—who can sign the declaration.
          </p>
        </article>

        <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
          <span className="material-symbols-outlined text-primary-navy text-headline-sm" aria-hidden="true">folder_open</span>
          <h2 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Information &amp; Documents Needed</h2>
          <ul className="flex flex-col gap-1 font-body text-body-sm text-light-on-surface-muted">
            <li>• Organization registration &amp; operating license details</li>
            <li>• Physical address &amp; primary contact information</li>
            <li>• Data controller/processor role &amp; handling summary</li>
            <li>• Registration certificate &amp; operating license files</li>
          </ul>
        </article>

        <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
          <span className="material-symbols-outlined text-light-primary text-headline-sm" aria-hidden="true">save</span>
          <h2 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Save Draft &amp; What Happens Next</h2>
          <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
            You can save your application as a draft at any step and resume later. After submission, DPA reviewers inspect each section and notify you of approval, rejection, or any requested clarifications.
          </p>
        </article>
      </div>

      <div className="bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
        <div>
          <h3 data-design-text-token="title-md" className="font-title text-title-md text-primary-navy">Ready to begin?</h3>
          <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">You can save progress at every step of the 6-part wizard.</p>
        </div>
        <Link href="/organizations/registration/wizard/1" className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-navy transition-colors duration-state-change">
          <span data-design-text-token="label-lg">Start Registration</span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
        </Link>
      </div>
    </div>
  </main>



</div>;
}
