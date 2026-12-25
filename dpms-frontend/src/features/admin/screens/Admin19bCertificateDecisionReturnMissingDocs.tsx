"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import { getAdminSourceCell } from "@/services/admin.service";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin19bCertificateDecisionReturnMissingDocs() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
          <div className="min-w-0"><p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("19b_certificate_decision_return_missing_docs", 0)}</p><p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate">Super Admin</p></div>
        </div>
      </div>
    </aside>

    <div className="flex-1 flex flex-col min-w-0">
      <header className="min-h-16 py-2 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
          <span>Certificates</span><span aria-hidden="true">/</span><span className="font-admin-label text-admin-label-md text-admin-light-primary">Return for Missing Documents</span>
        </div>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary" data-design-text-token="headline-lg">Certificate Decision – Return for Missing Documents</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant" data-design-text-token="body-md">
            Condition 1 failed for <strong className="text-admin-light-primary">{getAdminSourceText("19b_certificate_decision_return_missing_docs", 1)}</strong> (<span className="font-admin-mono text-admin-mono-sm">{getAdminSourceText("19b_certificate_decision_return_missing_docs", 2)}</span>). Return application to organization before review or issuance.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-admin-gutter-lg">
          <section className="xl:col-span-5 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4">
            <header>
              <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">Ordered Decision Conditions</h2>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant">Active evaluation: Rows #5–#8 (Condition 1 = No).</p>
            </header>
            <div className="flex flex-col gap-3">
              <div className="p-3.5 rounded-admin border border-admin-light-warning bg-admin-light-warning-container/40 flex items-center justify-between gap-3">
                <div><p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Condition 1</p><p className="font-admin-label text-admin-label-md text-admin-light-primary">Are required documents complete?</p></div>
                <span className="px-3 py-1 rounded-admin bg-admin-light-warning-container text-admin-light-on-warning-container font-admin-label text-admin-label-md">No</span>
              </div>
              <div className="p-3.5 rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-low flex items-center justify-between gap-3">
                <div><p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Condition 2</p><p className="font-admin-label text-admin-label-md text-admin-light-primary">Has DPA review been approved?</p></div>
                <span className="px-3 py-1 rounded-admin bg-admin-light-surface-container text-admin-light-on-surface-variant font-admin-label text-admin-label-md">Pending</span>
              </div>
              <div className="p-3.5 rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-low flex items-center justify-between gap-3">
                <div><p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Condition 3</p><p className="font-admin-label text-admin-label-md text-admin-light-primary">Has the registration fee been paid?</p></div>
                <span className="px-3 py-1 rounded-admin bg-admin-light-surface-container text-admin-light-on-surface-variant font-admin-label text-admin-label-md">Pending</span>
              </div>
            </div>
            <div className="p-4 rounded-admin border border-admin-light-warning bg-admin-light-warning-container text-admin-light-on-warning-container flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">assignment_return</span>
                <span className="font-admin-title text-admin-title-md">Return Application for Missing Documents</span>
              </div>
              <p className="font-admin-body text-admin-body-sm">Required documents are incomplete. Return the application to the organization before review or certificate issuance.</p>
              <div className="pt-2">
                <button type="button" className="px-4 py-2 rounded-admin bg-admin-light-warning text-admin-light-on-warning font-admin-label text-admin-label-md">Return for Missing Documents</button>
              </div>
            </div>
          </section>

          <section className="xl:col-span-7 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md overflow-hidden">
            <header className="px-5 py-4 border-b border-admin-light-outline-variant">
              <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">Supplied Certificate Decision Table (Rows #5–#8 Active)</h2>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant">Whenever Condition 1 is No, the application must be returned for missing documents.</p>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead><tr className="bg-admin-light-surface-container-low border-b border-admin-light-outline-variant font-admin-label text-admin-label-sm text-admin-light-on-surface-variant"><th className="px-4 py-2.5">#</th><th className="px-4 py-2.5">Docs Complete</th><th className="px-4 py-2.5">DPA Review Approved</th><th className="px-4 py-2.5">Fee Paid</th><th className="px-4 py-2.5">Required Action</th></tr></thead>
                <tbody className="divide-y divide-admin-light-outline-variant font-admin-body text-admin-body-sm">
                  <tr><td className="px-4 py-2.5 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 0, 0)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 0, 1)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 0, 2)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 0, 3)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 0, 4)}</td></tr>
                  <tr><td className="px-4 py-2.5 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 1, 0)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 1, 1)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 1, 2)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 1, 3)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 1, 4)}</td></tr>
                  <tr><td className="px-4 py-2.5 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 2, 0)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 2, 1)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 2, 2)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 2, 3)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 2, 4)}</td></tr>
                  <tr><td className="px-4 py-2.5 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 3, 0)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 3, 1)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 3, 2)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 3, 3)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 3, 4)}</td></tr>
                  <tr className="bg-admin-light-warning-container/40 font-admin-label text-admin-light-primary"><td className="px-4 py-2.5 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 4, 0)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 4, 1)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 4, 2)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 4, 3)}</td><td className="px-4 py-2.5 text-admin-light-warning">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 4, 4)}</td></tr>
                  <tr className="bg-admin-light-warning-container/40 font-admin-label text-admin-light-primary"><td className="px-4 py-2.5 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 5, 0)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 5, 1)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 5, 2)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 5, 3)}</td><td className="px-4 py-2.5 text-admin-light-warning">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 5, 4)}</td></tr>
                  <tr className="bg-admin-light-warning-container/40 font-admin-label text-admin-light-primary"><td className="px-4 py-2.5 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 6, 0)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 6, 1)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 6, 2)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 6, 3)}</td><td className="px-4 py-2.5 text-admin-light-warning">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 6, 4)}</td></tr>
                  <tr className="bg-admin-light-warning-container/40 font-admin-label text-admin-light-primary"><td className="px-4 py-2.5 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 7, 0)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 7, 1)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 7, 2)}</td><td className="px-4 py-2.5">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 7, 3)}</td><td className="px-4 py-2.5 text-admin-light-warning">{getAdminSourceCell("19b_certificate_decision_return_missing_docs", 0, 7, 4)}</td></tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  </div>


</div>; }
