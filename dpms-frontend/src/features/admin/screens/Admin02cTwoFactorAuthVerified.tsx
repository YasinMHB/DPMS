"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import Link from "next/link";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin02cTwoFactorAuthVerified() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
  <div className="min-h-[1024px] flex flex-col justify-between" data-stitch-vh="min-h-[1024px]===min-h-screen">
    <header className="bg-admin-light-primary text-admin-light-on-primary px-6 py-3 border-b border-admin-light-outline-variant">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-admin bg-admin-light-secondary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-admin-light-on-secondary text-[20px]" aria-hidden="true">shield_lock</span>
          </div>
          <div>
            <p className="font-admin-headline text-admin-label-md tracking-wide uppercase text-admin-light-on-primary" data-design-text-token="label-md">Somali Data Protection Authority</p>
            <p className="font-admin-body text-admin-body-sm text-admin-light-primary-container" data-design-text-token="body-sm">DPMS — Internal Administration Portal</p>
          </div>
        </div>
      </div>
    </header>

    <main className="flex-1 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md flex flex-col gap-admin-gutter-lg">
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-8 flex flex-col items-center text-center gap-admin-gutter-lg">
          <div className="w-14 h-14 rounded-full bg-admin-light-success-container text-admin-light-on-success-container flex items-center justify-center">
            <span className="material-symbols-outlined text-[28px]" aria-hidden="true">verified_user</span>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary" data-design-text-token="headline-lg">Identity Verified Successfully</h1>
            <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant" data-design-text-token="body-md">
              Two-factor authentication succeeded for <strong className="text-admin-light-primary">{getAdminSourceText("02c_two_factor_auth_verified", 0)}</strong>. Your role-scoped session is now active.
            </p>
          </div>

          <div className="w-full rounded-admin bg-admin-light-surface-container-low border border-admin-light-outline-variant p-3.5 text-left flex flex-col gap-1">
            <p className="font-admin-label text-admin-label-sm text-admin-light-primary" data-design-text-token="label-sm">Assigned Role: DPA Officer</p>
            <p className="font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant" data-design-text-token="mono-sm">Session ID: SES-2026-88412 · Logged in Audit Log</p>
          </div>

          <Link href="/admin/dashboard" className="w-full inline-flex items-center justify-center gap-admin-gutter-sm py-2.5 px-4 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary hover:bg-admin-light-primary font-admin-label text-admin-label-lg" data-design-text-token="label-lg">
            <span>Continue to Admin Dashboard</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
          </Link>
        </section>
      </div>
    </main>

    <footer className="px-6 py-4 text-center text-admin-light-on-surface-variant border-t border-admin-light-outline-variant bg-admin-light-surface-container-lowest">
      <p className="font-admin-body text-admin-body-sm" data-design-text-token="body-sm">Somali Data Protection Authority (DPA) · Internal Operations Portal</p>
    </footer>
  </div>


</div>; }
