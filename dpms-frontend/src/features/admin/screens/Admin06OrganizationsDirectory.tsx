"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import Link from "next/link";
import { getAdminSourceCell } from "@/services/admin.service";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin06OrganizationsDirectory() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("06_organizations_directory", 0)}</p>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate">Super Admin</p>
            </div>
          </div>
        </div>
      </div>
    </aside>

    
    <div className="flex-1 flex flex-col min-w-0">
      <header className="min-h-16 py-2 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
          <span>Admin Portal</span>
          <span aria-hidden="true">/</span>
          <span className="font-admin-label text-admin-label-md text-admin-light-primary">Organizations Directory</span>
        </div>
        <button type="button" className="px-3 py-1.5 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Export Registry</button>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">Registry of Data Controllers &amp; Processors</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant">Central directory of registered and applicant organizations across Somalia.</p>
        </div>

        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4 grid grid-cols-1 md:grid-cols-5 gap-3">
          <input type="search" placeholder="Search name or reg number..." className="md:col-span-2 rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm" />
          <select aria-label="Organization type" className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm">
            <option>All Types</option>
            <option>Bank / Financial</option>
            <option>Telecommunications</option>
            <option>Hospital / Healthcare</option>
          </select>
          <select aria-label="Registration status" className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm">
            <option>All Reg Statuses</option>
            <option>Approved</option>
            <option>Under Review</option>
          </select>
          <button type="button" className="px-3 py-2 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Clear Filters</button>
        </section>

        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-admin-light-surface-container-low border-b border-admin-light-outline-variant font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">
                  <th className="px-4 py-3">Organization Name</th>
                  <th className="px-4 py-3">Reg Number</th>
                  <th className="px-4 py-3">Type &amp; Sector</th>
                  <th className="px-4 py-3">DP Role</th>
                  <th className="px-4 py-3">Reg Status</th>
                  <th className="px-4 py-3">Certificate</th>
                  <th className="px-4 py-3 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-light-outline-variant font-admin-body text-admin-body-sm">
                <tr>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("06_organizations_directory", 0, 0, 0)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("06_organizations_directory", 0, 0, 1)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("06_organizations_directory", 0, 0, 2)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("06_organizations_directory", 0, 0, 3)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Approved</span></td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Active</span></td>
                  <td className="px-4 py-3 text-right"><Link href="/admin/organizations/record" className="font-admin-label text-admin-light-secondary hover:underline">Open Record</Link></td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("06_organizations_directory", 0, 1, 0)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("06_organizations_directory", 0, 1, 1)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("06_organizations_directory", 0, 1, 2)}</td>
                  <td className="px-4 py-3">{getAdminSourceCell("06_organizations_directory", 0, 1, 3)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Approved</span></td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-admin-light-warning-container text-admin-light-on-warning-container font-admin-label text-admin-label-sm">Pending Issue</span></td>
                  <td className="px-4 py-3 text-right"><Link href="/admin/organizations/record" className="font-admin-label text-admin-light-secondary hover:underline">Open Record</Link></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  </div>


</div>; }
