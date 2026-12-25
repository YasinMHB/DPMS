"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin44ComplianceSubmissionReview() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
            <div className="w-8 h-8 rounded-full bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center font-admin-label text-admin-label-sm shrink-0">HW</div>
            <div className="min-w-0">
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("44_compliance_submission_review", 0)}</p>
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
      <header className="min-h-16 py-2 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
          <span>Compliance</span>
          <span aria-hidden="true">/</span>
          <span className="font-admin-label text-admin-label-md text-admin-light-primary">Submission Review · Dahabshiil Bank</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="px-3 py-1.5 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Request Clarification</button>
          <button type="button" className="px-3 py-1.5 rounded-admin border border-admin-light-warning text-admin-light-warning font-admin-label text-admin-label-sm hover:bg-admin-light-warning-container">Create Corrective Action</button>
          <button type="button" className="px-3.5 py-1.5 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-sm hover:bg-admin-light-primary">Approve Version</button>
        </div>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">Dahabshiil Bank International — Compliance Submission</h1>
            <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant mt-1">
              Questionnaire: <strong>Annual Data Protection Compliance Assessment (v2.0)</strong> · Submitted <span className="font-admin-mono text-admin-mono-sm">{getAdminSourceText("44_compliance_submission_review", 1)}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-admin bg-admin-light-surface-container text-admin-light-primary font-admin-label text-admin-label-sm">Previous Approved Version: v1.0 (Preserved)</span>
          </div>
        </section>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-admin-gutter-lg">
          <section className="xl:col-span-8 flex flex-col gap-admin-gutter-lg">
            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4">
              <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary border-b border-admin-light-outline-variant pb-2">Section 1: Governance &amp; Privacy Notice</h2>
              <div className="p-4 rounded-admin bg-admin-light-surface-container-low border border-admin-light-outline-variant flex flex-col gap-2">
                <p className="font-admin-label text-admin-label-md text-admin-light-primary">Q1.1 — Does your organization maintain a published privacy notice accessible to citizens?</p>
                <p className="font-admin-body text-admin-body-md text-admin-light-success"><strong>Response:</strong> Yes — Published at dahabshiil.so/privacy-notice</p>
                <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant">Evidence attached: <span className="font-admin-mono text-admin-mono-sm text-admin-light-secondary underline">privacy_notice_2026.pdf</span></p>
              </div>
              <div className="p-4 rounded-admin bg-admin-light-surface-container-low border border-admin-light-outline-variant flex flex-col gap-2">
                <p className="font-admin-label text-admin-label-md text-admin-light-primary">Q1.2 — Upload your current internal Data Protection &amp; Retention Policy document.</p>
                <p className="font-admin-body text-admin-body-md text-admin-light-primary"><strong>Response:</strong> Uploaded <span className="font-admin-mono text-admin-mono-sm text-admin-light-secondary underline">retention_policy_v2.pdf</span></p>
                <span className="self-start px-2 py-0.5 rounded-admin bg-admin-light-warning-container text-admin-light-on-warning-container font-admin-label text-admin-label-sm">Requires Clarification: Section 4 missing backup schedule</span>
              </div>
            </article>
          </section>

          <aside className="xl:col-span-4 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4">
            <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">Officer Findings &amp; Notes</h2>
            <label className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Review Comments</span>
              <textarea rows={4} placeholder="Record compliance findings or clarification instructions..." className="w-full rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm"></textarea>
            </label>
            <div className="p-3 rounded-admin bg-admin-light-primary-container text-admin-light-on-primary-container text-admin-body-sm">
              Prior approved compliance version (v1.0) remains intact until this revised submission is approved.
            </div>
          </aside>
        </div>
      </main>
    </div>
  </div>


</div>; }
