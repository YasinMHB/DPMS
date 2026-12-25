"use client";
import { ConnectedWorkflows } from "@/features/integration/ConnectedWorkflows";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import Link from "next/link";
import { getAdminSourceCell } from "@/services/admin.service";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin24ComplaintIntakeAndReviewQueue() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("24_complaint_intake_and_review_queue", 0)}</p>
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
          <span>Admin Portal</span>
          <span aria-hidden="true">/</span>
          <span className="font-admin-label text-admin-label-md text-admin-light-primary">Complaints Intake &amp; Review Queue</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-admin bg-admin-light-surface-container text-admin-light-on-surface-variant font-admin-label text-admin-label-sm">
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">visibility_off</span>
            Complainant Identities Masked in Queue
          </span>
          <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-admin-light-outline-variant">
            <div className="w-8 h-8 rounded-full bg-admin-light-secondary text-admin-light-on-secondary flex items-center justify-center font-admin-label text-admin-label-sm">MF</div>
            <div className="text-left">
              <p className="font-admin-label text-admin-label-sm text-admin-light-primary leading-none">M. Farah</p>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant leading-tight">DPA Officer</p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
<ConnectedWorkflows view="staff-complaints" />
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary" data-design-text-token="headline-lg">Complaint Intake and Review Queue</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant" data-design-text-token="body-md">
            Manage citizen data protection complaints. Complainant identities and restricted evidence are accessible only to authorized officers.
          </p>
        </div>

        
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4 grid grid-cols-1 md:grid-cols-5 gap-3">
          <div className="relative md:col-span-2 flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-admin-light-on-surface-variant text-[18px]" aria-hidden="true">search</span>
            <input type="search" placeholder="Search complaint ref or organization..." className="w-full rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest pl-9 pr-3 py-2 font-admin-body text-admin-body-md text-admin-light-on-surface" />
          </div>
          <select aria-label="Category filter" className="rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest px-3 py-2 font-admin-body text-admin-body-sm text-admin-light-on-surface">
            <option>All Categories</option>
            <option>Shared without authorization</option>
            <option>Accessed without authorization</option>
            <option>Exposed or leaked</option>
            <option>Used for unexpected purpose</option>
          </select>
          <select aria-label="Status filter" className="rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest px-3 py-2 font-admin-body text-admin-body-sm text-admin-light-on-surface">
            <option>All Statuses</option>
            <option>New / Unreviewed</option>
            <option>Under Investigation</option>
            <option>Awaiting Citizen Info</option>
            <option>Awaiting Org Response</option>
          </select>
          <select aria-label="Assigned officer filter" className="rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest px-3 py-2 font-admin-body text-admin-body-sm text-admin-light-on-surface">
            <option>All Officers</option>
            <option>{getAdminSourceText("24_complaint_intake_and_review_queue", 1)}</option>
            <option>{getAdminSourceText("24_complaint_intake_and_review_queue", 2)}</option>
            <option>Unassigned</option>
          </select>
        </section>

        
        <section data-component-id="table-interactive" data-component-type="table" data-component-variant="interactive" className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-admin-light-surface-container-low border-b border-admin-light-outline-variant font-admin-label text-admin-label-md text-admin-light-on-surface-variant">
                  <th className="px-4 py-3">Complaint Ref</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Organization Concerned</th>
                  <th className="px-4 py-3">Assigned Officer</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-light-outline-variant font-admin-body text-admin-body-md">
                <tr className="hover:bg-admin-light-surface-container-low">
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-md text-admin-light-primary tabular-nums">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 0, 0)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant tabular-nums">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 0, 1)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 0, 2)}</td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 0, 3)}</td>
                  <td className="px-4 py-3 text-admin-light-on-surface-variant">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 0, 4)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-admin-light-warning-container text-admin-light-on-warning-container font-admin-label text-admin-label-sm">Received · Unreviewed</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href="/admin/complaints/review?ref=triage-0089" className="px-3 py-1 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-sm">Triage</Link>
                  </td>
                </tr>
                <tr className="hover:bg-admin-light-surface-container-low">
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-md text-admin-light-primary tabular-nums">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 1, 0)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant tabular-nums">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 1, 1)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 1, 2)}</td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 1, 3)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 1, 4)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-admin-light-secondary-container text-admin-light-on-secondary-container font-admin-label text-admin-label-sm">Under Investigation</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href="/admin/complaints/investigation?ref=investigate-0087" className="px-3 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Open Case</Link>
                  </td>
                </tr>
                <tr className="hover:bg-admin-light-surface-container-low">
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-md text-admin-light-primary tabular-nums">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 2, 0)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant tabular-nums">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 2, 1)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 2, 2)}</td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 2, 3)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 2, 4)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-admin-light-primary-container text-admin-light-on-primary-container font-admin-label text-admin-label-sm">Awaiting Org Response</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href="/admin/complaints/investigation?ref=investigate-0084" className="px-3 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Open Case</Link>
                  </td>
                </tr>
                <tr className="hover:bg-admin-light-surface-container-low">
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-md text-admin-light-primary tabular-nums">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 3, 0)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant tabular-nums">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 3, 1)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 3, 2)}</td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 3, 3)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("24_complaint_intake_and_review_queue", 0, 3, 4)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Awaiting Authorized Closure</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href="/admin/complaints/closure?ref=close-0079" className="px-3 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Review Closure</Link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  </div>


</div>; }
