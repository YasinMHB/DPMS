"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import Link from "next/link";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin01bStaffSignInValidationError() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-admin-light-surface-container-lowest/10 border border-admin-light-on-primary/20">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">verified_user</span>
          <span className="font-admin-label text-admin-label-sm" data-design-text-token="label-sm">Authorized Personnel Only</span>
        </div>
      </div>
    </header>

    <main className="flex-1 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md flex flex-col gap-admin-gutter-lg">
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-8 flex flex-col gap-admin-gutter-xl">
          <div className="flex flex-col gap-admin-gutter-xs">
            <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary" data-design-text-token="headline-lg">Internal Staff Sign In</h1>
            <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant" data-design-text-token="body-md">
              Sign in with your assigned DPA staff credentials to access operational case management and registry tools.
            </p>
          </div>

          
          <div className="rounded-admin border p-3.5 flex items-start gap-3 bg-admin-light-error-container border-admin-light-error text-admin-light-on-error-container" role="alert">
            <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">error</span>
            <div className="flex flex-col gap-0.5">
              <p className="font-admin-label text-admin-label-md" data-design-text-token="label-md">Invalid credentials</p>
              <p className="font-admin-body text-admin-body-sm" data-design-text-token="body-sm">The work email or password entered could not be verified. Check your details or contact your Super Admin.</p>
            </div>
          </div>

          <form className="flex flex-col gap-admin-gutter-lg">
            <label data-component-id="input-field-text" data-component-type="input-field" data-component-variant="text" className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-md text-admin-light-primary" data-design-text-token="label-md">Work Email or Staff ID</span>
              <input type="text" defaultValue={getAdminSourceText("01b_staff_sign_in_validation_error", 1)} placeholder="officer@dpa.gov.so" aria-invalid="true" className="w-full rounded-admin border-2 border-admin-light-error bg-admin-light-surface-container-lowest px-3 py-2.5 font-admin-body text-admin-body-md text-admin-light-on-surface focus:border-admin-light-error focus:ring-1 focus:ring-admin-light-error" />
              <span className="font-admin-body text-admin-body-sm text-admin-light-error" data-design-text-token="body-sm">{getAdminSourceText("01b_staff_sign_in_validation_error", 0)}</span>
            </label>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="staff-password-err" className="font-admin-label text-admin-label-md text-admin-light-primary" data-design-text-token="label-md">Password</label>
                <Link href="/admin/recovery" className="font-admin-label text-admin-label-sm text-admin-light-secondary hover:underline" data-design-text-token="label-sm">Forgot Password?</Link>
              </div>
              <div className="relative flex items-center">
                <input id="staff-password-err" type="password" defaultValue="••••••••" aria-invalid="true" className="w-full rounded-admin border-2 border-admin-light-error bg-admin-light-surface-container-lowest pl-3 pr-10 py-2.5 font-admin-body text-admin-body-md text-admin-light-on-surface focus:border-admin-light-error focus:ring-1 focus:ring-admin-light-error" />
                <span className="absolute right-3 text-admin-light-error flex items-center" aria-hidden="true">
                  <span className="material-symbols-outlined text-[18px]">error</span>
                </span>
              </div>
              <span className="font-admin-body text-admin-body-sm text-admin-light-error" data-design-text-token="body-sm">Password does not match our records. 2 attempts remaining before temporary lock.</span>
            </div>

            <button data-component-id="button-primary" data-component-type="button" data-component-variant="primary" type="submit" className="w-full inline-flex items-center justify-center gap-admin-gutter-sm px-4 py-2.5 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary hover:bg-admin-light-primary transition-colors duration-admin-state-change ease-state-change">
              <span className="font-admin-label text-admin-label-lg" data-design-text-token="label-lg">Sign In &amp; Continue to 2FA</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
            </button>
          </form>

          <div className="pt-4 border-t border-admin-light-outline-variant flex items-center justify-between gap-2 text-admin-light-on-surface-variant">
            <span className="font-admin-body text-admin-body-sm" data-design-text-token="body-sm">All sign-in attempts are recorded in the Audit Log.</span>
            <span className="font-admin-mono text-admin-mono-sm" data-design-text-token="mono-sm">DPMS v2.0</span>
          </div>
        </section>
      </div>
    </main>

    <footer className="px-6 py-4 text-center text-admin-light-on-surface-variant border-t border-admin-light-outline-variant bg-admin-light-surface-container-lowest">
      <p className="font-admin-body text-admin-body-sm" data-design-text-token="body-sm">
        Somali Data Protection Authority (DPA) · Internal Operations Portal · Mogadishu, Somalia
      </p>
    </footer>
  </div>


</div>; }
