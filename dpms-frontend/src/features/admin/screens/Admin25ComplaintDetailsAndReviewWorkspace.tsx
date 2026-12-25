"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import Link from "next/link";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin25ComplaintDetailsAndReviewWorkspace() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("25_complaint_details_and_review_workspace", 0)}</p>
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
          <Link href="/admin/applications" className="text-admin-light-secondary font-admin-label hover:underline">Complaints</Link>
          <span aria-hidden="true">/</span>
          <span className="font-admin-mono text-admin-mono-md text-admin-light-primary">{getAdminSourceText("25_complaint_details_and_review_workspace", 1)}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-admin bg-admin-light-error-container text-admin-light-on-error-container font-admin-label text-admin-label-sm">
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">lock</span>
            Restricted Citizen PII · Authorized Officer View
          </span>
        </div>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">{getAdminSourceText("25_complaint_details_and_review_workspace", 2)}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-admin-light-secondary-container text-admin-light-on-secondary-container font-admin-label text-admin-label-sm">Under Investigation</span>
            </div>
            <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant mt-1">
              Organization Concerned: <strong className="text-admin-light-primary">Premier Bank Somalia</strong>{getAdminSourceText("25_complaint_details_and_review_workspace", 3)}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="px-3.5 py-2 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-md hover:bg-admin-light-surface-container">Request Citizen Info</button>
            <button type="button" className="px-3.5 py-2 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-md hover:bg-admin-light-primary">Open Investigation Workspace</button>
          </div>
        </section>

        
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-admin-gutter-lg">
          <div className="xl:col-span-7 flex flex-col gap-admin-gutter-lg">
            
            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
              <header className="flex items-center justify-between border-b border-admin-light-outline-variant pb-2.5">
                <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">1. Complainant Information (Confidential)</h2>
                <span className="font-admin-label text-admin-label-sm text-admin-light-error">Do not disclose to organization</span>
              </header>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-admin-body text-admin-body-sm">
                <div><dt className="text-admin-light-on-surface-variant">Full Name</dt><dd className="font-admin-label text-admin-light-primary">Sahra Omar Warsame</dd></div>
                <div><dt className="text-admin-light-on-surface-variant">Preferred Contact</dt><dd className="font-admin-label text-admin-light-primary">{getAdminSourceText("25_complaint_details_and_review_workspace", 4)}</dd></div>
                <div><dt className="text-admin-light-on-surface-variant">Phone &amp; District</dt><dd className="text-admin-light-primary">+252 61 555 0148 · Waberi, Mogadishu</dd></div>
                <div><dt className="text-admin-light-on-surface-variant">On Behalf of Another?</dt><dd className="text-admin-light-primary">No (Self)</dd></div>
              </dl>
            </article>

            
            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
              <header className="border-b border-admin-light-outline-variant pb-2.5">
                <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">2. Complaint Category &amp; 3. Incident Details</h2>
              </header>
              <p className="font-admin-label text-admin-label-md text-admin-light-primary">Category: Personal information shared without authorization</p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-admin-body text-admin-body-sm">
                <div><dt className="text-admin-light-on-surface-variant">Incident Date / Discovery Date</dt><dd className="font-admin-mono text-admin-mono-sm text-admin-light-primary">{getAdminSourceText("25_complaint_details_and_review_workspace", 5)}</dd></div>
                <div><dt className="text-admin-light-on-surface-variant">Channel &amp; Data Involved</dt><dd className="text-admin-light-primary">Telephone/SMS · Full name, Phone, Financial</dd></div>
              </dl>
              <p className="font-admin-body text-admin-body-md text-admin-light-on-surface">
                Complainant reports receiving third-party loan marketing messages referencing account details held exclusively with Premier Bank Somalia.
              </p>
            </article>

            
            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
              <header className="border-b border-admin-light-outline-variant pb-2.5">
                <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">4. Impact &amp; 6. Requested Action</h2>
              </header>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface">
                <strong>Reported Impact:</strong> Unwanted calls/messages, loss of privacy · <strong>Continuing:</strong> Yes · <strong>Organization Contacted:</strong> Yes (no response received).
              </p>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface">
                <strong>Requested Action:</strong> Investigate incident; ask organization to explain; help stop unauthorized sharing.
              </p>
            </article>
          </div>

          
          <div className="xl:col-span-5 flex flex-col gap-admin-gutter-lg">
            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
              <header className="border-b border-admin-light-outline-variant pb-2.5">
                <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">5. Supporting Evidence</h2>
              </header>
              <div className="flex flex-col gap-2">
                <div className="p-3 rounded-admin border border-admin-light-outline-variant flex items-center justify-between gap-2">
                  <div>
                    <p className="font-admin-mono text-admin-mono-sm text-admin-light-primary">sms_screenshot_01.png</p>
                    <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant">Screenshot · Restricted Evidence</p>
                  </div>
                  <button type="button" className="px-2.5 py-1 rounded-admin border border-admin-light-outline-variant font-admin-label text-admin-label-sm text-admin-light-secondary">Preview</button>
                </div>
                <div className="p-3 rounded-admin border border-admin-light-outline-variant flex items-center justify-between gap-2">
                  <div>
                    <p className="font-admin-mono text-admin-mono-sm text-admin-light-primary">bank_inquiry_email.pdf</p>
                    <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant">Email PDF · Restricted Evidence</p>
                  </div>
                  <button type="button" className="px-2.5 py-1 rounded-admin border border-admin-light-outline-variant font-admin-label text-admin-label-sm text-admin-light-secondary">Preview</button>
                </div>
              </div>
            </article>

            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-2">
              <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">7. Declaration &amp; Consent</h2>
              <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant">
                Accuracy declaration and DPA review acknowledgment confirmed by <strong>Sahra Omar Warsame</strong> on <span className="font-admin-mono text-admin-mono-sm">{getAdminSourceText("25_complaint_details_and_review_workspace", 6)}</span>.
              </p>
            </article>
          </div>
        </div>
      </main>
    </div>
  </div>


</div>; }
