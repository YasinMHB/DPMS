"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
import { logoutCitizen } from "@/services/citizen.service";

export function ComplaintTrackingDetails() {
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
      <div className="max-w-[960px] mx-auto flex flex-col gap-gutter-lg">

        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <button id="open-drawer-btn" type="button" aria-label="Open navigation menu" className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-surface border border-outline text-on-surface hover:bg-surface-subtle" onClick={() => setDrawerOpen(true)}>
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">menu</span>
            </button>
            <nav aria-label="Breadcrumb">
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Citizens Portal / My Complaints / <span className="text-navy font-bold">{mockDatabase.complaints.find((item) => item.reference === "CMP-2026-00418")?.reference}</span></p>
            </nav>
          </div>
          <Link href="/citizens/complaints" className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:underline">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
            <span>Back to My Complaints</span>
          </Link>
        </div>

        
        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-navy font-mono tabular-nums">{mockDatabase.complaints.find((item) => item.reference === "CMP-2026-00418")?.reference}</h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-md">Additional Information Requested</span>
            </div>
            <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted mt-1">
              Banadir Telecom Services · Personal information shared without authorization · Sample Data
            </p>
          </div>
          <Link href="/citizens/complaints/CMP-2026-00418/respond" className="shrink-0 inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">reply</span>
            <span data-design-text-token="label-lg">Respond to Request</span>
          </Link>
        </section>

        
        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm">
          <h2 data-design-text-token="title-lg" className="font-headline text-title-lg text-navy mb-gutter-md">Permitted Summary</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            <div className="p-3 rounded bg-surface-muted border border-outline">
              <dt data-design-text-token="label-md" className="font-label text-label-md text-on-surface-muted">Submission Date</dt>
              <dd data-design-text-token="body-md" className="font-body text-body-md text-navy font-bold mt-0.5 tabular-nums">2026-12-08</dd>
            </div>
            <div className="p-3 rounded bg-surface-muted border border-outline">
              <dt data-design-text-token="label-md" className="font-label text-label-md text-on-surface-muted">Organization Concerned</dt>
              <dd data-design-text-token="body-md" className="font-body text-body-md text-on-surface mt-0.5">{mockDatabase.organizations[0].name}</dd>
            </div>
            <div className="p-3 rounded bg-surface-muted border border-outline">
              <dt data-design-text-token="label-md" className="font-label text-label-md text-on-surface-muted">Current Status</dt>
              <dd data-design-text-token="body-md" className="font-body text-body-md text-warning font-bold mt-0.5">Additional Information Requested</dd>
            </div>
            <div className="p-3 rounded bg-surface-muted border border-outline">
              <dt data-design-text-token="label-md" className="font-label text-label-md text-on-surface-muted">Last Update</dt>
              <dd data-design-text-token="body-md" className="font-body text-body-md text-navy font-bold mt-0.5 tabular-nums">2026-12-14</dd>
            </div>
          </dl>
        </section>

        
        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm">
          <h2 data-design-text-token="title-lg" className="font-headline text-title-lg text-navy mb-gutter-md">Disclosed Progress Timeline</h2>
          <ol className="flex flex-col gap-gutter-md border-l-2 border-outline ml-2.5 pl-gutter-md">
            <li className="relative">
              <span className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-warning border-2 border-surface"></span>
              <p data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Additional Information Requested</p>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted tabular-nums">2026-12-14 · The DPA has requested supporting clarification for your complaint.</p>
            </li>
            <li className="relative">
              <span className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-primary border-2 border-surface"></span>
              <p data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Under Review</p>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted tabular-nums">2026-12-10 · Your complaint is being assessed under DPA procedures.</p>
            </li>
            <li className="relative">
              <span className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-teal border-2 border-surface"></span>
              <p data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Complaint Received</p>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted tabular-nums">2026-12-08 · Logged in DPMS with unique reference CMP-2026-00418.</p>
            </li>
            <li className="relative">
              <span className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-teal border-2 border-surface"></span>
              <p data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Complaint Submitted</p>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted tabular-nums">2026-12-08 · Submitted via Citizens Portal.</p>
            </li>
          </ol>

          <div className="mt-gutter-lg pt-gutter-md border-t border-outline flex flex-wrap items-center justify-between gap-2">
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Only permitted progress milestones are displayed. Internal DPA notes are not exposed.</p>
            <Link href="/citizens/complaints/CMP-2026-00418/outcome" className="font-label text-label-md text-primary hover:underline">Preview Outcome / Final Feedback View</Link>
          </div>
        </section>

      </div>
    </main>
  </div>

  


</div>;
}
