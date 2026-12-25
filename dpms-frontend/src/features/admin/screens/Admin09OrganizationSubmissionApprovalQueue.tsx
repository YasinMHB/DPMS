"use client";
import { ConnectedWorkflows } from "@/features/integration/ConnectedWorkflows";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import Link from "next/link";
import { getAdminSourceCell } from "@/services/admin.service";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin09OrganizationSubmissionApprovalQueue() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
  <div className="min-h-[1024px] flex" data-stitch-vh="min-h-[1024px]===min-h-screen">
    
    <aside className="w-[260px] shrink-0 min-h-[1024px] bg-admin-light-surface-container-lowest border-r border-admin-light-outline-variant hidden lg:flex flex-col justify-between" data-stitch-vh="min-h-[1024px]===min-h-screen">
      <div>
        <div className="px-4 py-4 border-b border-admin-light-outline-variant flex items-center gap-3">
          <div className="w-9 h-9 rounded-admin bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">shield</span>
          </div>
          <div className="min-w-0">
            <p className="font-admin-headline text-admin-label-md text-admin-light-primary truncate" data-design-text-token="label-md">SOMALI DPA</p>
            <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate" data-design-text-token="body-sm">DPMS · Admin Portal</p>
          </div>
        </div>
        <AdminNavigation />
      </div>
      <div className="p-3 border-t border-admin-light-outline-variant bg-admin-light-surface-container-low">
        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center font-admin-label text-admin-label-sm shrink-0">HW</div>
            <div className="min-w-0">
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate" data-design-text-token="label-md">{getAdminSourceText("09_organization_submission_approval_queue", 0)}</p>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate" data-design-text-token="body-sm">DPA Officer</p>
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
        <div className="flex items-center gap-3">
          <button type="button" className="lg:hidden p-2 rounded-admin text-admin-light-on-surface-variant hover:bg-admin-light-surface-container" aria-label="Open navigation">
            <span className="material-symbols-outlined text-[20px]">menu</span>
          </button>
          <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
            <span>Admin Portal</span>
            <span aria-hidden="true">/</span>
            <span className="font-admin-label text-admin-label-md text-admin-light-primary" data-design-text-token="label-md">Organization Submission Approval</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Notifications" className="p-2 rounded-admin text-admin-light-on-surface-variant hover:bg-admin-light-surface-container">
            <span className="material-symbols-outlined text-[20px]">notifications</span>
          </button>
          <button type="button" aria-label="Help" className="p-2 rounded-admin text-admin-light-on-surface-variant hover:bg-admin-light-surface-container">
            <span className="material-symbols-outlined text-[20px]">help_outline</span>
          </button>
          <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-admin-light-outline-variant">
            <div className="w-8 h-8 rounded-full bg-admin-light-secondary text-admin-light-on-secondary flex items-center justify-center font-admin-label text-admin-label-sm">HW</div>
            <div className="text-left">
              <p className="font-admin-label text-admin-label-sm text-admin-light-primary leading-none">H. Warsame</p>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant leading-tight">DPA Officer</p>
            </div>
          </div>
        </div>
      </header>

      
      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
