"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import Link from "next/link";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin61cCreateStaffUserValidationError() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
          <div className="min-w-0"><p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("61c_create_staff_user_validation_error", 0)}</p><p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate">Super Admin</p></div>
        </div>
      </div>
    </aside>

    <div className="flex-1 flex flex-col min-w-0">
      <header className="min-h-16 py-2 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
          <span>Users &amp; Role Permissions</span><span aria-hidden="true">/</span><span className="font-admin-label text-admin-label-md text-admin-light-primary">Create Internal Staff User</span>
        </div>
        <span className="px-2.5 py-1 rounded-admin bg-admin-light-primary-container text-admin-light-on-primary-container font-admin-label text-admin-label-sm">Restricted: Super Admin Only</span>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary" data-design-text-token="headline-lg">Create Internal Staff User</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant" data-design-text-token="body-md">
            Provision an individual DPA staff account. Shared or generic operational accounts are prohibited.
          </p>
        </div>

        <div className="max-w-2xl rounded-admin border p-3.5 flex items-start gap-2.5 bg-admin-light-error-container border-admin-light-error text-admin-light-on-error-container" role="alert">
          <span className="material-symbols-outlined text-[18px] mt-0.5 shrink-0" aria-hidden="true">error</span>
          <p className="font-admin-body text-admin-body-sm">Staff account could not be created. Correct the highlighted validation errors below.</p>
        </div>

        <section className="max-w-2xl bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-6 flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-sm text-admin-light-primary">Full Name</span>
              <input type="text" defaultValue="" placeholder="Enter staff full name" aria-invalid="true" className="rounded-admin border-2 border-admin-light-error px-3 py-2 font-admin-body text-admin-body-sm" />
              <span className="font-admin-body text-admin-body-sm text-admin-light-error">Individual staff member&#39;s full legal name is required.</span>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-sm text-admin-light-primary">Official Work Email</span>
              <input type="email" defaultValue={getAdminSourceText("61c_create_staff_user_validation_error", 2)} aria-invalid="true" className="rounded-admin border-2 border-admin-light-error px-3 py-2 font-admin-mono text-admin-mono-sm" />
              <span className="font-admin-body text-admin-body-sm text-admin-light-error">{getAdminSourceText("61c_create_staff_user_validation_error", 1)}</span>
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-sm text-admin-light-primary">Role Family</span>
              <select className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm">
                <option>DPA Officer</option>
                <option>Admin</option>
                <option>Super Admin</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-sm text-admin-light-primary">Assigned Department / Queue</span>
              <select className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm">
                <option>Compliance &amp; Inspections</option>
              </select>
            </label>
          </div>
          <label className="flex items-start gap-2.5 p-3 rounded-admin bg-admin-light-surface-container-low border border-admin-light-outline-variant">
            <input type="checkbox" defaultChecked className="mt-0.5 rounded-admin border-admin-light-outline text-admin-light-secondary" />
            <span className="font-admin-body text-admin-body-sm text-admin-light-on-surface">Require mandatory Two-Factor Authentication (2FA) on first sign-in and record provisioning in the Audit Log.</span>
          </label>
          <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-admin-light-outline-variant">
            <Link href="/admin/users" className="px-4 py-2 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-md hover:bg-admin-light-surface-container">Cancel</Link>
            <button type="button" className="px-4 py-2 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary hover:bg-admin-light-primary font-admin-label text-admin-label-md">Create Staff Account</button>
          </div>
        </section>
      </main>
    </div>
  </div>


</div>; }
