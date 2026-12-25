"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
import { logoutCitizen } from "@/services/citizen.service";

export function OrganizationPrivacyPolicy() {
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
          <Link href="/citizens/privacy-policies" aria-current="page" className="flex items-center gap-3 px-3 py-2.5 rounded bg-primary-container text-primary font-label text-label-lg">
            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">policy</span>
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

        
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <button id="open-drawer-btn" type="button" aria-label="Open navigation menu" className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-surface border border-outline text-on-surface hover:bg-surface-subtle" onClick={() => setDrawerOpen(true)}>
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">menu</span>
            </button>
            <nav aria-label="Breadcrumb">
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Citizens Portal / Privacy Policies / <span className="text-navy font-bold">{mockDatabase.organizations[0].name}</span></p>
            </nav>
          </div>
        </div>

        
        <div id="pol-published" className="flex flex-col gap-gutter-lg">
          <header className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-md">
            <div>
              <p data-design-text-token="label-md" className="font-label text-label-md text-primary">{mockDatabase.organizations[0].name}</p>
              <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-navy mt-0.5">Customer Personal Data Privacy Policy</h1>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-body-sm font-body text-on-surface-muted">
                <span>Published Version: <strong className="font-mono text-navy">v2.1</strong></span>
                <span>Effective Date: <strong className="tabular-nums text-navy">2026-09-01</strong></span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">Approved for Public Release</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link href="/citizens/organizations/banadir-telecom" className="px-3.5 py-2 rounded border border-outline-strong bg-surface text-on-surface font-label text-label-md hover:bg-surface-subtle">Back to Profile</Link>
            </div>
          </header>

          <article className="bg-surface border border-outline rounded-md p-gutter-lg sm:p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
            <div className="rounded bg-surface-muted border border-outline p-3.5 flex items-start gap-2.5">
              <span className="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5" aria-hidden="true">info</span>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted text-pretty">
                Only privacy policy versions approved by the Somali Data Protection Authority for public release are displayed here. Official policy text is supplied directly by the organization and approved through DPMS.
              </p>
            </div>

            <section className="flex flex-col gap-1.5">
              <h2 data-design-text-token="title-md" className="font-headline text-title-md text-navy">1. Scope and Purpose</h2>
              <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted max-w-prose">
                [Approved organization privacy policy section placeholder — official wording is populated from the organization&#39;s DPA-approved publication record without invented legal text.]
              </p>
            </section>

            <section className="flex flex-col gap-1.5">
              <h2 data-design-text-token="title-md" className="font-headline text-title-md text-navy">2. Categories of Personal Information Processed</h2>
              <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted max-w-prose">
                [Approved organization privacy policy section placeholder — displays the approved summary of personal information collected and how citizens may contact the organization regarding their data.]
              </p>
            </section>
          </article>
        </div>

        
        <section id="pol-empty" hidden className="bg-surface border border-outline rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <div className="w-12 h-12 rounded-full bg-surface-muted text-on-surface-muted flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">policy</span>
          </div>
          <h2 data-design-text-token="title-lg" className="font-headline text-title-lg text-navy">No Published Privacy Policy Available</h2>
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted max-w-md">
            This organization does not currently have a privacy policy version approved for public release in DPMS.
          </p>
          <Link href="/citizens/organizations/banadir-telecom" className="mt-2 px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy">Back to Organization Profile</Link>
        </section>

      </div>
    </main>
  </div>

  


</div>;
}
