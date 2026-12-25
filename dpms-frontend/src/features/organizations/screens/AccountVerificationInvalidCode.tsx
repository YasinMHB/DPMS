"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
export function AccountVerificationInvalidCode() {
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
            Back to Sign In
          </Link>
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center px-gutter-md py-section-sm">
        <div className="max-w-lg w-full flex flex-col gap-gutter-md">
          <section className="bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <div className="w-11 h-11 rounded bg-light-primary-tint text-light-primary flex items-center justify-center mb-gutter-xs">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-headline-sm"
                >
                  mark_email_read
                </span>
              </div>
              <h1
                className="font-headline text-headline-md text-primary-navy"
                data-design-text-token="headline-md"
              >
                Verify Your Account
              </h1>
              <p
                className="font-body text-body-md text-light-on-surface-muted"
                data-design-text-token="body-md"
              >
                Enter the 6-digit verification code sent to{" "}
                <strong>{mockDatabase.organizationAccounts[0].email}</strong>{" "}
                (visual prototype only).
              </p>
            </div>
            <div
              className="flex items-start gap-gutter-sm p-gutter-md rounded bg-light-error-tint text-light-on-error-tint font-body text-body-sm"
              id="ver-error"
              role="alert"
            >
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-light-error shrink-0"
              >
                error
              </span>
              <span>
                The verification code entered is invalid or expired. Please
                request a new code.
              </span>
            </div>

            <form
              data-org-destination="../org-04-org-setup/OrganizationSetup.html"
              className="flex flex-col gap-gutter-md"
            >
              <label className="flex flex-col gap-gutter-xs">
                <span
                  className="font-label text-label-lg text-primary-navy"
                  data-design-text-token="label-lg"
                >
                  6-Digit Verification Code
                </span>
                <input
                  className="w-full px-gutter-md py-3 rounded border bg-light-surface-card text-primary-navy font-mono text-headline-sm tracking-widest text-center focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint focus:outline-none border-light-error"
                  maxLength={20}
                  placeholder="000000"
                  type="text"
                  defaultValue="123456"
                />
              </label>
              <button
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-navy transition-colors duration-state-change"
                type="submit"
              >
                <span data-design-text-token="label-lg">
                  Verify &amp; Continue
                </span>
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-title-md"
                >
                  arrow_forward
                </span>
              </button>
            </form>
            <div className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm font-label text-label-md">
              <button
                className="text-light-primary hover:text-primary-navy"
                type="button"
              >
                Resend verification code
              </button>
              <Link
                className="text-light-on-surface-muted hover:text-primary-navy"
                href="/organizations/register"
              >
                Change email or phone
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
