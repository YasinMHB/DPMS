"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";
import Link from "next/link";
import { resetCitizenPassword } from "@/services/citizen.service";

export function PasswordReset() {
  
  const [resetSuccess, setResetSuccess] = useState(false);
  const [resetError, setResetError] = useState("");
  function handleResetPassword(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); const code = (document.getElementById("pr-code") as HTMLInputElement | null)?.value ?? ""; const password = (document.getElementById("pr-new") as HTMLInputElement | null)?.value ?? ""; const confirm = (document.getElementById("pr-confirm") as HTMLInputElement | null)?.value ?? ""; if (password.length < 8) { setResetError("Password must be at least 8 characters long."); return; } if (password !== confirm) { setResetError("Passwords do not match. Please check both fields."); return; } if (resetCitizenPassword(code, password)) setResetSuccess(true); else setResetError("The verification code is incorrect or expired."); }
  return <div className={"citizens-portal " + "bg-surface-muted text-on-surface font-body antialiased"}>

  <div className="min-h-[1024px] flex flex-col justify-between py-gutter-xl px-gutter-md sm:px-gutter-lg" data-stitch-vh="min-h-[1024px]===min-h-screen">
    <main className="w-full max-w-[460px] mx-auto my-auto">
      <div className="bg-surface border border-outline rounded-md shadow-sm p-gutter-lg sm:p-gutter-xl">
        <header className="flex flex-col items-center text-center mb-gutter-lg pb-gutter-lg border-b border-outline">
          <div className="w-12 h-12 rounded bg-navy text-on-navy flex items-center justify-center mb-gutter-sm">
            <span className="material-symbols-outlined text-[26px]" aria-hidden="true">key</span>
          </div>
          <p data-design-text-token="label-md" className="font-label text-label-md text-primary tracking-wide uppercase">Somali Data Protection Authority</p>
          <h1 data-design-text-token="headline-md" className="font-headline text-headline-md text-navy mt-1">Reset Your Password</h1>
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted mt-1 text-pretty">
            Choose a new password for your Citizens Portal account.
          </p>
        </header>

        
        <div id="pr-error" hidden={!resetError} role="alert" className="mb-gutter-md rounded p-3.5 border bg-error-container border-error/30 text-on-error-container flex items-start gap-2.5">
          <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">error</span>
          <p id="pr-error-msg" data-design-text-token="body-sm" className="font-body text-body-sm">{resetError}</p>
        </div>

        
        <div id="pr-success" hidden={!resetSuccess} role="status" className="mb-gutter-md rounded p-4 border bg-success-container border-success/30 text-on-success-container flex flex-col items-center text-center gap-2">
          <span className="material-symbols-outlined text-[28px] text-success" aria-hidden="true">check_circle</span>
          <p data-design-text-token="title-md" className="font-headline text-title-md">Password Updated</p>
          <p data-design-text-token="body-sm" className="font-body text-body-sm">Your password has been reset. You can now sign in with your new password.</p>
          <Link href="/citizens/login" className="mt-2 inline-flex items-center gap-2 px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy">
            <span>Return to Sign In</span>
          </Link>
        </div>

        <form id="pr-form" hidden={resetSuccess} onSubmit={handleResetPassword} className="flex flex-col gap-gutter-md"><label className="flex flex-col gap-1.5"><span className="font-label text-label-md text-on-surface">Verification code</span><input id="pr-code" type="text" required inputMode="numeric" maxLength={6} placeholder="Enter your 6-digit verification code" className="w-full rounded border border-outline-strong bg-surface px-3 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" /></label>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="pr-new" data-design-text-token="label-md" className="font-label text-label-md text-on-surface">New password</label>
            <input id="pr-new" type="password" required autoComplete="new-password" placeholder="Enter new password" className="w-full rounded border border-outline-strong bg-surface px-3 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Use at least 8 characters including letters, numbers, and a symbol.</p>
          </div>

          <label className="flex flex-col gap-1.5">
            <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Confirm new password</span>
            <input id="pr-confirm" type="password" required autoComplete="new-password" placeholder="Re-enter new password" className="w-full rounded border border-outline-strong bg-surface px-3 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
          </label>

          <button type="submit" data-component-id="button-primary" data-component-type="button" data-component-variant="primary" className="w-full inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy transition-colors duration-state-change">
            <span data-design-text-token="label-lg">Reset Password</span>
          </button>
        </form>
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
