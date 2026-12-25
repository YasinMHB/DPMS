"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";
import Link from "next/link";
import { requestCitizenPasswordReset } from "@/services/citizen.service";

export function ForgotPassword() {
  
  const [resetRequested, setResetRequested] = useState(false);
  function handleForgotPassword(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); const email = (document.getElementById("fp-email") as HTMLInputElement | null)?.value ?? ""; requestCitizenPasswordReset(email); setResetRequested(true); }
  return <div className={"citizens-portal " + "bg-surface-muted text-on-surface font-body antialiased"}>

  <div className="min-h-[1024px] flex flex-col justify-between py-gutter-xl px-gutter-md sm:px-gutter-lg" data-stitch-vh="min-h-[1024px]===min-h-screen">
    <main className="w-full max-w-[460px] mx-auto my-auto">
      <div className="bg-surface border border-outline rounded-md shadow-sm p-gutter-lg sm:p-gutter-xl">
        <header className="flex flex-col items-center text-center mb-gutter-lg pb-gutter-lg border-b border-outline">
          <div className="w-12 h-12 rounded bg-primary-container text-primary flex items-center justify-center mb-gutter-sm">
            <span className="material-symbols-outlined text-[26px]" aria-hidden="true">lock_reset</span>
          </div>
          <p data-design-text-token="label-md" className="font-label text-label-md text-primary tracking-wide uppercase">Somali Data Protection Authority</p>
          <h1 data-design-text-token="headline-md" className="font-headline text-headline-md text-navy mt-1">Forgot Password</h1>
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted mt-1 text-pretty">
            Enter your registered email address or approved account identifier to receive password reset instructions.
          </p>
        </header>

        
        <div id="fp-confirm" hidden={!resetRequested} role="status" className="mb-gutter-md rounded p-4 border bg-success-container border-success/30 text-on-success-container flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-success" aria-hidden="true">check_circle</span>
            <p data-design-text-token="label-lg" className="font-label text-label-lg">Reset instructions sent</p>
          </div>
          <p data-design-text-token="body-sm" className="font-body text-body-sm">
            If an account matches the identifier provided, password reset instructions have been sent.
          </p>
          <Link href="/citizens/reset-password" className="mt-1 inline-flex items-center gap-1.5 font-label text-label-md text-primary underline w-fit">
            Continue to Password Reset
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
          </Link>
        </div>

        <form id="fp-form" onSubmit={handleForgotPassword} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1.5">
            <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Email address or account identifier</span>
            <input id="fp-email" type="email" required placeholder="citizen@example.so" className="w-full rounded border border-outline-strong bg-surface px-3 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
          </label>

          <button type="submit" data-component-id="button-primary" data-component-type="button" data-component-variant="primary" className="w-full inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy transition-colors duration-state-change">
            <span data-design-text-token="label-lg">Send Reset Instructions</span>
          </button>
        </form>

        <div className="mt-gutter-lg pt-gutter-md border-t border-outline text-center">
          <Link href="/citizens/login" className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:underline">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
            <span>Back to Sign In</span>
          </Link>
        </div>
      </div>
    </main>

    <footer className="max-w-[460px] w-full mx-auto mt-gutter-lg text-center">
      <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">
        Somali Data Protection Authority · Data Protection Management System (DPMS) · Prototype View
      </p>
    </footer>
  </div>

  


</div>;
}
