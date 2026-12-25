"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import Link from "next/link";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin10RegistrationApplicationReviewWorkspace() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
            <div className="w-8 h-8 rounded-full bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center font-admin-label text-admin-label-sm shrink-0">HW</div>
            <div className="min-w-0">
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("10_registration_application_review_workspace", 0)}</p>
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
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/admin/applications" className="inline-flex items-center gap-1 text-admin-light-secondary font-admin-label text-admin-label-md hover:underline">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
            <span>Queue</span>
          </Link>
          <span className="text-admin-light-outline-variant" aria-hidden="true">/</span>
          <span className="font-admin-mono text-admin-mono-md text-admin-light-primary truncate">{getAdminSourceText("10_registration_application_review_workspace", 1)}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-admin bg-admin-light-surface-container text-admin-light-on-surface-variant font-admin-label text-admin-label-sm">
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">lock</span>
            Immutable Submission Snapshot
          </span>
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
        
        <section className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary" data-design-text-token="headline-lg">{getAdminSourceText("10_registration_application_review_workspace", 2)}</h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-admin-light-secondary-container text-admin-light-on-secondary-container font-admin-label text-admin-label-sm">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">pending</span> Under Review
                </span>
              </div>
              <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant mt-1">
                Application <span className="font-admin-mono text-admin-mono-md text-admin-light-primary">{getAdminSourceText("10_registration_application_review_workspace", 3)}</span>{getAdminSourceText("10_registration_application_review_workspace", 4)}</p>
            </div>

            
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="px-3.5 py-2 rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest text-admin-light-primary font-admin-label text-admin-label-md hover:bg-admin-light-surface-container">Request More Info</button>
              <button type="button" className="px-3.5 py-2 rounded-admin bg-admin-light-error text-admin-light-on-error font-admin-label text-admin-label-md hover:opacity-90">Reject</button>
              <button type="button" className="px-3.5 py-2 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-md hover:bg-admin-light-primary">Proceed to Decision Summary</button>
            </div>
          </div>

          
          <div className="p-3.5 rounded-admin bg-admin-light-surface-container-low border border-admin-light-outline-variant flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-admin-label text-admin-label-md text-admin-light-primary">
                Review Progress: <span id="progress-summary" className="tabular-nums">4 of 6 baseline sections inspected · 18 / 24 fields verified (75%)</span>
              </span>
              <div className="flex flex-wrap items-center gap-3 font-admin-label text-admin-label-sm tabular-nums">
                <span className="text-admin-light-success">18 Verified</span>
                <span className="text-admin-light-warning">2 Flagged</span>
                <span className="text-admin-light-on-surface-variant">4 Unreviewed</span>
                <span className="text-admin-light-primary">24 Total</span>
              </div>
            </div>
            <div className="w-full h-2.5 rounded-full bg-admin-light-surface-container-high overflow-hidden flex">
              <div className="bg-admin-teal h-full" style={{ width: "75%" }}></div>
              <div className="bg-admin-light-warning h-full" style={{ width: "8.3%" }}></div>
            </div>
            <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant">
              Fields must only be marked Verified after checking submitted values or supporting evidence. Completion percentage does not trigger automatic approval.
            </p>
          </div>
        </section>

        
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-admin-gutter-lg items-start">
          
          <section className="xl:col-span-7 flex flex-col gap-admin-gutter-lg">
            
            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
              <header className="flex items-center justify-between border-b border-admin-light-outline-variant pb-3">
                <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">1. Organization Information</h2>
                <span className="px-2 py-0.5 rounded-admin bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">4/4 Verified</span>
              </header>
              <div className="divide-y divide-admin-light-outline-variant">
                <div className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Legal Organization Name</p>
                    <p className="font-admin-body text-admin-body-md text-admin-light-primary">{getAdminSourceText("10_registration_application_review_workspace", 5)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" className="px-2.5 py-1 rounded-admin bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Verified</button>
                    <button type="button" className="px-2.5 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-on-surface-variant font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Flag</button>
                  </div>
                </div>
                <div className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Registration Number &amp; Type</p>
                    <p className="font-admin-body text-admin-body-md text-admin-light-primary"><span className="font-admin-mono text-admin-mono-sm">REG-SO-2019-1104</span> · Telecommunications Company</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" className="px-2.5 py-1 rounded-admin bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Verified</button>
                    <button type="button" className="px-2.5 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-on-surface-variant font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Flag</button>
                  </div>
                </div>
                <div className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Operating License &amp; Dates</p>
                    <p className="font-admin-body text-admin-body-md text-admin-light-primary"><span className="font-admin-mono text-admin-mono-sm">LIC-NCA-2024-0082</span>{getAdminSourceText("10_registration_application_review_workspace", 6)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" className="px-2.5 py-1 rounded-admin bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Verified</button>
                    <button type="button" className="px-2.5 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-on-surface-variant font-admin-label text-admin-label-sm hover:bg-admin-light-surface-container">Flag</button>
                  </div>
                </div>
              </div>
            </article>

            
            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
              <header className="flex items-center justify-between border-b border-admin-light-outline-variant pb-3">
                <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">2. Organization Address</h2>
                <span className="px-2 py-0.5 rounded-admin bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Verified</span>
              </header>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Country / Region / District / Street</p>
                  <p className="font-admin-body text-admin-body-md text-admin-light-primary">Somalia · Banadir · Hodan District · Maka Al-Mukarama Road, Block 12</p>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" className="px-2.5 py-1 rounded-admin bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Verified</button>
                  <button type="button" className="px-2.5 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-on-surface-variant font-admin-label text-admin-label-sm">Flag</button>
                </div>
              </div>
            </article>

            
            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
              <header className="flex items-center justify-between border-b border-admin-light-outline-variant pb-3">
                <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">3. Organization Contact Information</h2>
                <span className="px-2 py-0.5 rounded-admin bg-admin-light-warning-container text-admin-light-on-warning-container font-admin-label text-admin-label-sm">1 Flagged</span>
              </header>
              <div className="divide-y divide-admin-light-outline-variant">
                <div className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Official Email &amp; Phone</p>
                    <p className="font-admin-body text-admin-body-md text-admin-light-primary">{getAdminSourceText("10_registration_application_review_workspace", 7)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" className="px-2.5 py-1 rounded-admin bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Verified</button>
                    <button type="button" className="px-2.5 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-on-surface-variant font-admin-label text-admin-label-sm">Flag</button>
                  </div>
                </div>
                <div className="py-2.5 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Main Contact Person</p>
                      <p className="font-admin-body text-admin-body-md text-admin-light-primary">{getAdminSourceText("10_registration_application_review_workspace", 8)}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" className="px-2.5 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-on-surface-variant font-admin-label text-admin-label-sm">Verified</button>
                      <button type="button" className="px-2.5 py-1 rounded-admin bg-admin-light-warning-container text-admin-light-on-warning-container font-admin-label text-admin-label-sm">Flagged</button>
                    </div>
                  </div>
                  <div className="rounded-admin bg-admin-light-warning-container/50 border border-admin-light-warning p-2.5 font-admin-body text-admin-body-sm text-admin-light-on-warning-container">
                    Reviewer Note: Direct contact phone number matches general switchboard; confirm dedicated compliance officer extension.
                  </div>
                </div>
              </div>
            </article>

            
            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
              <header className="flex items-center justify-between border-b border-admin-light-outline-variant pb-3">
                <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">4. Data Protection Registration</h2>
                <span className="px-2 py-0.5 rounded-admin bg-admin-light-surface-container text-admin-light-on-surface-variant font-admin-label text-admin-label-sm">Unreviewed</span>
              </header>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="max-w-prose">
                  <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Role: Data Controller &amp; Processor · Handles Personal Information: Yes</p>
                  <p className="font-admin-body text-admin-body-md text-admin-light-primary mt-1">Subscriber identity, SIM registration, mobile money transaction logs, and customer support records.</p>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" className="px-2.5 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-primary font-admin-label text-admin-label-sm hover:bg-admin-light-success-container">Verify</button>
                  <button type="button" className="px-2.5 py-1 rounded-admin border border-admin-light-outline-variant text-admin-light-on-surface-variant font-admin-label text-admin-label-sm hover:bg-admin-light-warning-container">Flag</button>
                </div>
              </div>
            </article>

            
            <article className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
              <header className="flex items-center justify-between border-b border-admin-light-outline-variant pb-3">
                <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">5. Supporting Documents &amp; 6. Declaration</h2>
                <span className="px-2 py-0.5 rounded-admin bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Signed</span>
              </header>
              <p className="font-admin-body text-admin-body-md text-admin-light-primary">
                Declaration signed by <strong>{getAdminSourceText("10_registration_application_review_workspace", 9)}</strong> (Head of Data Compliance) on <span className="font-admin-mono text-admin-mono-sm">{getAdminSourceText("10_registration_application_review_workspace", 10)}</span>. Accuracy &amp; DPA review acknowledgment confirmed.
              </p>
            </article>
          </section>

          
          <aside className="xl:col-span-5 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4 sticky top-20">
            <header className="flex items-center justify-between gap-2 border-b border-admin-light-outline-variant pb-3">
              <div>
                <h2 className="font-admin-title text-admin-title-lg text-admin-light-primary">Document Review</h2>
                <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant">Inspect uploaded files before verifying fields</p>
              </div>
              <button type="button" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-sm">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">download</span>
                <span>Download PDF</span>
              </button>
            </header>

            
            <div className="flex flex-col gap-2">
              <button type="button" className="w-full text-left p-2.5 rounded-admin border border-admin-light-secondary bg-admin-light-secondary-container/40 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="material-symbols-outlined text-admin-light-secondary text-[20px]" aria-hidden="true">description</span>
                  <div className="min-w-0">
                    <p className="font-admin-mono text-admin-mono-sm text-admin-light-primary truncate">reg_certificate_2026.pdf</p>
                    <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant">{getAdminSourceText("10_registration_application_review_workspace", 11)}</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Verified</span>
              </button>

              <button type="button" className="w-full text-left p-2.5 rounded-admin border border-admin-light-outline-variant hover:bg-admin-light-surface-container-low flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="material-symbols-outlined text-admin-light-on-surface-variant text-[20px]" aria-hidden="true">description</span>
                  <div className="min-w-0">
                    <p className="font-admin-mono text-admin-mono-sm text-admin-light-primary truncate">operating_license_2024.pdf</p>
                    <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant">{getAdminSourceText("10_registration_application_review_workspace", 12)}</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-admin-light-secondary-container text-admin-light-on-secondary-container font-admin-label text-admin-label-sm">Pending</span>
              </button>
            </div>

            
            <div className="rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container p-6 flex flex-col items-center justify-center text-center min-h-[260px] gap-3">
              <span className="material-symbols-outlined text-admin-light-primary text-[40px]" aria-hidden="true">picture_as_pdf</span>
              <div>
                <p className="font-admin-title text-admin-title-md text-admin-light-primary">reg_certificate_2026.pdf</p>
                <p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant mt-1">
                  Federal Republic of Somalia · Ministry of Commerce &amp; Industry<br />
                  Certificate of Commercial Registration · Reg # REG-SO-2019-1104
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-admin bg-admin-light-surface-container-lowest border border-admin-light-outline-variant font-admin-mono text-admin-mono-sm text-admin-light-primary">Page 1 of 2 · Verified by H. Warsame</span>
            </div>

            
            <label className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-md text-admin-light-primary">Document Review Comments (Internal)</span>
              <textarea rows={2} placeholder="Record verification notes or discrepancies..." className="w-full rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest px-3 py-2 font-admin-body text-admin-body-sm text-admin-light-on-surface"></textarea>
            </label>
          </aside>
        </div>
      </main>
    </div>
  </div>


</div>; }
