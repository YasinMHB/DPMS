"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
import { logoutCitizen } from "@/services/citizen.service";

export function OrganizationPublicProfile() {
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
          <Link href="/citizens/organizations" aria-current="page" className="flex items-center gap-3 px-3 py-2.5 rounded bg-primary-container text-primary font-label text-label-lg">
            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">domain</span>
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
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Citizens Portal / Find Organizations / <span className="text-navy font-bold">{mockDatabase.organizations[0].name}</span></p>
            </nav>
          </div>
          <Link href="/citizens/organizations" className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:underline">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
            <span>Back to Directory</span>
          </Link>
        </div>

        
        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-1">
              <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-navy">{mockDatabase.organizations[0].name}</h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">Registered (Public)</span>
            </div>
            <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted">Approved public registry record · Sample Data</p>
          </div>
          <Link href="/citizens/organizations/banadir-telecom/privacy-policy" data-component-id="button-primary" data-component-type="button" data-component-variant="primary" className="shrink-0 inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">policy</span>
            <span data-design-text-token="label-lg">View Privacy Policy</span>
          </Link>
        </section>

        
        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm">
          <h2 data-design-text-token="title-lg" className="font-headline text-title-lg text-navy mb-gutter-md">Approved Public Information</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="p-3.5 rounded bg-surface-muted border border-outline">
              <dt data-design-text-token="label-md" className="font-label text-label-md text-on-surface-muted">Organization Name</dt>
              <dd data-design-text-token="body-lg" className="font-body text-body-lg text-navy font-bold mt-0.5">{mockDatabase.organizations[0].name}</dd>
            </div>
            <div className="p-3.5 rounded bg-surface-muted border border-outline">
              <dt data-design-text-token="label-md" className="font-label text-label-md text-on-surface-muted">Organization Type</dt>
              <dd data-design-text-token="body-lg" className="font-body text-body-lg text-on-surface mt-0.5">Telecommunications company</dd>
            </div>
            <div className="p-3.5 rounded bg-surface-muted border border-outline">
              <dt data-design-text-token="label-md" className="font-label text-label-md text-on-surface-muted">Approved Sector</dt>
              <dd data-design-text-token="body-lg" className="font-body text-body-lg text-on-surface mt-0.5">Telecommunications</dd>
            </div>
            <div className="p-3.5 rounded bg-surface-muted border border-outline">
              <dt data-design-text-token="label-md" className="font-label text-label-md text-on-surface-muted">Public Registration Status</dt>
              <dd data-design-text-token="body-lg" className="font-body text-body-lg text-success font-bold mt-0.5">Registered · Approved for Public Display</dd>
            </div>
          </dl>
        </section>

        
        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h2 data-design-text-token="title-lg" className="font-headline text-title-lg text-navy">Published Privacy Policy</h2>
            <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted mt-1">
              Approved Version <span className="font-mono text-navy">v2.1</span> · Effective Date: <span className="tabular-nums">2026-09-01</span> (Sample Data)
            </p>
          </div>
          <Link href="/citizens/organizations/banadir-telecom/privacy-policy" className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded border border-outline-strong bg-surface text-primary font-label text-label-lg hover:bg-primary-container transition-colors duration-state-change">
            <span>Read Published Policy</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
          </Link>
        </section>

        
        <aside className="rounded bg-surface border border-outline p-gutter-md flex items-start gap-2.5">
          <span className="material-symbols-outlined text-[18px] text-teal shrink-0 mt-0.5" aria-hidden="true">shield</span>
          <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted text-pretty">
            This public profile displays only information approved by the Somali Data Protection Authority for public release. Private contact details, internal DPA notes, and confidential registration documents are not shown.
          </p>
        </aside>

      </div>
    </main>
  </div>

  


</div>;
}
