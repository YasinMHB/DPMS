"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin33ComplaintResolutionAndClosure() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
          <div className="min-w-0">
            <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("33_complaint_resolution_and_closure", 0)}</p>
            <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate">Super Admin</p>
          </div>
        </div>
      </div>
    </aside>

    <div className="flex-1 flex flex-col min-w-0">
      <header className="min-h-16 py-2 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
          <span>Complaints</span>
          <span aria-hidden="true">/</span>
          <span className="font-admin-mono text-admin-mono-md text-admin-light-primary">{getAdminSourceText("33_complaint_resolution_and_closure", 1)}</span>
          <span aria-hidden="true">/</span>
          <span className="font-admin-label text-admin-label-md text-admin-light-primary">Resolution &amp; Closure</span>
        </div>
        <span className="px-2.5 py-1 rounded-admin bg-admin-light-primary-container text-admin-light-on-primary-container font-admin-label text-admin-label-sm">Authorized Closure Only</span>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">Complaint Resolution &amp; Authorized Closure</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant">
            Record the final operational outcome, corrective actions, and citizen feedback summary for <strong className="text-admin-light-primary">{getAdminSourceText("33_complaint_resolution_and_closure", 2)}</strong> (Benadir Microfinance Ltd.).
          </p>
        </div>

        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-6 flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-sm text-admin-light-primary">Recorded Outcome</span>
              <select className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm">
                <option>Resolved — Corrective Action Completed</option>
                <option>Resolved — Organization Explanation Accepted</option>
                <option>Closed — Insufficient Evidence</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-sm text-admin-light-primary">Related Corrective Action</span>
              <input type="text" readOnly defaultValue={getAdminSourceText("33_complaint_resolution_and_closure", 6)} className="rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-low px-3 py-2 font-admin-mono text-admin-mono-sm" />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-admin-label text-admin-label-sm text-admin-light-primary">Resolution Summary (Internal Record)</span>
            <textarea rows={3} className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm">Organization confirmed removal of exposed customer CSV archive and submitted verified access-control evidence.</textarea>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-admin-label text-admin-label-sm text-admin-light-primary">Citizen Feedback Summary (Subject to Disclosure Rules)</span>
            <textarea rows={2} className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm">{getAdminSourceText("33_complaint_resolution_and_closure", 3)}</textarea>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 rounded-admin bg-admin-light-surface-container-low border border-admin-light-outline-variant text-admin-body-sm">
            <div><span className="text-admin-light-on-surface-variant">Authorized Decision Maker:</span> <strong className="text-admin-light-primary">{getAdminSourceText("33_complaint_resolution_and_closure", 4)}</strong></div>
            <div><span className="text-admin-light-on-surface-variant">Closure Date:</span> <strong className="font-admin-mono text-admin-mono-sm text-admin-light-primary">{getAdminSourceText("33_complaint_resolution_and_closure", 5)}</strong></div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-admin-light-outline-variant">
            <button type="button" className="px-4 py-2 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-md">Cancel</button>
            <button type="button" className="px-4 py-2 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-md hover:bg-admin-light-primary">Confirm &amp; Close Complaint</button>
          </div>
        </section>
      </main>
    </div>
  </div>


</div>; }
