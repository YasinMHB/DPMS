"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import { getAdminSourceCell } from "@/services/admin.service";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin15ApplicationDecisionHistory() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
  <div className="min-h-[1024px] flex" data-stitch-vh="min-h-[1024px]===min-h-screen">
    <aside className="w-[260px] shrink-0 min-h-[1024px] bg-admin-light-surface-container-lowest border-r border-admin-light-outline-variant hidden lg:flex flex-col justify-between" data-stitch-vh="min-h-[1024px]===min-h-screen">
      <div>
        <div className="px-4 py-4 border-b border-admin-light-outline-variant flex items-center gap-3">
          <div className="w-9 h-9 rounded-admin bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center shrink-0"><span className="material-symbols-outlined text-[20px]">shield</span></div>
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
          <div className="min-w-0"><p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("15_application_decision_history", 0)}</p><p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate">DPA Officer</p></div>
        </div>
      </div>
    </aside>

    <div className="flex-1 flex flex-col min-w-0">
      <header className="min-h-16 py-2 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
          <span>{getAdminSourceText("15_application_decision_history", 1)}</span><span aria-hidden="true">/</span><span className="font-admin-label text-admin-label-md text-admin-light-primary">Decision History</span>
        </div>
        <span className="px-2.5 py-1 rounded-admin bg-admin-light-surface-container text-admin-light-primary font-admin-label text-admin-label-sm">Original Submission Preserved</span>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">{getAdminSourceText("15_application_decision_history", 2)}</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant">Mogadishu University · Complete chronological record of status transitions, reviewer decisions, and sent notifications.</p>
        </div>

        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-admin-light-surface-container-low border-b border-admin-light-outline-variant font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">
                  <th className="px-4 py-3">Date &amp; Time (EAT)</th>
                  <th className="px-4 py-3">Previous Status</th>
                  <th className="px-4 py-3">New Status</th>
                  <th className="px-4 py-3">Decision / Action</th>
                  <th className="px-4 py-3">Reviewer</th>
                  <th className="px-4 py-3">Notification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-light-outline-variant font-admin-body text-admin-body-sm">
                <tr>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm tabular-nums">{getAdminSourceCell("15_application_decision_history", 0, 0, 0)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("15_application_decision_history", 0, 0, 1)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Approved</span></td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("15_application_decision_history", 0, 0, 3)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("15_application_decision_history", 0, 0, 4)}</td>
                  <td className="px-4 py-3 text-admin-light-secondary">{getAdminSourceCell("15_application_decision_history", 0, 0, 5)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm tabular-nums">{getAdminSourceCell("15_application_decision_history", 0, 1, 0)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("15_application_decision_history", 0, 1, 1)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-admin-light-secondary-container text-admin-light-on-secondary-container font-admin-label text-admin-label-sm">Under Review</span></td>
                  <td className="px-4 py-3">{getAdminSourceCell("15_application_decision_history", 0, 1, 3)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("15_application_decision_history", 0, 1, 4)}</td>
                  <td className="px-4 py-3 text-admin-light-on-surface-variant">{getAdminSourceCell("15_application_decision_history", 0, 1, 5)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm tabular-nums">{getAdminSourceCell("15_application_decision_history", 0, 2, 0)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("15_application_decision_history", 0, 2, 1)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-admin-light-primary-container text-admin-light-on-primary-container font-admin-label text-admin-label-sm">Submitted</span></td>
                  <td className="px-4 py-3">{getAdminSourceCell("15_application_decision_history", 0, 2, 3)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("15_application_decision_history", 0, 2, 4)}</td>
                  <td className="px-4 py-3 text-admin-light-secondary">{getAdminSourceCell("15_application_decision_history", 0, 2, 5)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  </div>


</div>; }