<ConnectedWorkflows view="staff-applications" />
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary" data-design-text-token="headline-lg">Organization Submission Approval Queue</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant" data-design-text-token="body-md">
            Review submitted data controller and processor registration applications. Original submissions are preserved as immutable snapshots.
          </p>
        </div>

        
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4 flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Application status filters">
            <button type="button" className="px-3 py-1.5 rounded-admin bg-admin-light-primary text-admin-light-on-primary font-admin-label text-admin-label-md">All (37)</button>
            <button type="button" className="px-3 py-1.5 rounded-admin bg-admin-light-surface-container text-admin-light-on-surface hover:bg-admin-light-surface-container-high font-admin-label text-admin-label-md">Submitted (12)</button>
            <button type="button" className="px-3 py-1.5 rounded-admin bg-admin-light-surface-container text-admin-light-on-surface hover:bg-admin-light-surface-container-high font-admin-label text-admin-label-md">Under Review (11)</button>
            <button type="button" className="px-3 py-1.5 rounded-admin bg-admin-light-surface-container text-admin-light-on-surface hover:bg-admin-light-surface-container-high font-admin-label text-admin-label-md">More Info Required (7)</button>
            <button type="button" className="px-3 py-1.5 rounded-admin bg-admin-light-surface-container text-admin-light-on-surface hover:bg-admin-light-surface-container-high font-admin-label text-admin-label-md">Approved (5)</button>
            <button type="button" className="px-3 py-1.5 rounded-admin bg-admin-light-surface-container text-admin-light-on-surface hover:bg-admin-light-surface-container-high font-admin-label text-admin-label-md">Rejected (2)</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative md:col-span-2 flex items-center">
              <span className="material-symbols-outlined absolute left-3 text-admin-light-on-surface-variant text-[18px]" aria-hidden="true">search</span>
              <input type="search" placeholder="Search by application ref or organization name..." className="w-full rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest pl-9 pr-3 py-2 font-admin-body text-admin-body-md text-admin-light-on-surface" />
            </div>
            <select aria-label="Organization type filter" className="rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest px-3 py-2 font-admin-body text-admin-body-md text-admin-light-on-surface">
              <option>All Organization Types</option>
              <option>Bank / Financial Institution</option>
              <option>Telecommunications Company</option>
              <option>Hospital / Healthcare</option>
              <option>Government Institution</option>
            </select>
            <select aria-label="Assigned reviewer filter" className="rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest px-3 py-2 font-admin-body text-admin-body-md text-admin-light-on-surface">
              <option>All Assigned Reviewers</option>
              <option>{getAdminSourceText("09_organization_submission_approval_queue", 1)}</option>
              <option>{getAdminSourceText("09_organization_submission_approval_queue", 2)}</option>
              <option>Unassigned</option>
            </select>
          </div>
        </section>

        
        <section data-component-id="table-interactive" data-component-type="table" data-component-variant="interactive" className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-admin-light-surface-container-low border-b border-admin-light-outline-variant">
                  <th scope="col" className="px-4 py-3 font-admin-label text-admin-label-md text-admin-light-on-surface-variant">Application Ref</th>
                  <th scope="col" className="px-4 py-3 font-admin-label text-admin-label-md text-admin-light-on-surface-variant">Organization Name</th>
                  <th scope="col" className="px-4 py-3 font-admin-label text-admin-label-md text-admin-light-on-surface-variant">Type</th>
                  <th scope="col" className="px-4 py-3 font-admin-label text-admin-label-md text-admin-light-on-surface-variant">Submitted</th>
                  <th scope="col" className="px-4 py-3 font-admin-label text-admin-label-md text-admin-light-on-surface-variant">Status</th>
                  <th scope="col" className="px-4 py-3 font-admin-label text-admin-label-md text-admin-light-on-surface-variant">Reviewer</th>
                  <th scope="col" className="px-4 py-3 font-admin-label text-admin-label-md text-admin-light-on-surface-variant">Progress</th>
                  <th scope="col" className="px-4 py-3 font-admin-label text-admin-label-md text-admin-light-on-surface-variant text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-light-outline-variant font-admin-body text-admin-body-md">
                <tr className="hover:bg-admin-light-surface-container-low">
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-md text-admin-light-primary tabular-nums">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 0, 0)}</td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 0, 1)}</td>
                  <td className="px-4 py-3 text-admin-light-on-surface-variant">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 0, 2)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant tabular-nums">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 0, 3)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-admin-light-secondary-container text-admin-light-on-secondary-container font-admin-label text-admin-label-sm">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">pending</span> Under Review
                    </span>
                  </td>
                  <td className="px-4 py-3">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 0, 5)}</td>
                  <td className="px-4 py-3 tabular-nums text-admin-body-sm">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 0, 6)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href="/admin/applications/review?ref=0142" className="inline-flex items-center gap-1 px-3 py-1 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-sm hover:bg-admin-light-primary">Review</Link>
                  </td>
                </tr>
                <tr className="hover:bg-admin-light-surface-container-low">
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-md text-admin-light-primary tabular-nums">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 1, 0)}</td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 1, 1)}</td>
                  <td className="px-4 py-3 text-admin-light-on-surface-variant">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 1, 2)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant tabular-nums">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 1, 3)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-admin-light-primary-container text-admin-light-on-primary-container font-admin-label text-admin-label-sm">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">inbox</span> Submitted
                    </span>
                  </td>
                  <td className="px-4 py-3 text-admin-light-on-surface-variant">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 1, 5)}</td>
                  <td className="px-4 py-3 tabular-nums text-admin-body-sm">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 1, 6)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href="/admin/applications/review?ref=0141" className="inline-flex items-center gap-1 px-3 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Assign &amp; Review</Link>
                  </td>
                </tr>
                <tr className="hover:bg-admin-light-surface-container-low">
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-md text-admin-light-primary tabular-nums">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 2, 0)}</td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 2, 1)}</td>
                  <td className="px-4 py-3 text-admin-light-on-surface-variant">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 2, 2)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant tabular-nums">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 2, 3)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-admin-light-warning-container text-admin-light-on-warning-container font-admin-label text-admin-label-sm">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">info</span> More Info Required
                    </span>
                  </td>
                  <td className="px-4 py-3">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 2, 5)}</td>
                  <td className="px-4 py-3 tabular-nums text-admin-body-sm">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 2, 6)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href="/admin/applications/review?ref=0139" className="inline-flex items-center gap-1 px-3 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Inspect</Link>
                  </td>
                </tr>
                <tr className="hover:bg-admin-light-surface-container-low">
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-md text-admin-light-primary tabular-nums">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 3, 0)}</td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 3, 1)}</td>
                  <td className="px-4 py-3 text-admin-light-on-surface-variant">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 3, 2)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant tabular-nums">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 3, 3)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">check_circle</span> Approved
                    </span>
                  </td>
                  <td className="px-4 py-3">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 3, 5)}</td>
                  <td className="px-4 py-3 tabular-nums text-admin-body-sm">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 3, 6)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href="/admin/applications/review?ref=0136" className="inline-flex items-center gap-1 px-3 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">View Record</Link>
                  </td>
                </tr>
                <tr className="hover:bg-admin-light-surface-container-low">
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-md text-admin-light-primary tabular-nums">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 4, 0)}</td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 4, 1)}</td>
                  <td className="px-4 py-3 text-admin-light-on-surface-variant">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 4, 2)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant tabular-nums">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 4, 3)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-admin-light-error-container text-admin-light-on-error-container font-admin-label text-admin-label-sm">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">cancel</span> Rejected
                    </span>
                  </td>
                  <td className="px-4 py-3">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 4, 5)}</td>
                  <td className="px-4 py-3 tabular-nums text-admin-body-sm">{getAdminSourceCell("09_organization_submission_approval_queue", 0, 4, 6)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href="/admin/applications/review?ref=0132" className="inline-flex items-center gap-1 px-3 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">View Decision</Link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div className="px-4 py-3 border-t border-admin-light-outline-variant bg-admin-light-surface-container-low flex flex-wrap items-center justify-between gap-2">
            <span className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant tabular-nums">Showing 1–5 of 37 applications</span>
            <div className="flex items-center gap-1">
              <button type="button" disabled className="px-2.5 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-on-surface-variant opacity-50 font-admin-label text-admin-label-sm">Previous</button>
              <button type="button" className="px-2.5 py-1 rounded-admin bg-admin-light-primary text-admin-light-on-primary font-admin-label text-admin-label-sm">1</button>
              <button type="button" className="px-2.5 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">2</button>
              <button type="button" className="px-2.5 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Next</button>
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>


</div>; }
