"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import { getAdminSourceCell } from "@/services/admin.service";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin71AuditLogOverview() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("71_audit_log_overview", 0)}</p>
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
      <header className="h-16 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
          <span>Admin Portal</span>
          <span aria-hidden="true">/</span>
          <span className="font-admin-label text-admin-label-md text-admin-light-primary">Audit Log</span>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-admin bg-admin-light-surface-container text-admin-light-on-surface-variant font-admin-label text-admin-label-sm">
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">verified_user</span>
          Read-Only Immutable Record
        </span>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">System Audit Log</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant">
            Chronological record of authentication events, application reviews, certificate issuances, role changes, and exports. Audit records cannot be edited or erased.
          </p>
        </div>

        
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
          <input type="search" placeholder="Filter by actor, record ref, or event..." className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm" />
          <select aria-label="Module filter" className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm">
            <option>All Modules</option>
            <option>Authentication</option>
            <option>Organization Approval</option>
            <option>Certificates</option>
            <option>Complaints</option>
            <option>Users &amp; Roles</option>
          </select>
          <select aria-label="Event category filter" className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm">
            <option>All Event Types</option>
            <option>Privileged Action</option>
            <option>Decision / Approval</option>
            <option>Document Access</option>
            <option>Report Export</option>
          </select>
          <input type="date" aria-label="Date filter" className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm" />
        </section>

        
        <section data-component-id="table-interactive" data-component-type="table" data-component-variant="interactive" className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-admin-light-surface-container-low border-b border-admin-light-outline-variant font-admin-label text-admin-label-md text-admin-light-on-surface-variant">
                  <th className="px-4 py-3">Event Ref</th>
                  <th className="px-4 py-3">Actor &amp; Role</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Module</th>
                  <th className="px-4 py-3">Related Record</th>
                  <th className="px-4 py-3">Timestamp (EAT)</th>
                  <th className="px-4 py-3">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-light-outline-variant font-admin-body text-admin-body-sm">
                <tr className="hover:bg-admin-light-surface-container-low">
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm text-admin-light-primary">{getAdminSourceCell("71_audit_log_overview", 0, 0, 0)}</td>
                  <td className="px-4 py-3">{getAdminSourceText("71_audit_log_overview", 1)}<span className="text-admin-light-on-surface-variant">(Super Admin)</span></td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("71_audit_log_overview", 0, 0, 2)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("71_audit_log_overview", 0, 0, 3)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("71_audit_log_overview", 0, 0, 4)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm tabular-nums">{getAdminSourceCell("71_audit_log_overview", 0, 0, 5)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Success</span></td>
                </tr>
                <tr className="hover:bg-admin-light-surface-container-low">
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm text-admin-light-primary">{getAdminSourceCell("71_audit_log_overview", 0, 1, 0)}</td>
                  <td className="px-4 py-3">{getAdminSourceText("71_audit_log_overview", 2)}<span className="text-admin-light-on-surface-variant">(DPA Officer)</span></td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("71_audit_log_overview", 0, 1, 2)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("71_audit_log_overview", 0, 1, 3)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("71_audit_log_overview", 0, 1, 4)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm tabular-nums">{getAdminSourceCell("71_audit_log_overview", 0, 1, 5)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Authorized</span></td>
                </tr>
                <tr className="hover:bg-admin-light-surface-container-low">
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm text-admin-light-primary">{getAdminSourceCell("71_audit_log_overview", 0, 2, 0)}</td>
                  <td className="px-4 py-3">{getAdminSourceText("71_audit_log_overview", 3)}<span className="text-admin-light-on-surface-variant">(DPA Officer)</span></td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("71_audit_log_overview", 0, 2, 2)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("71_audit_log_overview", 0, 2, 3)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("71_audit_log_overview", 0, 2, 4)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm tabular-nums">{getAdminSourceCell("71_audit_log_overview", 0, 2, 5)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Recorded</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  </div>


</div>; }
