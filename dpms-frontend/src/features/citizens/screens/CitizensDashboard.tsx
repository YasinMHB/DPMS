"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
import { logoutCitizen } from "@/services/citizen.service";

export function CitizensDashboard() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  
  return <div className={"citizens-portal " + "bg-surface-muted text-on-surface font-body antialiased"}>

  <div className="min-h-[1024px] flex flex-col lg:flex-row" data-stitch-vh="min-h-[1024px]===min-h-screen">
    
    <div id="drawer-backdrop" hidden={!drawerOpen} onClick={() => setDrawerOpen(false)} className="fixed inset-0 bg-navy/40 z-30 lg:hidden"></div>

    
    <aside id="portal-sidebar" aria-label="Citizens Portal Sidebar" className={drawerOpen ? "fixed inset-y-0 left-0 z-40 w-[260px] bg-surface border-r border-outline min-h-[1024px] flex flex-col justify-between transform  lg:translate-x-0 lg:static lg:shrink-0 transition-transform duration-surface-enter ease-surface-enter" : "fixed inset-y-0 left-0 z-40 w-[260px] bg-surface border-r border-outline min-h-[1024px] flex flex-col justify-between transform -translate-x-full lg:translate-x-0 lg:static lg:shrink-0 transition-transform duration-surface-enter ease-surface-enter"} data-stitch-vh="min-h-[1024px]===min-h-screen">
      <div>
        
        <div className="px-gutter-md py-gutter-md border-b border-outline flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded bg-navy text-on-navy flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">verified_user</span>
            </div>
            <div className="min-w-0">
              <p data-design-text-token="label-md" className="font-label text-label-md text-navy leading-tight">SOMALI DATA PROTECTION AUTHORITY</p>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted mt-0.5">DPMS · Citizens Portal</p>
            </div>
          </div>
          <button id="close-drawer-btn" type="button" aria-label="Close navigation menu" className="lg:hidden p-1.5 rounded text-on-surface-muted hover:bg-surface-subtle" onClick={() => setDrawerOpen(false)}>
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
          </button>
        </div>

        
        <nav aria-label="Main Navigation" className="p-3 flex flex-col gap-1">
          <Link href="/citizens/dashboard" aria-current="page" className="flex items-center gap-3 px-3 py-2.5 rounded bg-primary-container text-primary font-label text-label-lg">
            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">dashboard</span>
            <span data-design-text-token="label-lg">Dashboard</span>
          </Link>
          <Link href="/citizens/organizations" className="flex items-center gap-3 px-3 py-2.5 rounded text-on-surface hover:bg-surface-muted font-label text-label-lg transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[20px] text-on-surface-muted" aria-hidden="true">domain</span>
            <span data-design-text-token="label-lg">Find Organizations</span>
          </Link>
          <Link href="/citizens/privacy-policies" className="flex items-center gap-3 px-3 py-2.5 rounded text-on-surface hover:bg-surface-muted font-label text-label-lg transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[20px] text-on-surface-muted" aria-hidden="true">policy</span>
            <span data-design-text-token="label-lg">Privacy Policies</span>
          </Link>
          <Link href="/citizens/complaints/new" className="flex items-center gap-3 px-3 py-2.5 rounded text-on-surface hover:bg-surface-muted font-label text-label-lg transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[20px] text-on-surface-muted" aria-hidden="true">report_problem</span>
            <span data-design-text-token="label-lg">Submit a Complaint</span>
          </Link>
          <Link href="/citizens/complaints" className="flex items-center gap-3 px-3 py-2.5 rounded text-on-surface hover:bg-surface-muted font-label text-label-lg transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[20px] text-on-surface-muted" aria-hidden="true">assignment</span>
            <span data-design-text-token="label-lg">My Complaints</span>
          </Link>
          <Link href="/citizens/notifications" className="flex items-center justify-between gap-2 px-3 py-2.5 rounded text-on-surface hover:bg-surface-muted font-label text-label-lg transition-colors duration-state-change">
            <span className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[20px] text-on-surface-muted" aria-hidden="true">notifications</span>
              <span data-design-text-token="label-lg">Notifications</span>
            </span>
            <span data-component-id="badge-numeric" data-component-type="badge" data-component-variant="numeric" className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-on-primary font-label text-label-md tabular-nums">
              <span data-design-text-token="label-md">2</span>
            </span>
          </Link>
          <Link href="/citizens/help" className="flex items-center gap-3 px-3 py-2.5 rounded text-on-surface hover:bg-surface-muted font-label text-label-lg transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[20px] text-on-surface-muted" aria-hidden="true">help</span>
            <span data-design-text-token="label-lg">Help &amp; Guidance</span>
          </Link>
        </nav>
      </div>

      
      <div className="p-3 border-t border-outline flex flex-col gap-1">
        <Link href="/citizens/profile" className="flex items-center gap-3 px-3 py-2 rounded text-on-surface hover:bg-surface-muted font-body text-body-md transition-colors duration-state-change">
          <span className="material-symbols-outlined text-[18px] text-on-surface-muted" aria-hidden="true">person</span>
          <span data-design-text-token="body-md">My Profile</span>
        </Link>
        <Link href="/citizens/settings/notifications" className="flex items-center gap-3 px-3 py-2 rounded text-on-surface hover:bg-surface-muted font-body text-body-md transition-colors duration-state-change">
          <span className="material-symbols-outlined text-[18px] text-on-surface-muted" aria-hidden="true">tune</span>
          <span data-design-text-token="body-md">Communication Preferences</span>
        </Link>
        <Link href="/citizens/settings" className="flex items-center gap-3 px-3 py-2 rounded text-on-surface hover:bg-surface-muted font-body text-body-md transition-colors duration-state-change">
          <span className="material-symbols-outlined text-[18px] text-on-surface-muted" aria-hidden="true">settings</span>
          <span data-design-text-token="body-md">Account Settings</span>
        </Link>

        <div className="mt-2 p-3 rounded bg-surface-muted border border-outline flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p data-design-text-token="label-md" className="font-label text-label-md text-navy truncate">{mockDatabase.users[0].name}</p>
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Citizen Account · Sample</p>
          </div>
          <Link href="/citizens/login" aria-label="Sign Out" title="Sign Out" className="p-1.5 rounded text-on-surface-muted hover:text-error hover:bg-error-container transition-colors duration-state-change" onClick={() => logoutCitizen()}>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
          </Link>
        </div>
      </div>
    </aside>

    
    <main className="flex-1 min-w-0 p-gutter-md sm:p-gutter-lg lg:p-gutter-xl">
      <div className="max-w-[1040px] mx-auto flex flex-col gap-gutter-lg">

        
        <div className="flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <button id="open-drawer-btn" type="button" aria-label="Open navigation menu" className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-surface border border-outline text-on-surface hover:bg-surface-subtle" onClick={() => setDrawerOpen(true)}>
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">menu</span>
            </button>
            <nav aria-label="Breadcrumb">
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Citizens Portal / <span className="text-navy font-bold">Dashboard</span></p>
            </nav>
          </div>
          <span data-component-id="badge-status" data-component-type="badge" data-component-variant="status" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md">
            <span data-design-text-token="label-md">Sample Data</span>
          </span>
        </div>

        
        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="max-w-prose">
            <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-navy text-balance">Welcome back, Halima Warsame</h1>
            <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted mt-1 text-pretty">
              Use the Somali Data Protection Authority Citizens Portal to check registered organizations, read published privacy policies, submit personal data protection complaints, and follow permitted updates.
            </p>
          </div>
          <Link href="/citizens/complaints/new" data-component-id="button-with-icon" data-component-type="button" data-component-variant="with-icon" className="shrink-0 inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_circle</span>
            <span data-design-text-token="label-lg">Submit a Complaint</span>
          </Link>
        </section>

        
        <section aria-labelledby="quick-services-heading">
          <h2 id="quick-services-heading" data-design-text-token="title-lg" className="font-headline text-title-lg text-navy mb-gutter-md">Citizen Services</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            <Link href="/citizens/organizations" data-component-id="card-interactive" data-component-type="card" data-component-variant="interactive" className="h-full bg-surface border border-outline rounded-md p-gutter-md hover:border-primary transition-colors duration-state-change flex flex-col justify-between gap-gutter-sm">
              <div>
                <div className="w-10 h-10 rounded bg-primary-container text-primary flex items-center justify-center mb-gutter-sm">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">domain</span>
                </div>
                <h3 data-design-text-token="title-md" className="font-headline text-title-md text-navy">Find Organizations</h3>
                <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted mt-1">Search the public registry of DPA-registered organizations.</p>
              </div>
              <span data-design-text-token="label-md" className="font-label text-label-md text-primary inline-flex items-center gap-1">Browse directory <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span></span>
            </Link>

            <Link href="/citizens/privacy-policies" data-component-id="card-interactive" data-component-type="card" data-component-variant="interactive" className="h-full bg-surface border border-outline rounded-md p-gutter-md hover:border-primary transition-colors duration-state-change flex flex-col justify-between gap-gutter-sm">
              <div>
                <div className="w-10 h-10 rounded bg-success-container text-success flex items-center justify-center mb-gutter-sm">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">policy</span>
                </div>
                <h3 data-design-text-token="title-md" className="font-headline text-title-md text-navy">Read Privacy Policies</h3>
                <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted mt-1">Review published privacy notices approved for public release.</p>
              </div>
              <span data-design-text-token="label-md" className="font-label text-label-md text-primary inline-flex items-center gap-1">Open policy library <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span></span>
            </Link>

            <Link href="/citizens/complaints/new" data-component-id="card-interactive" data-component-type="card" data-component-variant="interactive" className="h-full bg-surface border border-outline rounded-md p-gutter-md hover:border-primary transition-colors duration-state-change flex flex-col justify-between gap-gutter-sm">
              <div>
                <div className="w-10 h-10 rounded bg-warning-container text-warning flex items-center justify-center mb-gutter-sm">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">report_problem</span>
                </div>
                <h3 data-design-text-token="title-md" className="font-headline text-title-md text-navy">Submit a Complaint</h3>
                <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted mt-1">Report a personal data protection concern step by step.</p>
              </div>
              <span data-design-text-token="label-md" className="font-label text-label-md text-primary inline-flex items-center gap-1">Start form <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span></span>
            </Link>

            <Link href="/citizens/complaints" data-component-id="card-interactive" data-component-type="card" data-component-variant="interactive" className="h-full bg-surface border border-outline rounded-md p-gutter-md hover:border-primary transition-colors duration-state-change flex flex-col justify-between gap-gutter-sm">
              <div>
                <div className="w-10 h-10 rounded bg-primary-container text-primary flex items-center justify-center mb-gutter-sm">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">assignment</span>
                </div>
                <h3 data-design-text-token="title-md" className="font-headline text-title-md text-navy">Track My Complaints</h3>
                <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted mt-1">View permitted status updates and respond to DPA requests.</p>
              </div>
              <span data-design-text-token="label-md" className="font-label text-label-md text-primary inline-flex items-center gap-1">View 3 records <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span></span>
            </Link>
          </div>
        </section>

        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
          
          <section className="lg:col-span-2 bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 data-design-text-token="title-lg" className="font-headline text-title-lg text-navy">My Complaints Summary</h2>
                <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Recent submissions and permitted status updates (Sample Data)</p>
              </div>
              <Link href="/citizens/complaints" data-design-text-token="label-md" className="font-label text-label-md text-primary hover:underline">View All</Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline text-on-surface-muted font-label text-label-md">
                    <th className="py-2.5 pr-3">Reference</th>
                    <th className="py-2.5 pr-3">Organization</th>
                    <th className="py-2.5 pr-3">Category</th>
                    <th className="py-2.5 pr-3">Submitted</th>
                    <th className="py-2.5 pr-3">Permitted Status</th>
                    <th className="py-2.5">Last Update</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline font-body text-body-md">
                  <tr>
                    <td className="py-3 pr-3 font-mono text-mono-md text-navy tabular-nums">{mockDatabase.complaints.find((item) => item.reference === "CMP-2026-00418")?.reference}</td>
                    <td className="py-3 pr-3 text-on-surface">{mockDatabase.organizations[0].name}</td>
                    <td className="py-3 pr-3 text-on-surface-muted">Shared without authorization</td>
                    <td className="py-3 pr-3 text-on-surface-muted tabular-nums">2026-12-08</td>
                    <td className="py-3 pr-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-md">Awaiting Information</span>
                    </td>
                    <td className="py-3 text-on-surface-muted tabular-nums">2026-12-14</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 font-mono text-mono-md text-navy tabular-nums">{mockDatabase.complaints.find((item) => item.reference === "CMP-2026-00391")?.reference}</td>
                    <td className="py-3 pr-3 text-on-surface">{mockDatabase.organizations[1].name}</td>
                    <td className="py-3 pr-3 text-on-surface-muted">Not adequately protected</td>
                    <td className="py-3 pr-3 text-on-surface-muted tabular-nums">2026-11-24</td>
                    <td className="py-3 pr-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-md">Under Review</span>
                    </td>
                    <td className="py-3 text-on-surface-muted tabular-nums">2026-12-10</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 font-mono text-mono-md text-navy tabular-nums">{mockDatabase.complaints.find((item) => item.reference === "CMP-2026-00274")?.reference}</td>
                    <td className="py-3 pr-3 text-on-surface">{mockDatabase.organizations[2].name}</td>
                    <td className="py-3 pr-3 text-on-surface-muted">Accessed without authorization</td>
                    <td className="py-3 pr-3 text-on-surface-muted tabular-nums">2026-10-12</td>
                    <td className="py-3 pr-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">Outcome Communicated</span>
                    </td>
                    <td className="py-3 text-on-surface-muted tabular-nums">2026-11-18</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          
          <div className="flex flex-col gap-gutter-lg">
            
            <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 data-design-text-token="title-lg" className="font-headline text-title-lg text-navy">Recent Notifications</h2>
                <Link href="/citizens/notifications" data-design-text-token="label-md" className="font-label text-label-md text-primary hover:underline">All</Link>
              </div>
              <ul className="flex flex-col divide-y divide-outline">
                <li className="py-2.5 flex flex-col gap-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span data-design-text-token="label-md" className="font-label text-label-md text-warning">Additional Information Requested</span>
                    <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-label="Unread"></span>
                  </div>
                  <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Ref <span className="font-mono">{mockDatabase.complaints.find((item) => item.reference === "CMP-2026-00418")?.reference}</span> · Please review the DPA request.</p>
                </li>
                <li className="py-2.5 flex flex-col gap-0.5">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-navy">Complaint Status Updated</span>
                  <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted text-balance">Ref <span className="font-mono">{mockDatabase.complaints.find((item) => item.reference === "CMP-2026-00391")?.reference}</span> · Moved to Under Review.</p>
                </li>
                <li className="py-2.5 flex flex-col gap-0.5">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-success">Final Feedback Available</span>
                  <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted text-balance">Ref <span className="font-mono">{mockDatabase.complaints.find((item) => item.reference === "CMP-2026-00274")?.reference}</span> · Outcome summary posted.</p>
                </li>
              </ul>
            </section>

            
            <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
              <h2 data-design-text-token="title-lg" className="font-headline text-title-lg text-navy">Help &amp; Guidance</h2>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Resources to help you prepare a complaint and understand your privacy.</p>
              <ul className="flex flex-col gap-2 mt-1">
                <li>
                  <Link href="/citizens/complaints/new" className="flex items-center justify-between p-2.5 rounded bg-surface-muted hover:bg-primary-container text-on-surface transition-colors duration-state-change">
                    <span data-design-text-token="label-md" className="font-label text-label-md">Complaint submission guidance</span>
                    <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">chevron_right</span>
                  </Link>
                </li>
                <li>
                  <Link href="/citizens/help" className="flex items-center justify-between p-2.5 rounded bg-surface-muted hover:bg-primary-container text-on-surface transition-colors duration-state-change">
                    <span data-design-text-token="label-md" className="font-label text-label-md">Frequently asked questions</span>
                    <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">chevron_right</span>
                  </Link>
                </li>
                <li>
                  <Link href="/citizens/support" className="flex items-center justify-between p-2.5 rounded bg-surface-muted hover:bg-primary-container text-on-surface transition-colors duration-state-change">
                    <span data-design-text-token="label-md" className="font-label text-label-md">Contact DPA support</span>
                    <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">chevron_right</span>
                  </Link>
                </li>
              </ul>
            </section>
          </div>
        </div>

      </div>
    </main>
  </div>

  


</div>;
}
