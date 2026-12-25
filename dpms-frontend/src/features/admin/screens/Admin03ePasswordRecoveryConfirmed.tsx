"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import Link from "next/link";
export function Admin03ePasswordRecoveryConfirmed() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-8 flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-full bg-admin-light-success-container text-admin-light-on-success-container flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">check_circle</span>
          </div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary" data-design-text-token="headline-lg">Password Reset Confirmed</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant" data-design-text-token="body-md">
            Your staff password has been updated. This event has been recorded in the Audit Log.
          </p>
          <Link href="/admin/login" className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary hover:bg-admin-light-primary font-admin-label text-admin-label-lg" data-design-text-token="label-lg">Return to Staff Sign In</Link>
        </section>
      </div>
    </main>

    <footer className="px-6 py-4 text-center text-admin-light-on-surface-variant border-t border-admin-light-outline-variant bg-admin-light-surface-container-lowest">
      <p className="font-admin-body text-admin-body-sm" data-design-text-token="body-sm">Somali Data Protection Authority (DPA) · Internal Operations Portal</p>
    </footer>
  </div>


</div>; }
