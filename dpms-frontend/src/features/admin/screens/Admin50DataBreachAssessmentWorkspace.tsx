"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin50DataBreachAssessmentWorkspace() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
            <div className="w-8 h-8 rounded-full bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center font-admin-label text-admin-label-sm shrink-0">FA</div>
            <div className="min-w-0">
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("50_data_breach_assessment_workspace", 0)}</p>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate">DPA Officer</p>
            </div>
          </div>
          <button type="button" aria-label="Sign Out" className="p-1.5 rounded-admin text-admin-light-on-surface-variant hover:bg-admin-light-surface-container hover:text-admin-light-error">
            <span className="material-symbols-outlined text-[18px]">logout</span>
          </button>
        </div>
      </div>
    </aside>

    
    <div className="flex-1 flex flex-col min-w-0">
      <header className="h-16 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
          <span>Data Breach Reports</span>
          <span aria-hidden="true">/</span>
          <span className="font-admin-mono text-admin-mono-md text-admin-light-primary">{getAdminSourceText("50_data_breach_assessment_workspace", 1)}</span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="px-3 py-1.5 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Request Additional Info</button>
          <button type="button" className="px-3.5 py-1.5 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-sm hover:bg-admin-light-primary">Record Assessment</button>
        </div>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">{getAdminSourceText("50_data_breach_assessment_workspace", 2)}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-admin-light-error-container text-admin-light-on-error-container font-admin-label text-admin-label-sm">Reported Severity: High</span>
            </div>
            <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant mt-1">{getAdminSourceText("50_data_breach_assessment_workspace", 3)}</p>
          </div>
        </section>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-admin-gutter-lg">
          <section className="xl:col-span-7 flex flex-col gap-admin-gutter-lg">
            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
              <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary border-b border-admin-light-outline-variant pb-2">Submitted Incident &amp; Personal Information</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-admin-body-sm">
                <div><dt className="text-admin-light-on-surface-variant">Incident Date / Discovery</dt><dd className="font-admin-mono text-admin-mono-sm text-admin-light-primary">{getAdminSourceText("50_data_breach_assessment_workspace", 4)}</dd></div>
                <div><dt className="text-admin-light-on-surface-variant">Affected Individuals (Approx.)</dt><dd className="font-admin-label text-admin-light-primary tabular-nums">~340 patients</dd></div>
                <div><dt className="text-admin-light-on-surface-variant">Types of Information</dt><dd className="text-admin-light-primary">Full name, Medical records, Phone</dd></div>
                <div><dt className="text-admin-light-on-surface-variant">Affected System</dt><dd className="text-admin-light-primary">Outpatient Appointment Portal</dd></div>
              </dl>
              <p className="font-admin-body text-admin-body-md text-admin-light-on-surface">
                <strong>Containment Measures:</strong> Portal endpoint disabled immediately; access tokens rotated; forensic log review initiated.
              </p>
            </article>
          </section>

          <aside className="xl:col-span-5 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4">
            <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary border-b border-admin-light-outline-variant pb-2">DPA Officer Assessment</h2>
            <div className="flex flex-col gap-2 text-admin-body-sm">
              <label className="flex items-center gap-2"><input type="checkbox" defaultChecked className="rounded-admin text-admin-light-secondary" /> Report completeness verified</label>
              <label className="flex items-center gap-2"><input type="checkbox" defaultChecked className="rounded-admin text-admin-light-secondary" /> Containment evidence reviewed</label>
              <label className="flex items-center gap-2"><input type="checkbox" className="rounded-admin text-admin-light-secondary" /> Follow-up questions issued</label>
            </div>
            <textarea rows={3} placeholder="Internal assessment notes and recommended corrective actions..." className="w-full rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm"></textarea>
          </aside>
        </div>
      </main>
    </div>
  </div>


</div>; }
