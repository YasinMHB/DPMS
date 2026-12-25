"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { verifyCitizenCode } from "@/services/citizen.service";

export function AccountVerification() {
  const router = useRouter();
  const [resent, setResent] = useState(false);
  function handleVerification(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); const code = (document.getElementById("v-code") as HTMLInputElement | null)?.value ?? ""; router.push(verifyCitizenCode(code) ? "/citizens/verify-account?state=verified" : "/citizens/verify-account?state=invalid"); }
  return <div className={"citizens-portal " + "bg-surface-muted text-on-surface font-body antialiased"}>

  <div className="min-h-[1024px] flex flex-col justify-between py-gutter-xl px-gutter-md sm:px-gutter-lg" data-stitch-vh="min-h-[1024px]===min-h-screen">
    <main className="w-full max-w-[460px] mx-auto my-auto">
      <div className="bg-surface border border-outline rounded-md shadow-sm p-gutter-lg sm:p-gutter-xl">
        <header className="flex flex-col items-center text-center mb-gutter-lg pb-gutter-lg border-b border-outline">
          <div className="w-12 h-12 rounded bg-primary-container text-primary flex items-center justify-center mb-gutter-sm">
            <span className="material-symbols-outlined text-[26px]" aria-hidden="true">mark_email_read</span>
          </div>
          <p data-design-text-token="label-md" className="font-label text-label-md text-primary tracking-wide uppercase">Somali Data Protection Authority</p>
          <h1 data-design-text-token="headline-md" className="font-headline text-headline-md text-navy mt-1">Verify Your Account</h1>
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted mt-1 text-pretty">
            Enter the 6-digit verification code sent to <strong className="text-on-surface">halima.warsame@example.so</strong> (Sample).
          </p>
        </header>

        
        <div id="v-error" hidden role="alert" className="mb-gutter-md rounded p-3.5 border bg-error-container border-error/30 text-on-error-container flex items-start gap-2.5">
          <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">error</span>
          <div>
            <p data-design-text-token="label-lg" className="font-label text-label-lg">Verification code invalid or expired</p>
            <p data-design-text-token="body-sm" className="font-body text-body-sm mt-0.5">Please check the 6-digit code and try again, or request a new code.</p>
          </div>
        </div>

        
        <div id="v-success" hidden role="status" className="mb-gutter-md rounded p-4 border bg-success-container border-success/30 text-on-success-container flex flex-col items-center text-center gap-2">
          <span className="material-symbols-outlined text-[28px] text-success" aria-hidden="true">check_circle</span>
          <p data-design-text-token="title-md" className="font-headline text-title-md">Account Verified</p>
          <p data-design-text-token="body-sm" className="font-body text-body-sm">Your citizen account is now verified. You can enter the Citizens Portal.</p>
          <Link href="/citizens/dashboard" className="mt-2 inline-flex items-center gap-2 px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy">
            <span>Go to Citizens Dashboard</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
          </Link>
        </div>

        <form id="v-form" className="flex flex-col gap-gutter-md" onSubmit={handleVerification}>
          <label className="flex flex-col gap-1.5">
            <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Verification code</span>
            <input id="v-code" type="text" inputMode="numeric" maxLength={6} placeholder="000000" className="w-full rounded border border-outline-strong bg-surface px-4 py-3 font-mono text-title-lg text-center tracking-widest text-navy placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 tabular-nums" />
          </label>

          <button type="submit" data-component-id="button-primary" data-component-type="button" data-component-variant="primary" className="w-full inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy transition-colors duration-state-change">
            <span data-design-text-token="label-lg">Verify Account</span>
          </button>
        </form>

        <div className="mt-gutter-lg pt-gutter-md border-t border-outline flex flex-wrap items-center justify-between gap-2">
          <button id="resend-btn" type="button" className="font-label text-label-md text-primary hover:underline" onClick={() => setResent(true)}>Resend verification code</button>
          <Link href="/citizens/register" className="font-label text-label-md text-on-surface-muted hover:text-navy">Change contact information</Link>
        </div>
        <p id="resend-note" hidden={!resent} data-design-text-token="body-sm" className="mt-2 font-body text-body-sm text-success text-center">A new verification code has been sent (Prototype).</p>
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
