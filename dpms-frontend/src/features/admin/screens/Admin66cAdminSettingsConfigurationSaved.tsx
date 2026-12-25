"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import Link from "next/link";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin66cAdminSettingsConfigurationSaved() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
          <div className="min-w-0"><p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("66c_admin_settings_configuration_saved", 0)}</p><p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate">Super Admin</p></div>
        </div>
      </div>
    </aside>

    <div className="flex-1 flex flex-col min-w-0">
      <header className="min-h-16 py-2 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
          <span>Admin Portal</span><span aria-hidden="true">/</span><span className="font-admin-label text-admin-label-md text-admin-light-primary">Configuration Saved</span>
        </div>
      </header>

      <main className="flex-1 p-admin-page-margin flex items-center justify-center max-w-[1440px] w-full mx-auto">
        <section className="w-full max-w-lg bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-8 flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 rounded-full bg-admin-light-success-container text-admin-light-on-success-container flex items-center justify-center">
            <span className="material-symbols-outlined text-[28px]" aria-hidden="true">check_circle</span>
          </div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary" data-design-text-token="headline-lg">System Settings Updated Successfully</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant" data-design-text-token="body-md">
            Your administrative workflow configuration changes have been applied and recorded in the immutable Audit Log.
          </p>
          <div className="w-full rounded-admin bg-admin-light-surface-container-low border border-admin-light-outline-variant p-4 text-left flex flex-col gap-1 font-admin-body text-admin-body-sm">
            <p><strong className="text-admin-light-primary">Updated By:</strong>{getAdminSourceText("66c_admin_settings_configuration_saved", 1)}</p>
            <p><strong className="text-admin-light-primary">Audit Reference:</strong> <span className="font-admin-mono text-admin-mono-sm">AUD-2026-9985</span></p>
          </div>
          <div className="w-full flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/admin/settings" className="px-4 py-2.5 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary hover:bg-admin-light-primary font-admin-label text-admin-label-md">Return to Admin Settings</Link>
            <Link href="/admin/audit" className="px-4 py-2.5 rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest text-admin-light-primary hover:bg-admin-light-surface-container font-admin-label text-admin-label-md">View Audit Log Entry</Link>
          </div>
        </section>
      </main>
    </div>
  </div>


</div>; }
