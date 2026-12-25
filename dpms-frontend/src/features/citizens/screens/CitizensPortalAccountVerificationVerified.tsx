"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";

export function CitizensPortalAccountVerificationVerified() {
  
  
  return <div className={"citizens-portal " + "bg-surface-muted text-on-surface font-body antialiased"}>

  <div className="min-h-[1024px] flex flex-col justify-between py-gutter-xl px-gutter-md sm:px-gutter-lg" data-stitch-vh="min-h-[1024px]===min-h-screen">
    <main className="w-full max-w-[460px] mx-auto my-auto">
      <div className="bg-surface border border-outline rounded-md shadow-sm p-gutter-lg sm:p-gutter-xl">
        <header className="flex flex-col items-center text-center mb-gutter-lg pb-gutter-lg border-b border-outline">
          <div className="w-12 h-12 rounded bg-success-container text-success flex items-center justify-center mb-gutter-sm">
            <span className="material-symbols-outlined text-[26px]" aria-hidden="true">verified_user</span>
          </div>
          <p data-design-text-token="label-md" className="font-label text-label-md text-primary tracking-wide uppercase">Somali Data Protection Authority</p>
          <h1 data-design-text-token="headline-md" className="font-headline text-headline-md text-navy mt-1">Verification Complete</h1>
        </header>

        <div role="status" className="rounded p-5 border bg-success-container border-success/30 text-on-success-container flex flex-col items-center text-center gap-2">
          <span className="material-symbols-outlined text-[32px] text-success" aria-hidden="true">check_circle</span>
          <p data-design-text-token="title-md" className="font-headline text-title-md">Account Verified</p>
          <p data-design-text-token="body-sm" className="font-body text-body-sm">Your citizen account is now verified. You can enter the Citizens Portal.</p>
          <Link href="/citizens/dashboard" className="mt-3 inline-flex items-center gap-2 px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy transition-colors duration-state-change">
            <span data-design-text-token="label-lg">Go to Citizens Dashboard</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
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
