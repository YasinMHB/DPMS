"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin08OrganizationRecordAmendments() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
          <div className="w-8 h-8 rounded-full bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center font-admin-label text-admin-label-sm shrink-0">HW</div>
          <div className="min-w-0">
            <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("08_organization_record_amendments", 0)}</p>
            <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate">DPA Officer</p>
          </div>
        </div>
      </div>
    </aside>

    <div className="flex-1 flex flex-col min-w-0">
      <header className="min-h-16 py-2 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
          <span>Organizations</span>
          <span aria-hidden="true">/</span>
          <span className="font-admin-label text-admin-label-md text-admin-light-primary">Amendment Review · AMD-2026-0024</span>
        </div>
        <span className="px-2.5 py-1 rounded-admin bg-admin-light-surface-container text-admin-light-primary font-admin-label text-admin-label-sm">Controlled Identifier Policy Active</span>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">Organization Record Amendment Review</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant">
            Review requested changes to registered organization details. Official registration identifiers cannot be modified without verified supporting evidence and DPA authorization.
          </p>
        </div>

        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4">
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-admin-light-outline-variant pb-3">
            <div>
              <p className="font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant">{getAdminSourceText("08_organization_record_amendments", 1)}</p>
              <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">Dahabshiil Bank International — Legal Name &amp; License Update</h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-admin-light-secondary-container text-admin-light-on-secondary-container font-admin-label text-admin-label-sm">Under Review</span>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-admin bg-admin-light-surface-container-low border border-admin-light-outline-variant">
              <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Original Value (Preserved)</p>
              <p className="font-admin-body text-admin-body-md text-admin-light-primary mt-1">Trading Name: Dahabshiil Money Transfer</p>
              <p className="font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant mt-1">License: LIC-CBS-2022-0104</p>
            </div>
            <div className="p-4 rounded-admin bg-admin-light-primary-container/50 border border-admin-light-secondary">
              <p className="font-admin-label text-admin-label-sm text-admin-light-secondary">Proposed Value</p>
              <p className="font-admin-body text-admin-body-md text-admin-light-primary mt-1">Trading Name: Dahabshiil Bank International</p>
              <p className="font-admin-mono text-admin-mono-sm text-admin-light-primary mt-1">License: LIC-CBS-2026-0488</p>
            </div>
          </div>

          <div className="p-3.5 rounded-admin border border-admin-light-outline-variant flex flex-wrap items-center justify-between gap-2">
            <span className="font-admin-body text-admin-body-sm text-admin-light-primary">Supporting Evidence: <strong className="font-admin-mono text-admin-mono-sm">central_bank_renewal_2026.pdf</strong></span>
            <button type="button" className="px-3 py-1 rounded-admin border border-admin-light-outline-variant font-admin-label text-admin-label-sm text-admin-light-secondary">Preview Document</button>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-admin-label text-admin-label-sm text-admin-light-primary">Decision Comments</span>
            <textarea rows={2} placeholder="Record amendment review comments..." className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm"></textarea>
          </label>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-admin-light-outline-variant">
            <button type="button" className="px-3.5 py-2 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm">Request Clarification</button>
            <button type="button" className="px-3.5 py-2 rounded-admin bg-admin-light-error text-admin-light-on-error font-admin-label text-admin-label-sm">Reject Amendment</button>
            <button type="button" className="px-3.5 py-2 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-sm">Approve Amendment</button>
          </div>
        </section>
      </main>
    </div>
  </div>


</div>; }
