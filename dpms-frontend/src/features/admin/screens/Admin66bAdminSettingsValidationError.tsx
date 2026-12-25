"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin66bAdminSettingsValidationError() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
  <div className="min-h-[1024px] flex" data-stitch-vh="min-h-[1024px]===min-h-screen">
    <aside className="w-[260px] shrink-0 min-h-[1024px] bg-admin-light-surface-container-lowest border-r border-admin-light-outline-variant hidden lg:flex flex-col justify-between" data-stitch-vh="min-h-[1024px]===min-h-screen">
      <div>
        <div className="px-4 py-4 border-b border-admin-light-outline-variant flex items-center gap-3">
          <div className="w-9 h-9 rounded-admin bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">shield</span>
          </div>
          <div className="min-w-0">
            <p className="font-admin-headline text-admin-label-md text-admin-light-primary truncate">SOMALI DPA</p>
            <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate">DPMS · Admin Portal</p>
          </div>
        </div>
        <AdminNavigation />
      </div>
      <div className="p-3 border-t border-admin-light-outline-variant bg-admin-light-surface-container-low">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="w-8 h-8 rounded-full bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center font-admin-label text-admin-label-sm shrink-0">AH</div>
          <div className="min-w-0"><p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("66b_admin_settings_validation_error", 0)}</p><p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate">Super Admin</p></div>
        </div>
      </div>
    </aside>

    <div className="flex-1 flex flex-col min-w-0">
      <header className="min-h-16 py-2 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
          <span>Admin Portal</span><span aria-hidden="true">/</span><span className="font-admin-label text-admin-label-md text-admin-light-primary">Settings &amp; Workflow Configuration</span>
        </div>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary" data-design-text-token="headline-lg">Admin Settings &amp; Workflow Configuration</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant" data-design-text-token="body-md">
            Personal account settings are separated from system-wide administrative configuration.
          </p>
        </div>

        <div className="rounded-admin border p-3.5 flex items-start gap-2.5 bg-admin-light-error-container border-admin-light-error text-admin-light-on-error-container" role="alert">
          <span className="material-symbols-outlined text-[18px] mt-0.5 shrink-0" aria-hidden="true">error</span>
          <p className="font-admin-body text-admin-body-sm">Configuration changes could not be saved. Review the highlighted validation errors below.</p>
        </div>

        <section className="max-w-3xl bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-6 flex flex-col gap-4">
          <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary border-b border-admin-light-outline-variant pb-2">System Workflow Configuration (Authorized Admin)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-sm text-admin-light-primary">DPA Request Response Window (Days)</span>
              <input type="number" defaultValue={getAdminSourceText("66b_admin_settings_validation_error", 1)} aria-invalid="true" className="rounded-admin border-2 border-admin-light-error px-3 py-2 font-admin-mono text-admin-mono-sm" />
              <span className="font-admin-body text-admin-body-sm text-admin-light-error">Response window must be at least 1 business day.</span>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-sm text-admin-light-primary">Audit Log Retention (Years)</span>
              <input type="number" defaultValue={getAdminSourceText("66b_admin_settings_validation_error", 2)} aria-invalid="true" className="rounded-admin border-2 border-admin-light-error px-3 py-2 font-admin-mono text-admin-mono-sm" />
              <span className="font-admin-body text-admin-body-sm text-admin-light-error">Minimum statutory audit retention is 5 years.</span>
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-admin-light-outline-variant">
            <button type="button" className="px-4 py-2 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary hover:bg-admin-light-primary font-admin-label text-admin-label-md">Save Configuration</button>
          </div>
        </section>
      </main>
    </div>
  </div>


</div>; }
