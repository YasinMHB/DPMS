"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function OrganizationPortalWelcomePasswordRecovery() {
  return (
    <div
      className={
        "organizations-portal min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col"
      }
    >
      <header className="bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-xl py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-gutter-md">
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
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-primary-navy whitespace-nowrap"
            href="/"
          >
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-title-sm"
            >
              arrow_back
            </span>
            <span data-design-text-token="label-lg">Public Website</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-gutter-md py-section-sm">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
          <section className="lg:col-span-6 bg-primary-navy text-white rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-xl">
            <div className="flex flex-col gap-gutter-md">
              <span
                className="font-label text-label-md text-primary-95 uppercase tracking-wider"
                data-design-text-token="label-md"
              >
                Data Controllers &amp; Processors
              </span>
              <h1
                className="font-headline text-display-md-mobile lg:text-display-md text-white text-balance"
                data-design-text-token="display-md"
              >
                Organization Self-Service Portal
              </h1>
              <p
                className="font-body text-body-lg text-primary-95 text-pretty"
                data-design-text-token="body-lg"
              >
                Register your organization with the Somali Data Protection
                Authority, track application reviews, download digital
                certificates, manage compliance questionnaires, and respond to
                official DPA requests.
              </p>
            </div>
            <div className="flex flex-col gap-gutter-sm pt-gutter-lg border-t border-white/15">
              <div className="flex items-start gap-gutter-sm">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-primary-90 mt-0.5"
                >
                  support_agent
                </span>
                <div>
                  <span
                    className="font-title text-title-sm text-white block"
                    data-design-text-token="title-sm"
                  >
                    Need Assistance?
                  </span>
                  <span
                    className="font-body text-body-sm text-primary-95"
                    data-design-text-token="body-sm"
                  >
                    DPA Organization Support · [Support email &amp; phone
                    pending official confirmation]
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="lg:col-span-6 bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <h2
                  className="font-headline text-headline-md text-primary-navy"
                  data-design-text-token="headline-md"
                >
                  Sign In to Your Organization
                </h2>
                <p
                  className="font-body text-body-md text-light-on-surface-muted"
                  data-design-text-token="body-md"
                >
                  Enter your registered work email and password to access your
                  organization workspace.
                </p>
              </div>
              <form
                data-org-destination="../org-10-dashboard/Dashboard.html"
                className="flex flex-col gap-gutter-md"
              >
                <label className="flex flex-col gap-gutter-xs">
                  <span
                    className="font-label text-label-lg text-primary-navy"
                    data-design-text-token="label-lg"
                  >
                    Work email
                  </span>
                  <input
                    className="w-full px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint focus:outline-none"
                    placeholder="name@organization.so"
                    required
                    type="email"
                    defaultValue={mockDatabase.organizationAccounts[0].email}
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span
                      className="font-label text-label-lg text-primary-navy"
                      data-design-text-token="label-lg"
                    >
                      Password
                    </span>
                    <Link
                      className="font-label text-label-md text-light-primary hover:text-primary-navy"
                      href="/organizations/login?state=recovery"
                      data-org-click="document.getElementById(&#39;recovery-notice&#39;).hidden = false; return false;"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative flex items-center">
                    <input
                      className="w-full pl-gutter-md pr-10 py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint focus:outline-none"
                      id="signin-pass"
                      required
                      type="password"
                      defaultValue={
                        mockDatabase.organizationAccounts[0].password
                      }
                    />
                    <button
                      aria-label="Toggle password visibility"
                      className="absolute right-3 text-light-on-surface-muted hover:text-primary-navy"
                      data-org-click="const i = document.getElementById(&#39;signin-pass&#39;); i.type = i.type === &#39;password&#39; ? &#39;text&#39; : &#39;password&#39;;"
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
                <div
                  className="p-gutter-sm rounded bg-light-primary-tint text-light-on-primary-tint font-body text-body-sm"
                  id="recovery-notice"
                  role="status"
                >
                  Password recovery instructions will be sent to your verified
                  work email once email delivery is configured.
                </div>
                <button
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-navy transition-colors duration-state-change"
                  type="submit"
                >
                  <span data-design-text-token="label-lg">Sign In</span>
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-title-md"
                  >
                    arrow_forward
                  </span>
                </button>
              </form>
            </div>
            <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-sm">
              <span
                className="font-body text-body-sm text-light-on-surface-muted"
                data-design-text-token="body-sm"
              >
                New organization to DPMS?
              </span>
              <Link
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded border border-light-outline-variant text-primary-navy font-label text-label-lg hover:bg-light-primary-tint hover:border-light-primary transition-colors duration-state-change"
                href="/organizations/register"
              >
                <span data-design-text-token="label-lg">
                  Create Organization Account
                </span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
