"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { getAdminSourceText } from "@/services/admin.service";
export function Admin02TwoFactorAuthentication() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
  <div className="min-h-[1024px] flex flex-col justify-between" data-stitch-vh="min-h-[1024px]===min-h-screen">
    <header className="bg-admin-light-primary text-admin-light-on-primary px-6 py-3 border-b border-admin-light-outline-variant">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-admin bg-admin-light-secondary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-admin-light-on-secondary text-[20px]" aria-hidden="true">shield_lock</span>
          </div>
          <div>
            <p className="font-admin-headline text-admin-label-md tracking-wide uppercase text-admin-light-on-primary">Somali Data Protection Authority</p>
            <p className="font-admin-body text-admin-body-sm text-admin-light-primary-container">DPMS — Internal Administration Portal</p>
          </div>
        </div>
      </div>
    </header>

    <main className="flex-1 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md flex flex-col gap-admin-gutter-lg">
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-8 flex flex-col gap-admin-gutter-xl">
          <div className="flex flex-col gap-1">
            <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">Two-Factor Authentication</h1>
            <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant">
              Enter the 6-digit verification code sent to <strong className="text-admin-light-primary">{getAdminSourceText("02_two_factor_authentication", 0)}</strong> to complete sign-in.
            </p>
          </div>

          <form className="flex flex-col gap-admin-gutter-lg">
            <label className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-md text-admin-light-primary">6-Digit Verification Code</span>
              <input type="text" inputMode="numeric" maxLength={6} defaultValue="482910" placeholder="000000" className="w-full rounded-admin border border-admin-light-outline-variant px-4 py-3 font-admin-mono text-admin-headline-md tracking-widest text-center text-admin-light-primary focus:border-admin-light-secondary focus:ring-1 focus:ring-admin-light-secondary" />
            </label>

            <button type="submit" className="w-full py-2.5 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-lg hover:bg-admin-light-primary">Verify &amp; Open Admin Dashboard</button>

            <div className="flex flex-wrap items-center justify-between gap-2 text-admin-body-sm">
              <button type="button" className="font-admin-label text-admin-light-secondary hover:underline">Resend Verification Code</button>
              <button type="button" className="font-admin-label text-admin-light-on-surface-variant hover:underline">Use Alternative Method</button>
            </div>
          </form>
        </section>
      </div>
    </main>

    <footer className="px-6 py-4 text-center text-admin-light-on-surface-variant border-t border-admin-light-outline-variant bg-admin-light-surface-container-lowest">
      <p className="font-admin-body text-admin-body-sm">Somali Data Protection Authority (DPA) · Internal Operations Portal</p>
    </footer>
  </div>


</div>; }
