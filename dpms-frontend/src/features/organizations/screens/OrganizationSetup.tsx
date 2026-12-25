"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */

import { mockDatabase } from "@/data/mockDatabase";
export function OrganizationSetup() {
  return (
    <div
      className={
        "organizations-portal min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col"
      }
    >
      <header className="bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-xl py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-10 h-10 rounded bg-primary-navy text-white flex items-center justify-center shrink-0">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-headline-sm"
              >
                verified_user
              </span>
            </div>
            <div className="flex flex-col">
              <span
                className="font-title text-title-sm text-primary-navy uppercase leading-tight"
                data-design-text-token="title-sm"
              >
                Somali Data Protection Authority
              </span>
              <span
                className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider"
                data-design-text-token="label-md"
              >
                DPMS Organization Portal
              </span>
            </div>
          </div>
          <span
            className="font-body text-body-sm text-light-on-surface-muted"
            data-design-text-token="body-sm"
          >
            Signed in as{" "}
            <strong>{mockDatabase.organizationAccounts[0].name}</strong>
          </span>
        </div>
      </header>
      <main className="flex-1 px-gutter-md py-section-sm">
        <div className="max-w-3xl mx-auto flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span
              className="font-label text-label-md text-light-tertiary uppercase tracking-wider"
              data-design-text-token="label-md"
            >
              Onboarding Step
            </span>
            <h1
              className="font-headline text-headline-lg text-primary-navy"
              data-design-text-token="headline-lg"
            >
              Set Up Your Organization Profile
            </h1>
            <p
              className="font-body text-body-md text-light-on-surface-muted"
              data-design-text-token="body-md"
            >
              Create a new organization profile to start registration, or
              request access to an existing organization subject to DPA-approved
              verification.
            </p>
          </div>

          <section
            className="bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md"
            id="setup-new-form"
          >
            <h2
              className="font-headline text-headline-sm text-primary-navy"
              data-design-text-token="headline-sm"
            >
              Create a New Organization
            </h2>
            <form
              data-org-destination="../org-05-reg-intro/RegistrationIntro.html"
              className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
            >
              <label className="sm:col-span-2 flex flex-col gap-gutter-xs">
                <span
                  className="font-label text-label-lg text-primary-navy"
                  data-design-text-token="label-lg"
                >
                  Legal organization name{" "}
                  <span className="text-light-error">*</span>
                </span>
                <input
                  className="w-full px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  required
                  type="text"
                  defaultValue={mockDatabase.organizations[4].name}
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span
                  className="font-label text-label-lg text-primary-navy"
                  data-design-text-token="label-lg"
                >
                  Organization registration number{" "}
                  <span className="text-light-error">*</span>
                </span>
                <input
                  className="w-full px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-light-on-surface font-mono text-mono-sm focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  required
                  type="text"
                  defaultValue={
                    mockDatabase.organizationPortal.registrationNumber
                  }
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span
                  className="font-label text-label-lg text-primary-navy"
                  data-design-text-token="label-lg"
                >
                  Organization type <span className="text-light-error">*</span>
                </span>
                <select className="w-full px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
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
              <div className="sm:col-span-2 pt-gutter-sm flex justify-end">
                <button
                  className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-navy"
                  type="submit"
                >
                  <span>Continue to Registration</span>
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-title-md"
                  >
                    arrow_forward
                  </span>
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
