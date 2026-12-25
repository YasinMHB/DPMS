"use client";
import { AdminSignInHeader } from "@/features/auth/PortalBrandHeader";
/* eslint @next/next/no-html-link-for-pages: off */
import Link from "next/link";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin01InternalStaffSignIn() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
  <div className="min-h-[1024px] flex flex-col justify-between" data-stitch-vh="min-h-[1024px]===min-h-screen">
    
    <AdminSignInHeader />

    
    <main className="flex-1 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md flex flex-col gap-admin-gutter-lg">
        
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-8 flex flex-col gap-admin-gutter-xl">
          <div className="flex flex-col gap-admin-gutter-xs">
            <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary" data-design-text-token="headline-lg">Internal Staff Sign In</h1>
            <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant" data-design-text-token="body-md">
              Sign in with your assigned DPA staff credentials to access operational case management and registry tools.
            </p>
          </div>

          <form className="flex flex-col gap-admin-gutter-lg">
            
            <label data-component-id="input-field-text" data-component-type="input-field" data-component-variant="text" className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-md text-admin-light-primary" data-design-text-token="label-md">Work Email or Staff ID</span>
              <input type="text" defaultValue={getAdminSourceText("01_internal_staff_sign_in", 0)} placeholder="officer@dpa.gov.so" className="w-full rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest px-3 py-2.5 font-admin-body text-admin-body-md text-admin-light-on-surface placeholder:text-admin-light-on-surface-variant focus:border-admin-light-secondary focus:ring-1 focus:ring-admin-light-secondary" />
            </label>

            
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="staff-password" className="font-admin-label text-admin-label-md text-admin-light-primary" data-design-text-token="label-md">Password</label>
                <Link href="/admin/recovery" className="font-admin-label text-admin-label-sm text-admin-light-secondary hover:underline" data-design-text-token="label-sm">Forgot Password?</Link>
              </div>
              <div className="relative flex items-center">
                <input id="staff-password" type="password" defaultValue="••••••••••••" autoComplete="current-password" className="w-full rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest pl-3 pr-10 py-2.5 font-admin-body text-admin-body-md text-admin-light-on-surface focus:border-admin-light-secondary focus:ring-1 focus:ring-admin-light-secondary" />
                <button type="button" aria-label="Show password" className="absolute right-2.5 text-admin-light-on-surface-variant hover:text-admin-light-primary p-1">
                  <span id="pw-toggle-icon" className="material-symbols-outlined text-[18px]">visibility</span>
                </button>
              </div>
            </div>

            
            <div className="rounded-admin bg-admin-light-primary-container border border-admin-light-outline-variant p-3 flex items-start gap-2.5">
              <span className="material-symbols-outlined text-admin-light-on-primary-container text-[18px] shrink-0 mt-0.5" aria-hidden="true">security</span>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-primary-container" data-design-text-token="body-sm">
                Two-factor authentication verification is required after credential check before session access is granted.
              </p>
            </div>

            
            <button data-component-id="button-primary" data-component-type="button" data-component-variant="primary" type="submit" className="w-full inline-flex items-center justify-center gap-admin-gutter-sm px-4 py-2.5 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary hover:bg-admin-light-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-light-secondary transition-colors duration-admin-state-change ease-state-change">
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
      <Link href="/" className="font-admin-label text-admin-label-sm text-admin-light-secondary hover:underline">Public Website</Link>
    </footer>
  </div>


</div>; }
