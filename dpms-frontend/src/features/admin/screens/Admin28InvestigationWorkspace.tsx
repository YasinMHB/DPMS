"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import Link from "next/link";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin28InvestigationWorkspace() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
            <div className="w-8 h-8 rounded-full bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center font-admin-label text-admin-label-sm shrink-0">MF</div>
            <div className="min-w-0">
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("28_investigation_workspace", 0)}</p>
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
          <Link href="/admin/complaints/review" className="text-admin-light-secondary font-admin-label hover:underline">{getAdminSourceText("28_investigation_workspace", 1)}</Link>
          <span aria-hidden="true">/</span>
          <span className="font-admin-label text-admin-label-md text-admin-light-primary">Investigation Workspace</span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="px-3 py-1.5 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Issue DPA Request</button>
          <button type="button" className="px-3 py-1.5 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-sm hover:bg-admin-light-primary">Record Findings</button>
        </div>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">{getAdminSourceText("28_investigation_workspace", 2)}</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant">{getAdminSourceText("28_investigation_workspace", 3)}</p>
        </div>

        
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-admin-gutter-lg">
          
          <div className="xl:col-span-6 flex flex-col gap-admin-gutter-lg">
            <article className="bg-admin-light-warning-container/30 border border-admin-light-warning rounded-admin-md p-5 flex flex-col gap-3">
              <header className="flex items-center justify-between gap-2 border-b border-admin-light-warning/40 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-admin-light-warning text-[20px]" aria-hidden="true">lock</span>
                  <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">Internal DPA Investigation Notes</h2>
                </div>
                <span className="px-2 py-0.5 rounded-admin bg-admin-light-warning text-admin-light-on-warning font-admin-label text-admin-label-sm">Internal Only · Never Shared</span>
              </header>
              <div className="p-3 rounded-admin bg-admin-light-surface-container-lowest border border-admin-light-outline-variant text-admin-body-sm">
                <p className="font-admin-label text-admin-light-primary">{getAdminSourceText("28_investigation_workspace", 4)}</p>
                <p className="text-admin-light-on-surface mt-1">Cross-checked SMS sender ID with registered marketing aggregator. Preparing formal DPA Request to Premier Bank Somalia without disclosing complainant identity.</p>
              </div>
              <textarea rows={2} placeholder="Add private internal DPA note..." className="w-full rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest px-3 py-2 font-admin-body text-admin-body-sm"></textarea>
            </article>

            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
              <header className="flex items-center justify-between border-b border-admin-light-outline-variant pb-2.5">
                <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">Restricted Evidence Register</h2>
                <span className="px-2 py-0.5 rounded-admin bg-admin-light-error-container text-admin-light-on-error-container font-admin-label text-admin-label-sm">Restricted Access</span>
              </header>
              <div className="divide-y divide-admin-light-outline-variant text-admin-body-sm">
                <div className="py-2 flex items-center justify-between">
                  <span><strong className="font-admin-mono text-admin-mono-sm">EVD-001</strong> · sms_screenshot_01.png (Citizen)</span>
                  <span className="text-admin-light-success font-admin-label">Reviewed</span>
                </div>
                <div className="py-2 flex items-center justify-between">
                  <span><strong className="font-admin-mono text-admin-mono-sm">EVD-002</strong> · bank_inquiry_email.pdf (Citizen)</span>
                  <span className="text-admin-light-success font-admin-label">Reviewed</span>
                </div>
              </div>
            </article>
          </div>

          
          <div className="xl:col-span-6 flex flex-col gap-admin-gutter-lg">
            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
              <header className="flex items-center justify-between border-b border-admin-light-outline-variant pb-2.5">
                <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">Organization-Facing Communications (DPA Requests)</h2>
                <span className="px-2 py-0.5 rounded-admin bg-admin-light-secondary-container text-admin-light-on-secondary-container font-admin-label text-admin-label-sm">Shared with Organization</span>
              </header>
              <div className="p-3 rounded-admin bg-admin-light-surface-container-low border border-admin-light-outline-variant text-admin-body-sm">
                <div className="flex items-center justify-between">
                  <span className="font-admin-mono text-admin-mono-sm text-admin-light-primary">{getAdminSourceText("28_investigation_workspace", 5)}</span>
                  <span className="px-2 py-0.5 rounded-full bg-admin-light-primary-container text-admin-light-on-primary-container font-admin-label text-admin-label-sm">Awaiting Org Response</span>
                </div>
                <p className="font-admin-label text-admin-light-primary mt-1">Subject: Inquiry regarding third-party SMS marketing consent records</p>
                <p className="text-admin-light-on-surface-variant mt-0.5">Complainant identity redacted per DPA disclosure rules.</p>
              </div>
            </article>

            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
              <header className="flex items-center justify-between border-b border-admin-light-outline-variant pb-2.5">
                <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">Citizen-Facing Feedback &amp; Timeline</h2>
                <span className="px-2 py-0.5 rounded-admin bg-admin-light-tertiary-container text-admin-light-on-tertiary-container font-admin-label text-admin-label-sm">Visible to Citizen</span>
              </header>
              <ul className="space-y-2.5 text-admin-body-sm">
                <li className="flex items-start justify-between gap-2">
                  <span><strong>{getAdminSourceText("28_investigation_workspace", 6)}</strong> Investigation opened and formal inquiry sent to organization.</span>
                  <span className="font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant shrink-0">Sent</span>
                </li>
                <li className="flex items-start justify-between gap-2">
                  <span><strong>{getAdminSourceText("28_investigation_workspace", 7)}</strong>{getAdminSourceText("28_investigation_workspace", 8)}</span>
                  <span className="font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant shrink-0">Sent</span>
                </li>
              </ul>
            </article>
          </div>
        </div>
      </main>
    </div>
  </div>


</div>; }
