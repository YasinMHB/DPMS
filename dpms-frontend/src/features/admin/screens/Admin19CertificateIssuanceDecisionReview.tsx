"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import { getAdminSourceCell } from "@/services/admin.service";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin19CertificateIssuanceDecisionReview() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("19_certificate_issuance_decision_review", 0)}</p>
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
      <header className="min-h-16 py-2 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
          <span>Certificates</span>
          <span aria-hidden="true">/</span>
          <span className="font-admin-label text-admin-label-md text-admin-light-primary">Issuance Decision Review</span>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Notifications" className="p-2 rounded-admin text-admin-light-on-surface-variant hover:bg-admin-light-surface-container">
            <span className="material-symbols-outlined text-[20px]">notifications</span>
          </button>
          <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-admin-light-outline-variant">
            <div className="w-8 h-8 rounded-full bg-admin-light-secondary text-admin-light-on-secondary flex items-center justify-center font-admin-label text-admin-label-sm">AH</div>
            <div className="text-left">
              <p className="font-admin-label text-admin-label-sm text-admin-light-primary leading-none">A. Hassan</p>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant leading-tight">Super Admin</p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary" data-design-text-token="headline-lg">Certificate Issuance Decision Review</h1>
            <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant" data-design-text-token="body-md">
              Evaluate the three ordered issuance conditions for <strong className="text-admin-light-primary">Mogadishu University</strong> (<span className="font-admin-mono text-admin-mono-sm">{getAdminSourceText("19_certificate_issuance_decision_review", 1)}</span>). A certificate may only be issued when all three conditions are satisfied.
            </p>
          </div>
        </div>

        
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-admin-gutter-lg">
          
          <section className="xl:col-span-5 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4">
            <header>
              <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">Ordered Decision Conditions</h2>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant">Active evaluation: Row #1 (Yes / Yes / Yes — All conditions satisfied).</p>
            </header>

            <div className="flex flex-col gap-3">
              
              <div className="p-3.5 rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-low flex items-center justify-between gap-3">
                <div>
                  <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Condition 1</p>
                  <p className="font-admin-label text-admin-label-md text-admin-light-primary">Are required documents complete?</p>
                </div>
                <span className="px-3 py-1 rounded-admin bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-md">Yes</span>
              </div>

              
              <div className="p-3.5 rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-low flex items-center justify-between gap-3">
                <div>
                  <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Condition 2</p>
                  <p className="font-admin-label text-admin-label-md text-admin-light-primary">Has DPA review been approved?</p>
                </div>
                <span className="px-3 py-1 rounded-admin bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-md">Yes</span>
              </div>

              
              <div className="p-3.5 rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-low flex items-center justify-between gap-3">
                <div>
                  <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Condition 3</p>
                  <p className="font-admin-label text-admin-label-md text-admin-light-primary">Has the registration fee been paid?</p>
                </div>
                <span className="px-3 py-1 rounded-admin bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-md">Yes</span>
              </div>
            </div>

            
            <div id="decision-banner" className="p-4 rounded-admin border border-admin-light-success bg-admin-light-success-container text-admin-light-on-success-container flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span id="decision-icon" className="material-symbols-outlined text-[20px]" aria-hidden="true">verified</span>
                <span id="decision-title" className="font-admin-title text-admin-title-md">Issue Certificate &amp; Notify Organization</span>
              </div>
              <p id="decision-desc" className="font-admin-body text-admin-body-sm">All three required conditions are satisfied (Yes / Yes / Yes). Proceed to certificate issuance confirmation.</p>
              <div className="pt-2">
                <button id="decision-cta" type="button" className="px-4 py-2 rounded-admin bg-admin-light-success text-admin-light-on-success font-admin-label text-admin-label-md">Proceed to Certificate Issuance</button>
              </div>
            </div>
          </section>

          
          <section className="xl:col-span-7 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md overflow-hidden">
            <header className="px-5 py-4 border-b border-admin-light-outline-variant">
              <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">Supplied Certificate Decision Table (All 8 Combinations)</h2>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant">The active combination is highlighted below. Decision rules cannot be silently altered.</p>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-admin-light-surface-container-low border-b border-admin-light-outline-variant font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">
                    <th className="px-4 py-2.5">#</th>
                    <th className="px-4 py-2.5">Docs Complete</th>
                    <th className="px-4 py-2.5">DPA Review Approved</th>
                    <th className="px-4 py-2.5">Fee Paid</th>
                    <th className="px-4 py-2.5">Required Action</th>
                  </tr>
                </thead>
                <tbody id="decision-table-body" className="divide-y divide-admin-light-outline-variant font-admin-body text-admin-body-sm">
                  <tr data-combo="Yes-Yes-Yes" className="bg-admin-light-success-container/40 font-admin-label text-admin-light-primary">
                    <td className="px-4 py-2.5 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 0, 0)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 0, 1)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 0, 2)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 0, 3)}</td>
                    <td className="px-4 py-2.5 text-admin-light-success">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 0, 4)}</td>
                  </tr>
                  <tr data-combo="Yes-Yes-No">
                    <td className="px-4 py-2.5 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 1, 0)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 1, 1)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 1, 2)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 1, 3)}</td>
                    <td className="px-4 py-2.5 text-admin-light-warning">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 1, 4)}</td>
                  </tr>
                  <tr data-combo="Yes-No-Yes">
                    <td className="px-4 py-2.5 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 2, 0)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 2, 1)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 2, 2)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 2, 3)}</td>
                    <td className="px-4 py-2.5 text-admin-light-error">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 2, 4)}</td>
                  </tr>
                  <tr data-combo="Yes-No-No">
                    <td className="px-4 py-2.5 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 3, 0)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 3, 1)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 3, 2)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 3, 3)}</td>
                    <td className="px-4 py-2.5 text-admin-light-error">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 3, 4)}</td>
                  </tr>
                  <tr data-combo="No-Yes-Yes">
                    <td className="px-4 py-2.5 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 4, 0)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 4, 1)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 4, 2)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 4, 3)}</td>
                    <td className="px-4 py-2.5 text-admin-light-warning">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 4, 4)}</td>
                  </tr>
                  <tr data-combo="No-Yes-No">
                    <td className="px-4 py-2.5 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 5, 0)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 5, 1)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 5, 2)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 5, 3)}</td>
                    <td className="px-4 py-2.5 text-admin-light-warning">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 5, 4)}</td>
                  </tr>
                  <tr data-combo="No-No-Yes">
                    <td className="px-4 py-2.5 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 6, 0)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 6, 1)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 6, 2)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 6, 3)}</td>
                    <td className="px-4 py-2.5 text-admin-light-warning">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 6, 4)}</td>
                  </tr>
                  <tr data-combo="No-No-No">
                    <td className="px-4 py-2.5 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 7, 0)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 7, 1)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 7, 2)}</td>
                    <td className="px-4 py-2.5">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 7, 3)}</td>
                    <td className="px-4 py-2.5 text-admin-light-warning">{getAdminSourceCell("19_certificate_issuance_decision_review", 0, 7, 4)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  </div>


</div>; }
