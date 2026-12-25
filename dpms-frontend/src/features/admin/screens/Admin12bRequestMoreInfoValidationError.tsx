"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin12bRequestMoreInfoValidationError() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
  <div className="min-h-[1024px] flex" data-stitch-vh="min-h-[1024px]===min-h-screen">
    <aside className="w-[260px] shrink-0 min-h-[1024px] bg-admin-light-surface-container-lowest border-r border-admin-light-outline-variant hidden lg:flex flex-col justify-between" data-stitch-vh="min-h-[1024px]===min-h-screen">
      <div>
        <div className="px-4 py-4 border-b border-admin-light-outline-variant flex items-center gap-3">
          <div className="w-9 h-9 rounded-admin bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center shrink-0"><span className="material-symbols-outlined text-[20px]">shield</span></div>
          <div className="min-w-0"><p className="font-admin-headline text-admin-label-md text-admin-light-primary truncate">SOMALI DPA</p><p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate">DPMS · Admin Portal</p></div>
        </div>
        <AdminNavigation />
      </div>
      <div className="p-3 border-t border-admin-light-outline-variant bg-admin-light-surface-container-low">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="w-8 h-8 rounded-full bg-admin-light-primary text-admin-light-on-primary flex items-center justify-center font-admin-label text-admin-label-sm shrink-0">HW</div>
          <div className="min-w-0"><p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("12b_request_more_info_validation_error", 0)}</p><p className="font-admin-body text-admin-body-sm text-admin-light-on-surface-variant truncate">DPA Officer</p></div>
        </div>
      </div>
    </aside>

    <div className="flex-1 flex flex-col min-w-0">
      <header className="min-h-16 py-2 bg-admin-light-surface-container-lowest border-b border-admin-light-outline-variant px-6 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-2 text-admin-light-on-surface-variant font-admin-body text-admin-body-sm">
          <span>{getAdminSourceText("12b_request_more_info_validation_error", 1)}</span><span aria-hidden="true">/</span><span className="font-admin-label text-admin-label-md text-admin-light-primary">Request Additional Information</span>
        </div>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">Request Additional Information</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant">Send a structured clarification request to <strong className="text-admin-light-primary">{getAdminSourceText("12b_request_more_info_validation_error", 2)}</strong> without exposing internal DPA notes.</p>
        </div>

        <div className="rounded-admin border p-3.5 flex items-start gap-2.5 bg-admin-light-error-container border-admin-light-error text-admin-light-on-error-container" role="alert">
          <span className="material-symbols-outlined text-[18px] mt-0.5 shrink-0" aria-hidden="true">error</span>
          <p className="font-admin-body text-admin-body-sm">Complete all required clarification fields before dispatching a formal request to the organization.</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-admin-gutter-lg items-start">
          <section className="xl:col-span-7 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-admin-label text-admin-label-sm text-admin-light-primary">Application Section</span>
                <select className="rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm">
                  <option>3. Organization Contact Information</option>
                  <option>5. Supporting Documents</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-admin-label text-admin-label-sm text-admin-light-primary">Affected Field or Document</span>
                <input type="text" defaultValue="" placeholder="Enter field or document name" aria-invalid="true" className="rounded-admin border-2 border-admin-light-error px-3 py-2 font-admin-body text-admin-body-sm" />
                <span className="font-admin-body text-admin-body-sm text-admin-light-error">Specify the exact field or document requiring clarification.</span>
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-sm text-admin-light-primary">Explanation of Missing or Unclear Information</span>
              <textarea rows={3} placeholder="Explain what the organization must update..." aria-invalid="true" className="rounded-admin border-2 border-admin-light-error px-3 py-2 font-admin-body text-admin-body-sm"></textarea>
              <span className="font-admin-body text-admin-body-sm text-admin-light-error">Provide clear instructions (minimum 20 characters) for the organization.</span>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-admin-label text-admin-label-sm text-admin-light-primary">Internal Reviewer Notes (Not Visible to Organization)</span>
              <textarea rows={2} placeholder="Private internal context..." className="rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-low px-3 py-2 font-admin-body text-admin-body-sm"></textarea>
            </label>
            <div className="flex justify-end gap-2 pt-2 border-t border-admin-light-outline-variant">
              <button type="button" className="px-4 py-2 rounded-admin bg-admin-light-secondary text-admin-light-on-secondary font-admin-label text-admin-label-md">Submit Request</button>
            </div>
          </section>

          <aside className="xl:col-span-5 bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-5 flex flex-col gap-3">
            <header className="flex items-center justify-between border-b border-admin-light-outline-variant pb-2">
              <h2 className="font-admin-title text-admin-title-md text-admin-light-primary">Organization-Facing Notification Preview</h2>
              <span className="px-2 py-0.5 rounded-admin bg-admin-light-secondary-container text-admin-light-on-secondary-container font-admin-label text-admin-label-sm">Email &amp; Portal</span>
            </header>
            <div className="p-4 rounded-admin bg-admin-light-surface-container-low border border-admin-light-outline-variant font-admin-body text-admin-body-sm flex flex-col gap-2">
              <p className="font-admin-label text-admin-light-primary">{getAdminSourceText("12b_request_more_info_validation_error", 3)}</p>
              <p>Review Progress: 18 of 24 fields verified (75%).</p>
              <p className="text-admin-light-error">Preview incomplete: affected field and explanation are required.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  </div>


</div>; }
