"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function CreateOrganizationAccount() {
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
          <Link
            className="font-label text-label-lg text-light-primary hover:text-primary-navy whitespace-nowrap"
            href="/organizations/login"
          >
            Sign In
          </Link>
        </div>
      </header>
      <main className="flex-1 px-gutter-md py-section-sm">
        <div className="max-w-2xl mx-auto flex flex-col gap-gutter-lg">
          <section
            className="bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg"
            id="su-form-card"
          >
            <div className="flex flex-col gap-gutter-xs">
              <h1
                className="font-headline text-headline-lg text-primary-navy"
                data-design-text-token="headline-lg"
              >
                Create Organization Account
              </h1>
              <p
                className="font-body text-body-md text-light-on-surface-muted"
                data-design-text-token="body-md"
              >
                Register an authorized representative account to begin
                organization onboarding.
              </p>
            </div>
            <form
              data-org-destination="../org-03-verification/Verification.html"
              className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
            >
              <label className="sm:col-span-2 flex flex-col gap-gutter-xs">
                <span
                  className="font-label text-label-lg text-primary-navy"
                  data-design-text-token="label-lg"
                >
                  Full name <span className="text-light-error">*</span>
                </span>
                <input
                  className="w-full px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint focus:outline-none"
                  placeholder="Enter your full name"
                  required
                  type="text"
                  defaultValue="Amina Hassan Farah"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span
                  className="font-label text-label-lg text-primary-navy"
                  data-design-text-token="label-lg"
                >
                  Work email <span className="text-light-error">*</span>
                </span>
                <input
                  className="w-full px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint focus:outline-none"
                  id="su-email"
                  placeholder="name@organization.so"
                  required
                  type="email"
                  defaultValue={mockDatabase.organizationAccounts[0].email}
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span
                  className="font-label text-label-lg text-primary-navy"
                  data-design-text-token="label-lg"
                >
                  Phone number <span className="text-light-error">*</span>
                </span>
                <input
                  className="w-full px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint focus:outline-none"
                  placeholder="+252 ..."
                  required
                  type="tel"
                  defaultValue="+252 61 500 0142"
                />
              </label>
              <label className="sm:col-span-2 flex flex-col gap-gutter-xs">
                <span
                  className="font-label text-label-lg text-primary-navy"
                  data-design-text-token="label-lg"
                >
                  Organization name <span className="text-light-error">*</span>
                </span>
                <input
                  className="w-full px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint focus:outline-none"
                  placeholder="Legal or trading organization name"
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
                  Password <span className="text-light-error">*</span>
                </span>
                <div className="relative flex items-center">
                  <input
                    className="w-full pl-gutter-md pr-10 py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint focus:outline-none"
                    id="su-pass"
                    required
                    type="password"
                    defaultValue="SecurePass2026!"
                  />
                  <button
                    aria-label="Toggle password"
                    className="absolute right-3 text-light-on-surface-muted hover:text-primary-navy"
                    data-org-click="const i=document.getElementById(&#39;su-pass&#39;); i.type=i.type===&#39;password&#39;?&#39;text&#39;:&#39;password&#39;;"
                    type="button"
                  >
                    <span
                      aria-hidden="true"
                      className="material-symbols-outlined text-title-lg"
                    >
                      visibility
                    </span>
                  </button>
                </div>
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span
                  className="font-label text-label-lg text-primary-navy"
                  data-design-text-token="label-lg"
                >
                  Confirm password <span className="text-light-error">*</span>
                </span>
                <div className="relative flex items-center">
                  <input
                    className="w-full pl-gutter-md pr-10 py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint focus:outline-none"
                    id="su-confirm"
                    required
                    type="password"
                    defaultValue="SecurePass2026!"
                  />
                  <button
                    aria-label="Toggle confirm password"
                    className="absolute right-3 text-light-on-surface-muted hover:text-primary-navy"
                    data-org-click="const i=document.getElementById(&#39;su-confirm&#39;); i.type=i.type===&#39;password&#39;?&#39;text&#39;:&#39;password&#39;;"
                    type="button"
                  >
                    <span
                      aria-hidden="true"
                      className="material-symbols-outlined text-title-lg"
                    >
                      visibility
                    </span>
                  </button>
                </div>
              </label>
              <label className="sm:col-span-2 flex items-start gap-gutter-sm pt-gutter-xs cursor-pointer">
                <input
                  defaultChecked
                  className="mt-1 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                  type="checkbox"
                />
                <span
                  className="font-body text-body-sm text-light-on-surface-muted"
                  data-design-text-token="body-sm"
                >
                  I confirm that I am authorized to create a DPMS account on
                  behalf of this organization and acknowledge the portal terms
                  of use.
                </span>
              </label>
              <div className="sm:col-span-2 pt-gutter-sm flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
                <Link
                  className="font-label text-label-lg text-light-primary hover:text-primary-navy"
                  href="/organizations/login"
                >
                  Already have an account? Sign In
                </Link>
                <button
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-navy transition-colors duration-state-change"
                  type="submit"
                >
                  <span data-design-text-token="label-lg">Create Account</span>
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
