"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import { getAdminSourceCell } from "@/services/admin.service";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin61InternalUsersRolePermissions() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("61_internal_users_role_permissions", 0)}</p>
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
          <span>Admin Portal</span>
          <span aria-hidden="true">/</span>
          <span className="font-admin-label text-admin-label-md text-admin-light-primary">Users &amp; Role Permissions</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-admin bg-admin-light-primary-container text-admin-light-on-primary-container font-admin-label text-admin-label-sm">Restricted: Super Admin Only</span>
          <button type="button" className="px-3.5 py-1.5 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-sm hover:bg-admin-light-primary">+ Add Internal User</button>
        </div>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">Internal Users &amp; Role Permissions</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant">
            Administer internal DPA staff accounts (Super Admin, Admin, DPA Officer). Shared staff accounts are prohibited.
          </p>
        </div>

        
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-admin-light-surface-container-low border-b border-admin-light-outline-variant font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">
                  <th className="px-4 py-3">Staff Name</th>
                  <th className="px-4 py-3">Work Email</th>
                  <th className="px-4 py-3">Role Family</th>
                  <th className="px-4 py-3">Department / Queue</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last Activity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-light-outline-variant font-admin-body text-admin-body-sm">
                <tr>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("61_internal_users_role_permissions", 0, 0, 0)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("61_internal_users_role_permissions", 0, 0, 1)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-admin bg-admin-light-primary text-admin-light-on-primary font-admin-label text-admin-label-sm">Super Admin</span></td>
                  <td className="px-4 py-3">{getAdminSourceCell("61_internal_users_role_permissions", 0, 0, 3)}</td>
                  <td className="px-4 py-3"><span className="text-admin-light-success font-admin-label">Active</span></td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm tabular-nums">{getAdminSourceCell("61_internal_users_role_permissions", 0, 0, 5)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("61_internal_users_role_permissions", 0, 1, 0)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("61_internal_users_role_permissions", 0, 1, 1)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-admin bg-admin-light-secondary-container text-admin-light-on-secondary-container font-admin-label text-admin-label-sm">DPA Officer</span></td>
                  <td className="px-4 py-3">{getAdminSourceCell("61_internal_users_role_permissions", 0, 1, 3)}</td>
                  <td className="px-4 py-3"><span className="text-admin-light-success font-admin-label">Active</span></td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm tabular-nums">{getAdminSourceCell("61_internal_users_role_permissions", 0, 1, 5)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("61_internal_users_role_permissions", 0, 2, 0)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("61_internal_users_role_permissions", 0, 2, 1)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-admin bg-admin-light-secondary-container text-admin-light-on-secondary-container font-admin-label text-admin-label-sm">DPA Officer</span></td>
                  <td className="px-4 py-3">{getAdminSourceCell("61_internal_users_role_permissions", 0, 2, 3)}</td>
                  <td className="px-4 py-3"><span className="text-admin-light-success font-admin-label">Active</span></td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm tabular-nums">{getAdminSourceCell("61_internal_users_role_permissions", 0, 2, 5)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">Role &amp; Permission Matrix (Proposed Dimensions)</h2>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant">Final permission assignments per role remain configurable and subject to DPA approval.</p>
            </div>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-admin-body-sm">
              <thead>
                <tr className="border-b border-admin-light-outline-variant font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">
                  <th className="py-2 pr-4">Role Family</th>
                  <th className="py-2 px-3">View / Review</th>
                  <th className="py-2 px-3">Approve / Reject</th>
                  <th className="py-2 px-3">Assign Cases</th>
                  <th className="py-2 px-3">Export Reports</th>
                  <th className="py-2 px-3">Manage Users &amp; Settings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-light-outline-variant">
                <tr>
                  <td className="py-2.5 pr-4 font-admin-label text-admin-light-primary">{getAdminSourceCell("61_internal_users_role_permissions", 1, 0, 0)}</td>
                  <td className="py-2.5 px-3 text-admin-light-success">{getAdminSourceCell("61_internal_users_role_permissions", 1, 0, 1)}</td>
                  <td className="py-2.5 px-3 text-admin-light-success">{getAdminSourceCell("61_internal_users_role_permissions", 1, 0, 2)}</td>
                  <td className="py-2.5 px-3 text-admin-light-success">{getAdminSourceCell("61_internal_users_role_permissions", 1, 0, 3)}</td>
                  <td className="py-2.5 px-3 text-admin-light-success">{getAdminSourceCell("61_internal_users_role_permissions", 1, 0, 4)}</td>
                  <td className="py-2.5 px-3 text-admin-light-success">{getAdminSourceCell("61_internal_users_role_permissions", 1, 0, 5)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-admin-label text-admin-light-primary">{getAdminSourceCell("61_internal_users_role_permissions", 1, 1, 0)}</td>
                  <td className="py-2.5 px-3 text-admin-light-success">{getAdminSourceCell("61_internal_users_role_permissions", 1, 1, 1)}</td>
                  <td className="py-2.5 px-3 text-admin-light-primary">{getAdminSourceCell("61_internal_users_role_permissions", 1, 1, 2)}</td>
                  <td className="py-2.5 px-3 text-admin-light-success">{getAdminSourceCell("61_internal_users_role_permissions", 1, 1, 3)}</td>
                  <td className="py-2.5 px-3 text-admin-light-primary">{getAdminSourceCell("61_internal_users_role_permissions", 1, 1, 4)}</td>
                  <td className="py-2.5 px-3 text-admin-light-on-surface-variant">{getAdminSourceCell("61_internal_users_role_permissions", 1, 1, 5)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-admin-label text-admin-light-primary">{getAdminSourceCell("61_internal_users_role_permissions", 1, 2, 0)}</td>
                  <td className="py-2.5 px-3 text-admin-light-primary">{getAdminSourceCell("61_internal_users_role_permissions", 1, 2, 1)}</td>
                  <td className="py-2.5 px-3 text-admin-light-primary">{getAdminSourceCell("61_internal_users_role_permissions", 1, 2, 2)}</td>
                  <td className="py-2.5 px-3 text-admin-light-on-surface-variant">{getAdminSourceCell("61_internal_users_role_permissions", 1, 2, 3)}</td>
                  <td className="py-2.5 px-3 text-admin-light-primary">{getAdminSourceCell("61_internal_users_role_permissions", 1, 2, 4)}</td>
                  <td className="py-2.5 px-3 text-admin-light-error">{getAdminSourceCell("61_internal_users_role_permissions", 1, 2, 5)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  </div>


</div>; }
