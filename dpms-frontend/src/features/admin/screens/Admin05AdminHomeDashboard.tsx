"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import Link from "next/link";
import { getAdminSourceCell } from "@/services/admin.service";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin05AdminHomeDashboard() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
  <div className="min-h-[1024px] flex" data-stitch-vh="min-h-[1024px]===min-h-screen">
    
    <aside id="app-sidebar" className="w-[260px] shrink-0 min-h-[1024px] bg-admin-light-surface-container-lowest border-r border-admin-light-outline-variant hidden lg:flex flex-col justify-between" data-stitch-vh="min-h-[1024px]===min-h-screen">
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
            <div className="w-8 h-8 rounded-full bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center font-admin-label text-admin-label-sm shrink-0">AH</div>
            <div className="min-w-0">
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate" data-design-text-token="label-md">{getAdminSourceText("05_admin_home_dashboard", 0)}</p>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate" data-design-text-token="body-sm">Super Admin</p>
            </div>
          </div>
          <button type="button" aria-label="Sign Out" title="Sign Out" className="p-1.5 rounded-admin text-admin-light-on-surface-variant hover:bg-admin-light-surface-container hover:text-admin-light-error">
            <span className="material-symbols-outlined text-[18px]">logout</span>
          </button>
        </div>
      </div>
    </aside>

    
    <div className="flex-1 flex flex-col min-w-0">
      
      <header className="h-16 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <button type="button" className="lg:hidden p-2 rounded-admin text-admin-light-on-surface-variant hover:bg-admin-light-surface-container" aria-label="Open navigation">
            <span className="material-symbols-outlined text-[20px]">menu</span>
          </button>
          <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
            <span>Admin Portal</span>
            <span aria-hidden="true">/</span>
            <span className="font-admin-label text-admin-label-md text-admin-light-primary" data-design-text-token="label-md">Home</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative hidden md:flex items-center w-64">
            <span className="material-symbols-outlined absolute left-3 text-admin-light-on-surface-variant text-[18px]" aria-hidden="true">search</span>
            <input type="search" placeholder="Search organizations, cases..." className="w-full rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-low pl-9 pr-3 py-1.5 font-admin-body text-admin-body-sm text-admin-light-on-surface placeholder:text-admin-light-on-surface-variant focus:border-admin-light-secondary focus:ring-1 focus:ring-admin-light-secondary" />
          </div>
          <button type="button" aria-label="Notifications (4 unread)" className="relative p-2 rounded-admin text-admin-light-on-surface-variant hover:bg-admin-light-surface-container">
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-admin-light-error"></span>
          </button>
          <button type="button" aria-label="Help and Support" className="p-2 rounded-admin text-admin-light-on-surface-variant hover:bg-admin-light-surface-container">
            <span className="material-symbols-outlined text-[20px]">help_outline</span>
          </button>
          <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-admin-light-outline-variant">
            <div className="w-8 h-8 rounded-full bg-admin-light-secondary text-admin-light-on-secondary flex items-center justify-center font-admin-label text-admin-label-sm">AH</div>
            <div className="text-left">
              <p className="font-admin-label text-admin-label-sm text-admin-light-primary leading-none" data-design-text-token="label-sm">A. Hassan</p>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant leading-tight" data-design-text-token="body-sm">Super Admin</p>
            </div>
          </div>
        </div>
      </header>

      
      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-xl max-w-[1440px] w-full mx-auto">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary" data-design-text-token="headline-lg">DPA Operational Dashboard</h1>
            <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant" data-design-text-token="body-md">
              Real-time overview of registry applications, citizen complaints, compliance, certificates, and financial records.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-admin bg-admin-light-tertiary-container text-admin-light-on-tertiary-container font-admin-label text-admin-label-sm" data-design-text-token="label-sm">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">info</span>
              Demonstration Data
            </span>
            <select aria-label="Timeframe filter" className="rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest px-3 py-1.5 font-admin-label text-admin-label-md text-admin-light-primary">
              <option>Year-to-Date (2026)</option>
              <option>Last 12 Months</option>
              <option>Last 30 Days</option>
            </select>
          </div>
        </div>

        
        <section aria-label="Operational Overviews" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-admin-gutter-lg">
          
          <Link href="/admin/organizations" data-component-id="card-interactive" data-component-type="card" data-component-variant="interactive" className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4 flex flex-col gap-3 hover:border-admin-light-secondary transition-colors duration-admin-state-change">
            <div className="flex items-center justify-between">
              <span className="font-admin-title text-admin-title-md text-admin-light-primary" data-design-text-token="title-md">Organization Registry</span>
              <span className="material-symbols-outlined text-admin-light-secondary text-[20px]" aria-hidden="true">corporate_fare</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-admin-headline text-admin-headline-lg text-admin-light-primary tabular-nums" data-design-text-token="headline-lg">248</span>
              <span className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant" data-design-text-token="body-sm">Approved Organizations</span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-admin-light-outline-variant text-admin-body-sm">
              <span className="text-admin-light-on-surface-variant">Awaiting: <strong className="text-admin-light-primary tabular-nums">19</strong></span>
              <span className="text-admin-light-on-surface-variant">Under Review: <strong className="text-admin-light-primary tabular-nums">11</strong></span>
              <span className="text-admin-light-on-surface-variant">Returned: <strong className="text-admin-light-warning tabular-nums">7</strong></span>
              <span className="text-admin-light-on-surface-variant">Rejected: <strong className="text-admin-light-error tabular-nums">14</strong></span>
            </div>
          </Link>

          
          <Link href="/admin/complaints" data-component-id="card-interactive" data-component-type="card" data-component-variant="interactive" className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4 flex flex-col gap-3 hover:border-admin-light-secondary transition-colors duration-admin-state-change">
            <div className="flex items-center justify-between">
              <span className="font-admin-title text-admin-title-md text-admin-light-primary" data-design-text-token="title-md">Complaints</span>
              <span className="material-symbols-outlined text-admin-light-secondary text-[20px]" aria-hidden="true">gavel</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-admin-headline text-admin-headline-lg text-admin-light-primary tabular-nums" data-design-text-token="headline-lg">27</span>
              <span className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant" data-design-text-token="body-sm">Pending Complaints</span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-admin-light-outline-variant text-admin-body-sm">
              <span className="text-admin-light-on-surface-variant">Unreviewed: <strong className="text-admin-light-warning tabular-nums">9</strong></span>
              <span className="text-admin-light-on-surface-variant">Investigating: <strong className="text-admin-light-primary tabular-nums">12</strong></span>
              <span className="text-admin-light-on-surface-variant">Awaiting Info: <strong className="text-admin-light-primary tabular-nums">4</strong></span>
              <span className="text-admin-light-on-surface-variant">Closure: <strong className="text-admin-light-success tabular-nums">2</strong></span>
            </div>
          </Link>

          
          <Link href="/admin/compliance/builder" data-component-id="card-interactive" data-component-type="card" data-component-variant="interactive" className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4 flex flex-col gap-3 hover:border-admin-light-secondary transition-colors duration-admin-state-change">
            <div className="flex items-center justify-between">
              <span className="font-admin-title text-admin-title-md text-admin-light-primary" data-design-text-token="title-md">Compliance</span>
              <span className="material-symbols-outlined text-admin-light-secondary text-[20px]" aria-hidden="true">assignment_turned_in</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-admin-headline text-admin-headline-lg text-admin-light-primary tabular-nums" data-design-text-token="headline-lg">16</span>
              <span className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant" data-design-text-token="body-sm">Pending Submissions</span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-admin-light-outline-variant text-admin-body-sm">
              <span className="text-admin-light-on-surface-variant">Awaiting Rev: <strong className="text-admin-light-primary tabular-nums">8</strong></span>
              <span className="text-admin-light-on-surface-variant">Unresolved: <strong className="text-admin-light-warning tabular-nums">14</strong></span>
              <span className="text-admin-light-on-surface-variant">Evidence Due: <strong className="text-admin-light-primary tabular-nums">9</strong></span>
              <span className="text-admin-light-on-surface-variant">Action Rev: <strong className="text-admin-light-primary tabular-nums">5</strong></span>
            </div>
          </Link>

          
          <Link href="/admin/certificates/details" data-component-id="card-interactive" data-component-type="card" data-component-variant="interactive" className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4 flex flex-col gap-3 hover:border-admin-light-secondary transition-colors duration-admin-state-change">
            <div className="flex items-center justify-between">
              <span className="font-admin-title text-admin-title-md text-admin-light-primary" data-design-text-token="title-md">Certificates</span>
              <span className="material-symbols-outlined text-admin-light-tertiary text-[20px]" aria-hidden="true">workspace_premium</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-admin-headline text-admin-headline-lg text-admin-light-primary tabular-nums" data-design-text-token="headline-lg">231</span>
              <span className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant" data-design-text-token="body-sm">Active Certificates</span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-admin-light-outline-variant text-admin-body-sm">
              <span className="text-admin-light-on-surface-variant">Pending Issue: <strong className="text-admin-light-primary tabular-nums">6</strong></span>
              <span className="text-admin-light-on-surface-variant">Nearing Expiry: <strong className="text-admin-light-warning tabular-nums">18</strong></span>
              <span className="text-admin-light-on-surface-variant">Expired: <strong className="text-admin-light-error tabular-nums">12</strong></span>
              <span className="text-admin-light-secondary font-admin-label">View Registry →</span>
            </div>
          </Link>
        </section>

        
        <section aria-label="Secondary Operational Metrics" className="grid grid-cols-1 md:grid-cols-3 gap-admin-gutter-lg">
          <Link href="/admin/requests" className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4 flex items-center justify-between gap-4 hover:border-admin-light-secondary">
            <div>
              <p className="font-admin-label text-admin-label-md text-admin-light-on-surface-variant" data-design-text-token="label-md">DPA Requests</p>
              <p className="font-admin-headline text-admin-headline-md text-admin-light-primary tabular-nums mt-1" data-design-text-token="headline-md">14 Awaiting Response</p>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant mt-0.5" data-design-text-token="body-sm">5 New · 8 Received · 3 Overdue</p>
            </div>
            <span className="material-symbols-outlined text-admin-light-secondary text-[24px]" aria-hidden="true">forum</span>
          </Link>

          <Link href="/admin/breaches" className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4 flex items-center justify-between gap-4 hover:border-admin-light-secondary">
            <div>
              <p className="font-admin-label text-admin-label-md text-admin-light-on-surface-variant" data-design-text-token="label-md">Data Breach Reports</p>
              <p className="font-admin-headline text-admin-headline-md text-admin-light-primary tabular-nums mt-1" data-design-text-token="headline-md">4 Recent Reports</p>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant mt-0.5" data-design-text-token="body-sm">2 Awaiting Review · 3 Assessing</p>
            </div>
            <span className="material-symbols-outlined text-admin-light-warning text-[24px]" aria-hidden="true">report_problem</span>
          </Link>

          <Link href="/admin/finance" className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4 flex items-center justify-between gap-4 hover:border-admin-light-secondary">
            <div>
              <p className="font-admin-label text-admin-label-md text-admin-light-on-surface-variant" data-design-text-token="label-md">Finance Overview (Demo)</p>
              <p className="font-admin-headline text-admin-headline-md text-admin-light-primary tabular-nums mt-1" data-design-text-token="headline-md">11 Outstanding Invoices</p>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant mt-0.5" data-design-text-token="body-sm">219 Paid · 4 Failed · 2 Exceptions</p>
            </div>
            <span className="material-symbols-outlined text-admin-light-tertiary text-[24px]" aria-hidden="true">payments</span>
          </Link>
        </section>

        
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-admin-gutter-lg">
          
          <article className="xl:col-span-7 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4">
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary" data-design-text-token="title-lg">Registrations &amp; Complaints Trend (YTD 2026)</h2>
                <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant" data-design-text-token="body-sm">Monthly new organization applications vs. citizen complaints received</p>
              </div>
              <div className="flex items-center gap-4 text-admin-body-sm">
                <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-admin-sm bg-admin-light-primary"></span> Registrations</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-admin-sm bg-admin-teal"></span> Complaints</span>
              </div>
            </header>
            
            <div className="grid grid-cols-6 gap-3 items-end h-44 pt-4 border-b border-admin-light-outline-variant pb-2">
              <div className="flex flex-col items-center gap-1 h-full justify-end">
                <div className="flex items-end gap-1 h-32 w-full justify-center">
                  <div className="w-4 bg-admin-light-primary rounded-t" style={{ height: "55%" }} title="Jan Registrations: 22"></div>
                  <div className="w-4 bg-admin-teal rounded-t" style={{ height: "30%" }} title="Jan Complaints: 12"></div>
                </div>
                <span className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Jul</span>
              </div>
              <div className="flex flex-col items-center gap-1 h-full justify-end">
                <div className="flex items-end gap-1 h-32 w-full justify-center">
                  <div className="w-4 bg-admin-light-primary rounded-t" style={{ height: "70%" }} title="Aug Registrations: 28"></div>
                  <div className="w-4 bg-admin-teal rounded-t" style={{ height: "40%" }} title="Aug Complaints: 16"></div>
                </div>
                <span className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Aug</span>
              </div>
              <div className="flex flex-col items-center gap-1 h-full justify-end">
                <div className="flex items-end gap-1 h-32 w-full justify-center">
                  <div className="w-4 bg-admin-light-primary rounded-t" style={{ height: "62%" }} title="Sep Registrations: 25"></div>
                  <div className="w-4 bg-admin-teal rounded-t" style={{ height: "52%" }} title="Sep Complaints: 21"></div>
                </div>
                <span className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Sep</span>
              </div>
              <div className="flex flex-col items-center gap-1 h-full justify-end">
                <div className="flex items-end gap-1 h-32 w-full justify-center">
                  <div className="w-4 bg-admin-light-primary rounded-t" style={{ height: "85%" }} title="Oct Registrations: 34"></div>
                  <div className="w-4 bg-admin-teal rounded-t" style={{ height: "45%" }} title="Oct Complaints: 18"></div>
                </div>
                <span className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Oct</span>
              </div>
              <div className="flex flex-col items-center gap-1 h-full justify-end">
                <div className="flex items-end gap-1 h-32 w-full justify-center">
                  <div className="w-4 bg-admin-light-primary rounded-t" style={{ height: "78%" }} title="Nov Registrations: 31"></div>
                  <div className="w-4 bg-admin-teal rounded-t" style={{ height: "60%" }} title="Nov Complaints: 24"></div>
                </div>
                <span className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Nov</span>
              </div>
              <div className="flex flex-col items-center gap-1 h-full justify-end">
                <div className="flex items-end gap-1 h-32 w-full justify-center">
                  <div className="w-4 bg-admin-light-primary rounded-t" style={{ height: "92%" }} title="Dec Registrations: 37"></div>
                  <div className="w-4 bg-admin-teal rounded-t" style={{ height: "48%" }} title="Dec Complaints: 19"></div>
                </div>
                <span className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Dec</span>
              </div>
            </div>
          </article>

          
          <article className="xl:col-span-5 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4">
            <header className="flex items-center justify-between">
              <div>
                <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary" data-design-text-token="title-lg">Officer Workload</h2>
                <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant" data-design-text-token="body-sm">Active assignments permitted by your role</p>
              </div>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-admin-light-outline-variant text-admin-light-on-surface-variant font-admin-label text-admin-label-sm">
                    <th className="pb-2">Officer</th>
                    <th className="pb-2 text-right">Apps</th>
                    <th className="pb-2 text-right">Complaints</th>
                    <th className="pb-2 text-right">Pending</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-admin-light-outline-variant font-admin-body text-admin-body-sm">
                  <tr>
                    <td className="py-2.5 font-admin-label text-admin-light-primary">{getAdminSourceCell("05_admin_home_dashboard", 0, 0, 0)}</td>
                    <td className="py-2.5 text-right tabular-nums">{getAdminSourceCell("05_admin_home_dashboard", 0, 0, 1)}</td>
                    <td className="py-2.5 text-right tabular-nums">{getAdminSourceCell("05_admin_home_dashboard", 0, 0, 2)}</td>
                    <td className="py-2.5 text-right tabular-nums">{getAdminSourceCell("05_admin_home_dashboard", 0, 0, 3)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-admin-label text-admin-light-primary">{getAdminSourceCell("05_admin_home_dashboard", 0, 1, 0)}</td>
                    <td className="py-2.5 text-right tabular-nums">{getAdminSourceCell("05_admin_home_dashboard", 0, 1, 1)}</td>
                    <td className="py-2.5 text-right tabular-nums">{getAdminSourceCell("05_admin_home_dashboard", 0, 1, 2)}</td>
                    <td className="py-2.5 text-right tabular-nums">{getAdminSourceCell("05_admin_home_dashboard", 0, 1, 3)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-admin-label text-admin-light-primary">{getAdminSourceCell("05_admin_home_dashboard", 0, 2, 0)}</td>
                    <td className="py-2.5 text-right tabular-nums">{getAdminSourceCell("05_admin_home_dashboard", 0, 2, 1)}</td>
                    <td className="py-2.5 text-right tabular-nums">{getAdminSourceCell("05_admin_home_dashboard", 0, 2, 2)}</td>
                    <td className="py-2.5 text-right tabular-nums">{getAdminSourceCell("05_admin_home_dashboard", 0, 2, 3)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-admin-label text-admin-light-primary">{getAdminSourceCell("05_admin_home_dashboard", 0, 3, 0)}</td>
                    <td className="py-2.5 text-right tabular-nums">{getAdminSourceCell("05_admin_home_dashboard", 0, 3, 1)}</td>
                    <td className="py-2.5 text-right tabular-nums">{getAdminSourceCell("05_admin_home_dashboard", 0, 3, 2)}</td>
                    <td className="py-2.5 text-right tabular-nums">{getAdminSourceCell("05_admin_home_dashboard", 0, 3, 3)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>
        </section>

        
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
          <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary" data-design-text-token="title-lg">Recent Operational Activity</h2>
          <div className="divide-y divide-admin-light-outline-variant">
            <div className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded-admin bg-admin-light-secondary-container text-admin-light-on-secondary-container font-admin-mono text-admin-mono-sm">{getAdminSourceText("05_admin_home_dashboard", 1)}</span>
                <span className="font-admin-body text-admin-body-md text-admin-light-on-surface">{getAdminSourceText("05_admin_home_dashboard", 2)}</span>
              </div>
              <span className="font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant tabular-nums">Today, 11:42 EAT</span>
            </div>
            <div className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded-admin bg-admin-light-warning-container text-admin-light-on-warning-container font-admin-mono text-admin-mono-sm">{getAdminSourceText("05_admin_home_dashboard", 3)}</span>
                <span className="font-admin-body text-admin-body-md text-admin-light-on-surface">New citizen complaint received regarding unauthorized SMS marketing</span>
              </div>
              <span className="font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant tabular-nums">Today, 10:15 EAT</span>
            </div>
            <div className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded-admin bg-admin-light-success-container text-admin-light-on-success-container font-admin-mono text-admin-mono-sm">{getAdminSourceText("05_admin_home_dashboard", 4)}</span>
                <span className="font-admin-body text-admin-body-md text-admin-light-on-surface">Certificate issued for Dahabshiil Bank International after payment confirmation</span>
              </div>
              <span className="font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant tabular-nums">Yesterday, 16:20 EAT</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>


</div>; }
