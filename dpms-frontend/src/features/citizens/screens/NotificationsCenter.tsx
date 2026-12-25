"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
import { logoutCitizen } from "@/services/citizen.service";

export function NotificationsCenter() {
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
          <Link href="/citizens/complaints" className="flex items-center gap-3 px-3 py-2.5 rounded text-on-surface hover:bg-surface-muted font-label text-label-lg transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[20px] text-on-surface-muted" aria-hidden="true">assignment</span>
            <span data-design-text-token="label-lg">My Complaints</span>
          </Link>
          <Link href="/citizens/notifications" aria-current="page" className="flex items-center justify-between gap-2 px-3 py-2.5 rounded bg-primary-container text-primary font-label text-label-lg">
            <span className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">notifications</span>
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
      <div className="max-w-[920px] mx-auto flex flex-col gap-gutter-lg">

        <div className="flex items-center gap-gutter-sm">
          <button id="open-drawer-btn" type="button" aria-label="Open navigation menu" className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-surface border border-outline text-on-surface hover:bg-surface-subtle" onClick={() => setDrawerOpen(true)}>
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">menu</span>
          </button>
          <nav aria-label="Breadcrumb">
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Citizens Portal / <span className="text-navy font-bold">Notifications</span></p>
          </nav>
        </div>

        <header>
          <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-navy">Notifications Center</h1>
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted mt-1">
            Permitted updates on your submitted complaints. Confidential investigation details are never included in previews (Sample Data).
          </p>
        </header>

        <section className="bg-surface border border-outline rounded-md shadow-sm divide-y divide-outline">
          <article className="p-gutter-md sm:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md bg-primary-container/25">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary" aria-label="Unread"></span>
                <span className="px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-md">Additional Information Request</span>
                <span className="font-mono text-mono-md text-navy tabular-nums">{mockDatabase.complaints.find((item) => item.reference === "CMP-2026-00418")?.reference}</span>
              </div>
              <h2 data-design-text-token="title-md" className="font-headline text-title-md text-navy">Additional information requested for your complaint</h2>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted tabular-nums">2026-12-14 · 10:15 UTC · Unread</p>
            </div>
            <Link href="/citizens/complaints/CMP-2026-00418/respond" className="shrink-0 px-3.5 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-navy">View Details</Link>
          </article>

          <article className="p-gutter-md sm:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md bg-primary-container/25">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary" aria-label="Unread"></span>
                <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-md">Status Update</span>
                <span className="font-mono text-mono-md text-navy tabular-nums">{mockDatabase.complaints.find((item) => item.reference === "CMP-2026-00391")?.reference}</span>
              </div>
              <h2 data-design-text-token="title-md" className="font-headline text-title-md text-navy">Complaint moved to Under Review</h2>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted tabular-nums">2026-12-10 · 14:30 UTC · Unread</p>
            </div>
            <Link href="/citizens/complaints/CMP-2026-00391" className="shrink-0 px-3.5 py-2 rounded border border-outline-strong bg-surface text-primary font-label text-label-md hover:bg-primary-container">View Details</Link>
          </article>

          <article className="p-gutter-md sm:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">Final Feedback</span>
                <span className="font-mono text-mono-md text-navy tabular-nums">{mockDatabase.complaints.find((item) => item.reference === "CMP-2026-00274")?.reference}</span>
              </div>
              <h2 data-design-text-token="title-md" className="font-headline text-title-md text-navy">Final feedback available for your complaint</h2>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted tabular-nums">2026-11-18 · 09:00 UTC · Read</p>
            </div>
            <Link href="/citizens/complaints/CMP-2026-00274/outcome" className="shrink-0 px-3.5 py-2 rounded border border-outline-strong bg-surface text-primary font-label text-label-md hover:bg-primary-container">View Details</Link>
          </article>

          <article className="p-gutter-md sm:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-surface-subtle text-on-surface-subtle font-label text-label-md">Acknowledgment</span>
                <span className="font-mono text-mono-md text-navy tabular-nums">{mockDatabase.complaints.find((item) => item.reference === "CMP-2026-00418")?.reference}</span>
              </div>
              <h2 data-design-text-token="title-md" className="font-headline text-title-md text-navy">Complaint submission acknowledged</h2>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted tabular-nums">2026-12-08 · 11:42 UTC · Read</p>
            </div>
            <Link href="/citizens/complaints/CMP-2026-00418" className="shrink-0 px-3.5 py-2 rounded border border-outline-strong bg-surface text-primary font-label text-label-md hover:bg-primary-container">View Details</Link>
          </article>
        </section>

      </div>
    </main>
  </div>

  


</div>;
}
