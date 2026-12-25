"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
import { logoutCitizen } from "@/services/citizen.service";

export function MyComplaints() {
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
          <Link href="/citizens/dashboard" className="flex items-center gap-3 px-3 py-2.5 rounded text-on-surface hover:bg-surface-muted font-label text-label-lg transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[20px] text-on-surface-muted" aria-hidden="true">dashboard</span>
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
          <Link href="/citizens/complaints" aria-current="page" className="flex items-center gap-3 px-3 py-2.5 rounded bg-primary-container text-primary font-label text-label-lg">
            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">assignment</span>
            <span data-design-text-token="label-lg">My Complaints</span>
          </Link>
          <Link href="/citizens/notifications" className="flex items-center justify-between gap-2 px-3 py-2.5 rounded text-on-surface hover:bg-surface-muted font-label text-label-lg transition-colors duration-state-change">
            <span className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[20px] text-on-surface-muted" aria-hidden="true">notifications</span>
              <span data-design-text-token="label-lg">Notifications</span>
            </span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-on-primary font-label text-label-md tabular-nums">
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

        
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <button id="open-drawer-btn" type="button" aria-label="Open navigation menu" className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-surface border border-outline text-on-surface hover:bg-surface-subtle" onClick={() => setDrawerOpen(true)}>
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">menu</span>
            </button>
            <nav aria-label="Breadcrumb">
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Citizens Portal / <span className="text-navy font-bold">My Complaints</span></p>
            </nav>
          </div>
        </div>

        
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-navy">My Complaints</h1>
            <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted mt-1">
              Track your submitted personal data protection complaints and view permitted DPA updates (Sample Data).
            </p>
          </div>
          <Link href="/citizens/complaints/new" className="shrink-0 inline-flex items-center gap-2 px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_circle</span>
            <span data-design-text-token="label-lg">Submit New Complaint</span>
          </Link>
        </header>

        
        <div className="flex flex-wrap items-center gap-2 border-b border-outline pb-3" role="tablist" aria-label="Filter complaints by status">
          <button type="button" role="tab" aria-selected="true" data-filter="all" className="filter-tab px-3.5 py-1.5 rounded bg-primary text-on-primary font-label text-label-md">All Complaints (3)</button>
          <button type="button" role="tab" aria-selected="false" data-filter="recent" className="filter-tab px-3.5 py-1.5 rounded bg-surface border border-outline text-on-surface hover:bg-surface-subtle font-label text-label-md">Recently Submitted</button>
          <button type="button" role="tab" aria-selected="false" data-filter="in-progress" className="filter-tab px-3.5 py-1.5 rounded bg-surface border border-outline text-on-surface hover:bg-surface-subtle font-label text-label-md">In Progress</button>
          <button type="button" role="tab" aria-selected="false" data-filter="awaiting" className="filter-tab px-3.5 py-1.5 rounded bg-surface border border-outline text-on-surface hover:bg-surface-subtle font-label text-label-md">Awaiting Information</button>
          <button type="button" role="tab" aria-selected="false" data-filter="closed" className="filter-tab px-3.5 py-1.5 rounded bg-surface border border-outline text-on-surface hover:bg-surface-subtle font-label text-label-md">Closed</button>
        </div>

        
        <section id="cmp-list" className="bg-surface border border-outline rounded-md shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-muted border-b border-outline text-on-surface-muted font-label text-label-md">
                  <th className="py-3 px-4">Complaint Reference</th>
                  <th className="py-3 px-4">Organization</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Submission Date</th>
                  <th className="py-3 px-4">Permitted Status</th>
                  <th className="py-3 px-4">Last Updated</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline font-body text-body-md">
                <tr className="cmp-row" data-status="awaiting recent">
                  <td className="py-3.5 px-4 font-mono text-mono-md text-navy tabular-nums">{mockDatabase.complaints.find((item) => item.reference === "CMP-2026-00418")?.reference}</td>
                  <td className="py-3.5 px-4 text-on-surface font-bold">{mockDatabase.organizations[0].name}</td>
                  <td className="py-3.5 px-4 text-on-surface-muted">Personal information shared without authorization</td>
                  <td className="py-3.5 px-4 text-on-surface-muted tabular-nums">2026-12-08</td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-md">Awaiting Information</span>
                  </td>
                  <td className="py-3.5 px-4 text-on-surface-muted tabular-nums">2026-12-14</td>
                  <td className="py-3.5 px-4 text-right">
                    <Link href="/citizens/complaints/CMP-2026-00418" className="inline-flex items-center px-3 py-1.5 rounded bg-primary-container text-primary font-label text-label-md hover:bg-primary hover:text-on-primary transition-colors duration-state-change">View Details</Link>
                  </td>
                </tr>
                <tr className="cmp-row" data-status="in-progress">
                  <td className="py-3.5 px-4 font-mono text-mono-md text-navy tabular-nums">{mockDatabase.complaints.find((item) => item.reference === "CMP-2026-00391")?.reference}</td>
                  <td className="py-3.5 px-4 text-on-surface font-bold">{mockDatabase.organizations[1].name}</td>
                  <td className="py-3.5 px-4 text-on-surface-muted">Personal information not adequately protected</td>
                  <td className="py-3.5 px-4 text-on-surface-muted tabular-nums">2026-11-24</td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-md">Under Review</span>
                  </td>
                  <td className="py-3.5 px-4 text-on-surface-muted tabular-nums">2026-12-10</td>
                  <td className="py-3.5 px-4 text-right">
                    <Link href="/citizens/complaints/CMP-2026-00391" className="inline-flex items-center px-3 py-1.5 rounded bg-primary-container text-primary font-label text-label-md hover:bg-primary hover:text-on-primary transition-colors duration-state-change">View Details</Link>
                  </td>
                </tr>
                <tr className="cmp-row" data-status="closed">
                  <td className="py-3.5 px-4 font-mono text-mono-md text-navy tabular-nums">{mockDatabase.complaints.find((item) => item.reference === "CMP-2026-00274")?.reference}</td>
                  <td className="py-3.5 px-4 text-on-surface font-bold">{mockDatabase.organizations[2].name}</td>
                  <td className="py-3.5 px-4 text-on-surface-muted">Personal information accessed without authorization</td>
                  <td className="py-3.5 px-4 text-on-surface-muted tabular-nums">2026-10-12</td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">Closed</span>
                  </td>
                  <td className="py-3.5 px-4 text-on-surface-muted tabular-nums">2026-11-18</td>
                  <td className="py-3.5 px-4 text-right">
                    <Link href="/citizens/complaints/CMP-2026-00274" className="inline-flex items-center px-3 py-1.5 rounded bg-primary-container text-primary font-label text-label-md hover:bg-primary hover:text-on-primary transition-colors duration-state-change">View Details</Link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        
        <section id="cmp-empty" hidden className="bg-surface border border-outline rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <div className="w-12 h-12 rounded-full bg-surface-muted text-on-surface-muted flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">assignment</span>
          </div>
          <h2 data-design-text-token="title-lg" className="font-headline text-title-lg text-navy">No complaints in this view</h2>
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted max-w-md">
            You do not have any complaints matching the selected filter. You can start a new complaint at any time.
          </p>
          <Link href="/citizens/complaints/new" className="mt-2 px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy">Submit a Complaint</Link>
        </section>

        
        <section id="cmp-loading" hidden className="bg-surface border border-outline rounded-md p-gutter-lg animate-pulse flex flex-col gap-3" aria-busy="true">
          <div className="h-5 w-1/3 bg-surface-subtle rounded"></div>
          <div className="h-10 w-full bg-surface-subtle rounded"></div>
          <div className="h-10 w-full bg-surface-subtle rounded"></div>
        </section>

        
        <section id="cmp-error" hidden role="alert" className="bg-error-container border border-error/30 rounded-md p-gutter-lg flex items-start gap-3">
          <span className="material-symbols-outlined text-error text-[22px] shrink-0" aria-hidden="true">error</span>
          <div className="flex flex-col gap-1">
            <h2 data-design-text-token="title-md" className="font-headline text-title-md text-on-error-container">Unable to load your complaints</h2>
            <p data-design-text-token="body-md" className="font-body text-body-md text-on-error-container">Please try refreshing this page in a moment.</p>
          </div>
        </section>

      </div>
    </main>
  </div>

  


</div>;
}
