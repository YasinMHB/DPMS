"use client";
/* eslint @next/next/no-html-link-for-pages: off */
export function Admin03dPasswordRecoverySetNewPassword() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
            <span className="font-admin-label text-admin-label-sm uppercase tracking-wide text-admin-light-secondary" data-design-text-token="label-sm">Step 3 of 3 · New Credentials</span>
            <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary" data-design-text-token="headline-lg">Set New Password</h1>
            <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant" data-design-text-token="body-md">Choose a strong password for your DPA staff account.</p>
            <label className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-md text-admin-light-primary" data-design-text-token="label-md">New Password</span>
              <input type="password" defaultValue="••••••••••••" className="rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest px-3 py-2.5 font-admin-body text-admin-body-md text-admin-light-on-surface focus:border-admin-light-secondary focus:ring-1 focus:ring-admin-light-secondary" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-md text-admin-light-primary" data-design-text-token="label-md">Confirm New Password</span>
              <input type="password" defaultValue="••••••••••••" className="rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest px-3 py-2.5 font-admin-body text-admin-body-md text-admin-light-on-surface focus:border-admin-light-secondary focus:ring-1 focus:ring-admin-light-secondary" />
            </label>
            <div className="rounded-admin bg-admin-light-surface-container-low border border-admin-light-outline-variant p-3 text-admin-body-sm text-admin-light-on-surface-variant">
              <p className="font-admin-body text-admin-body-sm" data-design-text-token="body-sm">Minimum 12 characters with uppercase, lowercase, number, and special symbol.</p>
            </div>
            <button type="button" className="w-full py-2.5 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary hover:bg-admin-light-primary font-admin-label text-admin-label-lg" data-design-text-token="label-lg">Reset Password</button>
          </div>
        </section>
      </div>
    </main>

    <footer className="px-6 py-4 text-center text-admin-light-on-surface-variant border-t border-admin-light-outline-variant bg-admin-light-surface-container-lowest">
      <p className="font-admin-body text-admin-body-sm" data-design-text-token="body-sm">Somali Data Protection Authority (DPA) · Internal Operations Portal</p>
    </footer>
  </div>


</div>; }
