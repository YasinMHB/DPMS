"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin41ComplianceQuestionnaireBuilder() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("41_compliance_questionnaire_builder", 0)}</p>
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
          <span>Compliance</span>
          <span aria-hidden="true">/</span>
          <span>Questionnaire Library</span>
          <span aria-hidden="true">/</span>
          <span className="font-admin-label text-admin-label-md text-admin-light-primary">Builder (v2.1 Draft)</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="px-3 py-1.5 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Preview</button>
          <button type="button" className="px-3 py-1.5 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Save Draft</button>
          <button type="button" className="px-3.5 py-1.5 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-sm hover:bg-admin-light-primary">Publish Version</button>
        </div>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">Compliance Questionnaire Builder</h1>
            <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant">
              Configure versioned compliance questionnaires. Publishing creates a new immutable version while preserving prior submitted responses.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-admin bg-admin-light-warning-container text-admin-light-on-warning-container font-admin-label text-admin-label-sm">Draft · Version 2.1 (Illustrative Questions)</span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-admin-gutter-lg items-start">
          
          <aside className="xl:col-span-4 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4">
            <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">Question Types</h2>
            <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant">Select a question type to append to the active section.</p>
            <div className="grid grid-cols-1 gap-2">
              <button type="button" className="p-2.5 rounded-admin border border-admin-light-outline-variant hover:border-admin-light-secondary hover:bg-admin-light-surface-container-low text-left flex items-center justify-between font-admin-label text-admin-label-md text-admin-light-primary">
                <span>Short Text</span><span className="material-symbols-outlined text-[18px] text-admin-light-secondary">short_text</span>
              </button>
              <button type="button" className="p-2.5 rounded-admin border border-admin-light-outline-variant hover:border-admin-light-secondary hover:bg-admin-light-surface-container-low text-left flex items-center justify-between font-admin-label text-admin-label-md text-admin-light-primary">
                <span>Yes / No</span><span className="material-symbols-outlined text-[18px] text-admin-light-secondary">rule</span>
              </button>
              <button type="button" className="p-2.5 rounded-admin border border-admin-light-outline-variant hover:border-admin-light-secondary hover:bg-admin-light-surface-container-low text-left flex items-center justify-between font-admin-label text-admin-label-md text-admin-light-primary">
                <span>Single Choice</span><span className="material-symbols-outlined text-[18px] text-admin-light-secondary">radio_button_checked</span>
              </button>
              <button type="button" className="p-2.5 rounded-admin border border-admin-light-outline-variant hover:border-admin-light-secondary hover:bg-admin-light-surface-container-low text-left flex items-center justify-between font-admin-label text-admin-label-md text-admin-light-primary">
                <span>Multiple Choice</span><span className="material-symbols-outlined text-[18px] text-admin-light-secondary">check_box</span>
              </button>
              <button type="button" className="p-2.5 rounded-admin border border-admin-light-outline-variant hover:border-admin-light-secondary hover:bg-admin-light-surface-container-low text-left flex items-center justify-between font-admin-label text-admin-label-md text-admin-light-primary">
                <span>Date</span><span className="material-symbols-outlined text-[18px] text-admin-light-secondary">calendar_today</span>
              </button>
              <button type="button" className="p-2.5 rounded-admin border border-admin-light-outline-variant hover:border-admin-light-secondary hover:bg-admin-light-surface-container-low text-left flex items-center justify-between font-admin-label text-admin-label-md text-admin-light-primary">
                <span>File Upload (Evidence)</span><span className="material-symbols-outlined text-[18px] text-admin-light-secondary">upload_file</span>
              </button>
              <button type="button" className="p-2.5 rounded-admin border border-admin-light-outline-variant hover:border-admin-light-secondary hover:bg-admin-light-surface-container-low text-left flex items-center justify-between font-admin-label text-admin-label-md text-admin-light-primary">
                <span>Explanatory Response</span><span className="material-symbols-outlined text-[18px] text-admin-light-secondary">notes</span>
              </button>
            </div>
          </aside>

          
          <section className="xl:col-span-8 flex flex-col gap-admin-gutter-lg">
            
            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Questionnaire Title</span>
                <input type="text" defaultValue={getAdminSourceText("41_compliance_questionnaire_builder", 1)} className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-title text-admin-title-md text-admin-light-primary" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Instructions for Organizations</span>
                <textarea rows={2} className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm text-admin-light-on-surface">Complete all required sections and attach supporting policy documents where requested. Submitting a revised version routes to DPA review.</textarea>
              </label>
            </article>

            
            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4">
              <header className="flex items-center justify-between border-b border-admin-light-outline-variant pb-3">
                <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">Section 1: Governance &amp; Privacy Notice</h2>
                <button type="button" className="font-admin-label text-admin-label-sm text-admin-light-secondary hover:underline">+ Add Question</button>
              </header>

              
              <div className="p-4 rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-low flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant">Q1.1 · Yes / No · Required</span>
                  <span className="px-2 py-0.5 rounded-admin bg-admin-light-tertiary-container text-admin-light-on-tertiary-container font-admin-label text-admin-label-sm">Evidence Optional</span>
                </div>
                <p className="font-admin-label text-admin-label-md text-admin-light-primary">Does your organization maintain a published privacy notice accessible to citizens?</p>
                <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant">Help text: Provide the public URL or upload the current approved notice.</p>
              </div>

              
              <div className="p-4 rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-low flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant">Q1.2 · File Upload · Required</span>
                  <span className="px-2 py-0.5 rounded-admin bg-admin-light-secondary-container text-admin-light-on-secondary-container font-admin-label text-admin-label-sm">Evidence Required</span>
                </div>
                <p className="font-admin-label text-admin-label-md text-admin-light-primary">Upload your current internal Data Protection &amp; Retention Policy document.</p>
                <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant">Accepted formats: PDF, DOCX (max 10 MB).</p>
              </div>
            </article>
          </section>
        </div>
      </main>
    </div>
  </div>


</div>; }
