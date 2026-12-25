"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import Link from "next/link";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin03bPasswordRecoveryValidationError() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
  <div className="min-h-[1024px] flex flex-col justify-between" data-stitch-vh="min-h-[1024px]===min-h-screen">
    <header className="bg-admin-light-primary text-admin-light-on-primary px-6 py-3 border-b border-admin-light-outline-variant">
      <div className="max-w-6xl mx-auto flex items-center gap-3">
        <div className="w-9 h-9 rounded-admin bg-admin-light-secondary flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-admin-light-on-secondary text-[20px]" aria-hidden="true">shield_lock</span>
        </div>
        <div>
          <p className="font-admin-headline text-admin-label-md tracking-wide uppercase text-admin-light-on-primary" data-design-text-token="label-md">Somali Data Protection Authority</p>
          <p className="font-admin-body text-admin-body-sm text-admin-light-primary-container" data-design-text-token="body-sm">DPMS — Internal Administration Portal</p>
        </div>
      </div>
    </header>

    <main className="flex-1 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md flex flex-col gap-admin-gutter-lg">
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-8 flex flex-col gap-admin-gutter-lg">
          <div className="flex flex-col gap-4">
            <span className="font-admin-label text-admin-label-sm uppercase tracking-wide text-admin-light-secondary" data-design-text-token="label-sm">Step 1 of 3 · Request Code</span>
            <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary" data-design-text-token="headline-lg">Password Recovery</h1>
            <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant" data-design-text-token="body-md">Enter your official DPA work email address to receive a recovery verification code.</p>

            <div className="rounded-admin border p-3.5 flex items-start gap-2.5 bg-admin-light-error-container border-admin-light-error text-admin-light-on-error-container" role="alert">
              <span className="material-symbols-outlined text-[18px] mt-0.5 shrink-0" aria-hidden="true">error</span>
              <p className="font-admin-body text-admin-body-sm" data-design-text-token="body-sm">{getAdminSourceText("03b_password_recovery_validation_error", 0)}</p>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-md text-admin-light-primary" data-design-text-token="label-md">Work Email</span>
              <input type="email" defaultValue={getAdminSourceText("03b_password_recovery_validation_error", 1)} aria-invalid="true" className="rounded-admin border-2 border-admin-light-error bg-admin-light-surface-container-lowest px-3 py-2.5 font-admin-body text-admin-body-md text-admin-light-on-surface focus:border-admin-light-error focus:ring-1 focus:ring-admin-light-error" />
              <span className="font-admin-body text-admin-body-sm text-admin-light-error" data-design-text-token="body-sm">External or personal email domains are not permitted for internal staff recovery.</span>
            </label>
            <button type="button" className="w-full py-2.5 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary hover:bg-admin-light-primary font-admin-label text-admin-label-lg" data-design-text-token="label-lg">Send Verification Code</button>
            <div className="pt-2 text-center">
              <Link href="/admin/login" className="font-admin-label text-admin-label-sm text-admin-light-secondary hover:underline" data-design-text-token="label-sm">Back to Staff Sign In</Link>
            </div>
          </div>
        </section>
      </div>
    </main>

    <footer className="px-6 py-4 text-center text-admin-light-on-surface-variant border-t border-admin-light-outline-variant bg-admin-light-surface-container-lowest">
      <p className="font-admin-body text-admin-body-sm" data-design-text-token="body-sm">Somali Data Protection Authority (DPA) · Internal Operations Portal</p>
    </footer>
  </div>


</div>; }
