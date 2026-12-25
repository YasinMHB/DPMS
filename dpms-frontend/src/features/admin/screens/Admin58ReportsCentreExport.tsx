"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin58ReportsCentreExport() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("58_reports_centre_export", 0)}</p>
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
          <span className="font-admin-label text-admin-label-md text-admin-light-primary">Reports Centre</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">table_view</span>
            <span>Export Excel</span>
          </button>
          <button type="button" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-sm hover:bg-admin-light-primary">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">picture_as_pdf</span>
            <span>Download PDF</span>
          </button>
        </div>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">Reports Centre &amp; Builder</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant">
            Generate official PDF reports (guideline requirement) and Excel exports (project proposal specification). Confidential personal information is redacted in general reports.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-admin-gutter-lg items-start">
          
          <aside className="xl:col-span-4 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4 flex flex-col gap-2">
            <h2 className="font-admin-title text-admin-title-md text-admin-light-primary px-2 pb-1">Report Categories</h2>
            <button type="button" className="px-3 py-2 rounded-admin bg-admin-light-secondary-container text-admin-light-on-secondary-container text-left font-admin-label text-admin-label-md">1. Organization Registry Reports</button>
            <button type="button" className="px-3 py-2 rounded-admin hover:bg-admin-light-surface-container text-left font-admin-label text-admin-label-md text-admin-light-on-surface">2. Complaint Reports</button>
            <button type="button" className="px-3 py-2 rounded-admin hover:bg-admin-light-surface-container text-left font-admin-label text-admin-label-md text-admin-light-on-surface">3. Compliance Reports</button>
            <button type="button" className="px-3 py-2 rounded-admin hover:bg-admin-light-surface-container text-left font-admin-label text-admin-label-md text-admin-light-on-surface">4. Breach Reports</button>
            <button type="button" className="px-3 py-2 rounded-admin hover:bg-admin-light-surface-container text-left font-admin-label text-admin-label-md text-admin-light-on-surface">5. Certificate Reports</button>
            <button type="button" className="px-3 py-2 rounded-admin hover:bg-admin-light-surface-container text-left font-admin-label text-admin-label-md text-admin-light-on-surface">6. Finance Reports</button>
            <button type="button" className="px-3 py-2 rounded-admin hover:bg-admin-light-surface-container text-left font-admin-label text-admin-label-md text-admin-light-on-surface">7. Operational Workload Reports</button>
          </aside>

          
          <section className="xl:col-span-8 flex flex-col gap-admin-gutter-lg">
            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4">
              <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">Report Filters &amp; Parameters</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <select aria-label="Report type" className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm">
                  <option>Registration Status Summary</option>
                  <option>Organization Directory</option>
                  <option>Approval &amp; Rejection Outcomes</option>
                </select>
                <input type="date" defaultValue={getAdminSourceText("58_reports_centre_export", 2)} aria-label="Start date" className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm" />
                <input type="date" defaultValue={getAdminSourceText("58_reports_centre_export", 3)} aria-label="End date" className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm" />
              </div>
            </article>

            
            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4">
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-admin-light-outline-variant pb-3">
                <div>
                  <h3 className="font-admin-title text-admin-title-md text-admin-light-primary">Preview: Registration Status Summary (YTD 2026)</h3>
                  <p className="font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant">{getAdminSourceText("58_reports_centre_export", 1)}</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-admin bg-admin-light-surface-container text-admin-light-primary font-admin-label text-admin-label-sm">Classification: Internal Official</span>
              </header>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="p-3 rounded-admin bg-admin-light-surface-container-low border border-admin-light-outline-variant">
                  <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Approved</p>
                  <p className="font-admin-headline text-admin-headline-md text-admin-light-success tabular-nums">248</p>
                </div>
                <div className="p-3 rounded-admin bg-admin-light-surface-container-low border border-admin-light-outline-variant">
                  <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Under Review</p>
                  <p className="font-admin-headline text-admin-headline-md text-admin-light-secondary tabular-nums">30</p>
                </div>
                <div className="p-3 rounded-admin bg-admin-light-surface-container-low border border-admin-light-outline-variant">
                  <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Returned</p>
                  <p className="font-admin-headline text-admin-headline-md text-admin-light-warning tabular-nums">7</p>
                </div>
                <div className="p-3 rounded-admin bg-admin-light-surface-container-low border border-admin-light-outline-variant">
                  <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Rejected</p>
                  <p className="font-admin-headline text-admin-headline-md text-admin-light-error tabular-nums">14</p>
                </div>
              </div>
            </article>
          </section>
        </div>
      </main>
    </div>
  </div>


</div>; }
