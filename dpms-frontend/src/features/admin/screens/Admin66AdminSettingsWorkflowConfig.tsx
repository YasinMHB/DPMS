"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import Link from "next/link";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin66AdminSettingsWorkflowConfig() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center font-admin-label text-admin-label-sm shrink-0">AH</div>
            <div className="min-w-0">
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("66_admin_settings_workflow_config", 0)}</p>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate">Super Admin</p>
            </div>
          </div>
          <button type="button" aria-label="Sign Out" className="p-1.5 rounded-admin text-admin-light-on-surface-variant hover:bg-admin-light-surface-container hover:text-admin-light-error">
            <span className="material-symbols-outlined text-[18px]">logout</span>
          </button>
        </div>
      </div>
    </aside>

    
    <div className="flex-1 flex flex-col min-w-0">
      <header className="min-h-16 py-2 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
          <span>Admin Portal</span>
          <span aria-hidden="true">/</span>
          <span className="font-admin-label text-admin-label-md text-admin-light-primary">Settings &amp; Workflow Configuration</span>
        </div>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">Admin Settings &amp; Workflow Configuration</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant">
            Personal account settings are separated from system-wide administrative configuration. Unapproved workflow rules are marked Pending DPA Confirmation.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-admin-gutter-lg">
          
          <section className="xl:col-span-5 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4">
            <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary border-b border-admin-light-outline-variant pb-2">Personal Account Settings</h2>
            <div className="flex flex-col gap-3 text-admin-body-sm">
              <div className="flex items-center justify-between py-1">
                <span className="text-admin-light-on-surface-variant">Signed-in Officer</span>
                <span className="font-admin-label text-admin-light-primary">{getAdminSourceText("66_admin_settings_workflow_config", 1)}</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-admin-light-on-surface-variant">Two-Factor Authentication</span>
                <span className="px-2 py-0.5 rounded-full bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Enabled</span>
              </div>
              <button type="button" className="mt-2 px-3 py-2 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Update Password &amp; Preferences</button>
            </div>
          </section>

          
          <section className="xl:col-span-7 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4">
            <header className="flex items-center justify-between border-b border-admin-light-outline-variant pb-2">
              <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">System Workflow Configuration (Authorized Admin)</h2>
            </header>
            <div className="divide-y divide-admin-light-outline-variant text-admin-body-sm">
              <div className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-admin-label text-admin-light-primary">Organization Registration &amp; Approval</p>
                  <p className="text-admin-light-on-surface-variant">6-section baseline review · Immutable submission snapshot</p>
                </div>
                <span className="px-2 py-0.5 rounded-admin bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Approved Policy</span>
              </div>
              <div className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-admin-label text-admin-light-primary">Certificate Issuance Decision Logic</p>
                  <p className="text-admin-light-on-surface-variant">3 ordered conditions · 8-combination decision table</p>
                </div>
                <span className="px-2 py-0.5 rounded-admin bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Approved Policy</span>
              </div>
              <div className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-admin-label text-admin-light-primary">DPA Request Due Dates &amp; Escalation Rules</p>
                  <p className="text-admin-light-on-surface-variant">Configurable response windows and escalation destinations</p>
                </div>
                <span className="px-2 py-0.5 rounded-admin bg-admin-light-warning-container text-admin-light-on-warning-container font-admin-label text-admin-label-sm">Pending DPA Confirmation</span>
              </div>
              <div className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-admin-label text-admin-light-primary">Reference Data &amp; Notification Templates</p>
                  <p className="text-admin-light-on-surface-variant">Organization types, sectors, complaint/breach categories, email/portal copy</p>
                </div>
                <Link href="/admin/settings" className="font-admin-label text-admin-light-secondary hover:underline">Manage Lists →</Link>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  </div>


</div>; }
