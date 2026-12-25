"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin18CertificateDetailsVerification() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="w-8 h-8 rounded-full bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center font-admin-label text-admin-label-sm shrink-0">AH</div>
          <div className="min-w-0">
            <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("18_certificate_details_verification", 0)}</p>
            <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate">Super Admin</p>
          </div>
        </div>
      </div>
    </aside>

    <div className="flex-1 flex flex-col min-w-0">
      <header className="min-h-16 py-2 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
          <span>Certificates</span>
          <span aria-hidden="true">/</span>
          <span className="font-admin-mono text-admin-mono-md text-admin-light-primary">{getAdminSourceText("18_certificate_details_verification", 1)}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="px-3 py-1.5 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm">Copy Verification Link</button>
          <button type="button" className="px-3.5 py-1.5 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-sm">Download Certificate PDF</button>
        </div>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-admin-gutter-lg">
          <section className="xl:col-span-8 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-6 flex flex-col gap-4">
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-admin-light-outline-variant pb-3">
              <div>
                <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">{getAdminSourceText("18_certificate_details_verification", 2)}</h1>
                <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant">Dahabshiil Bank International · Reg # REG-SO-2018-0412</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Active Certificate</span>
            </header>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-admin-body-sm">
              <div><dt className="text-admin-light-on-surface-variant">Issue Date</dt><dd className="font-admin-mono text-admin-mono-md text-admin-light-primary">{getAdminSourceText("18_certificate_details_verification", 3)}</dd></div>
              <div><dt className="text-admin-light-on-surface-variant">Expiry Date</dt><dd className="font-admin-mono text-admin-mono-md text-admin-light-primary">{getAdminSourceText("18_certificate_details_verification", 4)}</dd></div>
              <div><dt className="text-admin-light-on-surface-variant">Related Approval Record</dt><dd className="font-admin-mono text-admin-mono-sm text-admin-light-secondary">{getAdminSourceText("18_certificate_details_verification", 5)}</dd></div>
              <div><dt className="text-admin-light-on-surface-variant">Related Payment Record</dt><dd className="font-admin-mono text-admin-mono-sm text-admin-light-success">PAY-2026-0412 (Paid)</dd></div>
            </dl>
          </section>

          <aside className="xl:col-span-4 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-6 flex flex-col items-center text-center gap-3">
            <span className="material-symbols-outlined text-admin-light-primary text-[84px]" aria-hidden="true">qr_code_2</span>
            <p className="font-admin-title text-admin-title-md text-admin-light-primary">Public Verification QR</p>
            <p className="font-admin-mono text-admin-mono-sm text-admin-light-on-surface-variant break-all">{getAdminSourceText("18_certificate_details_verification", 6)}</p>
            <button type="button" className="mt-2 w-full py-2 rounded-admin border border-admin-light-outline-variant font-admin-label text-admin-label-sm text-admin-light-primary hover:bg-admin-light-surface-container">View Certificate History</button>
          </aside>
        </div>
      </main>
    </div>
  </div>


</div>; }
