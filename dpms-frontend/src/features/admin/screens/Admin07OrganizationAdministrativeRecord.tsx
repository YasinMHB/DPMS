"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin07OrganizationAdministrativeRecord() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
            <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("07_organization_administrative_record", 0)}</p>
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
          <span className="font-admin-label text-admin-label-md text-admin-light-primary">Dahabshiil Bank International</span>
        </div>
        <button type="button" className="px-3 py-1.5 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Review Amendments</button>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">Dahabshiil Bank International</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Approved</span>
            </div>
            <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant mt-1">
              Reg # <span className="font-admin-mono text-admin-mono-sm text-admin-light-primary">REG-SO-2018-0412</span>{getAdminSourceText("07_organization_administrative_record", 1)}</p>
          </div>
        </section>

        
        <div className="flex flex-wrap items-center gap-2 border-b border-admin-light-outline-variant pb-2">
          <button type="button" className="px-3 py-1.5 rounded-admin bg-admin-light-primary text-admin-light-on-primary font-admin-label text-admin-label-sm">Overview</button>
          <button type="button" className="px-3 py-1.5 rounded-admin text-admin-light-on-surface-variant hover:bg-admin-light-surface-container font-admin-label text-admin-label-sm">Documents</button>
          <button type="button" className="px-3 py-1.5 rounded-admin text-admin-light-on-surface-variant hover:bg-admin-light-surface-container font-admin-label text-admin-label-sm">Certificates &amp; History</button>
          <button type="button" className="px-3 py-1.5 rounded-admin text-admin-light-on-surface-variant hover:bg-admin-light-surface-container font-admin-label text-admin-label-sm">Compliance</button>
          <button type="button" className="px-3 py-1.5 rounded-admin text-admin-light-on-surface-variant hover:bg-admin-light-surface-container font-admin-label text-admin-label-sm">Communications</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-admin-gutter-lg">
          <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
            <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary border-b border-admin-light-outline-variant pb-2">Address &amp; Contact Information</h2>
            <dl className="grid grid-cols-1 gap-2.5 text-admin-body-sm">
              <div><dt className="text-admin-light-on-surface-variant">Address</dt><dd className="text-admin-light-primary">Somalia · Banadir · Hodan District · Maka Al-Mukarama Road</dd></div>
              <div><dt className="text-admin-light-on-surface-variant">Official Email &amp; Phone</dt><dd className="text-admin-light-primary">{getAdminSourceText("07_organization_administrative_record", 2)}</dd></div>
              <div><dt className="text-admin-light-on-surface-variant">Main Contact Person</dt><dd className="text-admin-light-primary">Ismail Ahmed · Chief Compliance Officer</dd></div>
            </dl>
          </article>

          <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
            <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary border-b border-admin-light-outline-variant pb-2">Data Protection &amp; Certificate Summary</h2>
            <dl className="grid grid-cols-1 gap-2.5 text-admin-body-sm">
              <div><dt className="text-admin-light-on-surface-variant">Handles Personal Information</dt><dd className="text-admin-light-primary">Yes — Customer KYC, remittance, and banking records</dd></div>
              <div><dt className="text-admin-light-on-surface-variant">Active Certificate</dt><dd className="font-admin-mono text-admin-mono-sm text-admin-light-success">{getAdminSourceText("07_organization_administrative_record", 3)}</dd></div>
              <div><dt className="text-admin-light-on-surface-variant">Approved Compliance Version</dt><dd className="text-admin-light-primary">v1.0 Approved (v2.0 currently under DPA review)</dd></div>
            </dl>
          </article>
        </div>
      </main>
    </div>
  </div>


</div>; }
