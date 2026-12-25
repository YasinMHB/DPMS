"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import Link from "next/link";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin04AccessRestricted() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
            <div className="w-8 h-8 rounded-full bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center font-admin-label text-admin-label-sm shrink-0">YN</div>
            <div className="min-w-0">
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("04_access_restricted", 0)}</p>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate">DPA Officer</p>
            </div>
          </div>
        </div>
      </div>
    </aside>

    
    <div className="flex-1 flex flex-col min-w-0">
      <header className="min-h-16 py-2 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex flex-wrap items-center justify-between gap-3">
        <span className="font-admin-label text-admin-label-md text-admin-light-primary">Access Restricted</span>
        <span className="px-2.5 py-1 rounded-admin bg-admin-light-surface-container text-admin-light-primary font-admin-label text-admin-label-sm">Current Role: DPA Officer</span>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <section className="max-w-lg w-full bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-8 text-center flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-admin-light-error-container text-admin-light-on-error-container flex items-center justify-center">
            <span className="material-symbols-outlined text-[28px]" aria-hidden="true">gpp_maybe</span>
          </div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">Access Restricted</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant">
            Your current role (<strong>DPA Officer</strong>) does not have permission to view this administrative module or confidential record. No restricted record details are displayed.
          </p>
          <div className="p-3.5 rounded-admin bg-admin-light-surface-container-low border border-admin-light-outline-variant text-admin-body-sm text-admin-light-on-surface-variant w-full">
            If you require access for an assigned regulatory duty, contact your Super Admin or authorized DPA administrator.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/admin/dashboard" className="px-4 py-2 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-md hover:bg-admin-light-primary">Return to Dashboard</Link>
          </div>
        </section>
      </main>
    </div>
  </div>


</div>; }
