"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import Link from "next/link";
import { getAdminSourceCell } from "@/services/admin.service";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin21CertificateRenewalManagement() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
          <div className="w-8 h-8 rounded-full bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center font-admin-label text-admin-label-sm shrink-0">AH</div>
          <div className="min-w-0"><p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("21_certificate_renewal_management", 0)}</p><p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate">Super Admin</p></div>
        </div>
      </div>
    </aside>

    <div className="flex-1 flex flex-col min-w-0">
      <header className="min-h-16 py-2 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
          <span>Certificates</span><span aria-hidden="true">/</span><span className="font-admin-label text-admin-label-md text-admin-light-primary">Renewal Management</span>
        </div>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">Certificate Renewal Management</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant">Review certificate renewal applications and submitted documents in accordance with approved DPA workflow rules.</p>
        </div>

        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-admin-light-surface-container-low border-b border-admin-light-outline-variant font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">
                  <th className="px-4 py-3">Renewal Ref</th>
                  <th className="px-4 py-3">Organization</th>
                  <th className="px-4 py-3">Existing Certificate</th>
                  <th className="px-4 py-3">Expiry Date</th>
                  <th className="px-4 py-3">Submitted Docs</th>
                  <th className="px-4 py-3">Review Status</th>
                  <th className="px-4 py-3 text-right">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-light-outline-variant font-admin-body text-admin-body-sm">
                <tr>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm text-admin-light-primary">{getAdminSourceCell("21_certificate_renewal_management", 0, 0, 0)}</td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("21_certificate_renewal_management", 0, 0, 1)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("21_certificate_renewal_management", 0, 0, 2)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm tabular-nums">{getAdminSourceCell("21_certificate_renewal_management", 0, 0, 3)}</td>
                  <td className="px-4 py-3 text-admin-light-success font-admin-label">{getAdminSourceCell("21_certificate_renewal_management", 0, 0, 4)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-admin-light-secondary-container text-admin-light-on-secondary-container font-admin-label text-admin-label-sm">Under Review</span></td>
                  <td className="px-4 py-3 text-right"><Link href="/admin/certificates/renewals?ref=ren-31" className="px-3 py-1 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-sm">Review Renewal</Link></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  </div>


</div>; }
