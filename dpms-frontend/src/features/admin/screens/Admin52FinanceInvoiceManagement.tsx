"use client";
/* eslint @next/next/no-html-link-for-pages: off */
import { AdminNavigation } from "@/features/admin/components/AdminNavigation";
import Link from "next/link";
import { getAdminSourceCell } from "@/services/admin.service";
import { getAdminSourceText } from "@/services/admin.service";
export function Admin52FinanceInvoiceManagement() { return <div className={"admin-portal bg-admin-light-surface text-admin-light-on-surface font-admin-body antialiased"}>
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
              <p className="font-admin-label text-admin-label-md text-admin-light-primary truncate">{getAdminSourceText("52_finance_invoice_management", 0)}</p>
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
          <span className="font-admin-label text-admin-label-md text-admin-light-primary">Finance &amp; Payments</span>
        </div>
        <span className="px-2.5 py-1 rounded-admin bg-admin-light-tertiary-container text-admin-light-on-tertiary-container font-admin-label text-admin-label-sm">Illustrative Demonstration Data · Fee Schedule Pending DPA Approval</span>
      </header>

      <main className="flex-1 p-admin-page-margin flex flex-col gap-admin-gutter-lg max-w-[1440px] w-full mx-auto">
        <div>
          <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">Finance &amp; Invoice Management</h1>
          <p className="font-admin-body text-admin-body-md text-admin-light-on-surface-variant">
            Monitor registration invoices, payment confirmations, and reconciliation exceptions. Reconciliation queue is a recommended enhancement subject to DPA approval.
          </p>
        </div>

        
        <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-admin-gutter-md">
          <div className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4">
            <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Total Invoices</p>
            <p className="font-admin-headline text-admin-headline-lg text-admin-light-primary tabular-nums mt-1">236</p>
          </div>
          <div className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4">
            <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Paid Invoices</p>
            <p className="font-admin-headline text-admin-headline-lg text-admin-light-success tabular-nums mt-1">219</p>
          </div>
          <div className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4">
            <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Unpaid Invoices</p>
            <p className="font-admin-headline text-admin-headline-lg text-admin-light-warning tabular-nums mt-1">11</p>
          </div>
          <div className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4">
            <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Pending Payments</p>
            <p className="font-admin-headline text-admin-headline-lg text-admin-light-secondary tabular-nums mt-1">4</p>
          </div>
          <div className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4">
            <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Failed Payments</p>
            <p className="font-admin-headline text-admin-headline-lg text-admin-light-error tabular-nums mt-1">2</p>
          </div>
          <div className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md p-4">
            <p className="font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">Exceptions (Enh.)</p>
            <p className="font-admin-headline text-admin-headline-lg text-admin-light-primary tabular-nums mt-1">2</p>
          </div>
        </section>

        
        <section data-component-id="table-interactive" data-component-type="table" data-component-variant="interactive" className="bg-admin-light-surface-container-lowest border border-admin-light-outline-variant rounded-admin-md overflow-hidden">
          <header className="px-4 py-3 border-b border-admin-light-outline-variant flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-admin-title text-admin-title-md text-admin-light-primary">Recent Invoices</h2>
            <div className="flex flex-wrap items-center gap-2">
              <input type="search" placeholder="Search invoice # or org..." className="rounded-admin border border-admin-light-outline-variant px-3 py-1.5 font-admin-body text-admin-body-sm" />
              <select aria-label="Payment status filter" className="rounded-admin border border-admin-light-outline-variant px-3 py-1.5 font-admin-body text-admin-body-sm">
                <option>All Statuses</option>
                <option>Paid</option>
                <option>Unpaid</option>
                <option>Pending</option>
                <option>Failed</option>
              </select>
            </div>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-admin-light-surface-container-low border-b border-admin-light-outline-variant font-admin-label text-admin-label-sm text-admin-light-on-surface-variant">
                  <th className="px-4 py-3">Invoice #</th>
                  <th className="px-4 py-3">Organization</th>
                  <th className="px-4 py-3">Related Application</th>
                  <th className="px-4 py-3">Invoice Date</th>
                  <th className="px-4 py-3">Amount (Demo)</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-light-outline-variant font-admin-body text-admin-body-sm">
                <tr className="hover:bg-admin-light-surface-container-low">
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm text-admin-light-primary">{getAdminSourceCell("52_finance_invoice_management", 0, 0, 0)}</td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("52_finance_invoice_management", 0, 0, 1)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("52_finance_invoice_management", 0, 0, 2)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm tabular-nums">{getAdminSourceCell("52_finance_invoice_management", 0, 0, 3)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm tabular-nums">{getAdminSourceCell("52_finance_invoice_management", 0, 0, 4)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-admin-light-success-container text-admin-light-on-success-container font-admin-label text-admin-label-sm">Paid</span></td>
                  <td className="px-4 py-3 text-right"><Link href="/admin/finance?ref=inv-412" className="font-admin-label text-admin-light-secondary hover:underline">View / Receipt PDF</Link></td>
                </tr>
                <tr className="hover:bg-admin-light-surface-container-low">
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm text-admin-light-primary">{getAdminSourceCell("52_finance_invoice_management", 0, 1, 0)}</td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("52_finance_invoice_management", 0, 1, 1)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("52_finance_invoice_management", 0, 1, 2)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm tabular-nums">{getAdminSourceCell("52_finance_invoice_management", 0, 1, 3)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm tabular-nums">{getAdminSourceCell("52_finance_invoice_management", 0, 1, 4)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-admin-light-warning-container text-admin-light-on-warning-container font-admin-label text-admin-label-sm">Unpaid</span></td>
                  <td className="px-4 py-3 text-right"><Link href="/admin/finance?ref=inv-415" className="font-admin-label text-admin-light-secondary hover:underline">View Invoice PDF</Link></td>
                </tr>
                <tr className="hover:bg-admin-light-surface-container-low">
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm text-admin-light-primary">{getAdminSourceCell("52_finance_invoice_management", 0, 2, 0)}</td>
                  <td className="px-4 py-3 font-admin-label text-admin-light-primary">{getAdminSourceCell("52_finance_invoice_management", 0, 2, 1)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm">{getAdminSourceCell("52_finance_invoice_management", 0, 2, 2)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm tabular-nums">{getAdminSourceCell("52_finance_invoice_management", 0, 2, 3)}</td>
                  <td className="px-4 py-3 font-admin-mono text-admin-mono-sm tabular-nums">{getAdminSourceCell("52_finance_invoice_management", 0, 2, 4)}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-admin-light-error-container text-admin-light-on-error-container font-admin-label text-admin-label-sm">Failed</span></td>
                  <td className="px-4 py-3 text-right"><Link href="/admin/finance?ref=inv-409" className="font-admin-label text-admin-light-secondary hover:underline">Inspect Exception</Link></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  </div>


</div>; }
