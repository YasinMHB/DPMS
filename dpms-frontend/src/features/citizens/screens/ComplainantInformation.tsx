"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
import { logoutCitizen } from "@/services/citizen.service";

export function ComplainantInformation() {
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
          <Link href="/citizens/complaints/new" aria-current="page" className="flex items-center gap-3 px-3 py-2.5 rounded bg-primary-container text-primary font-label text-label-lg">
            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">report_problem</span>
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

        <div className="flex items-center gap-gutter-sm">
          <button id="open-drawer-btn" type="button" aria-label="Open navigation menu" className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-surface border border-outline text-on-surface hover:bg-surface-subtle" onClick={() => setDrawerOpen(true)}>
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">menu</span>
          </button>
          <nav aria-label="Breadcrumb">
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Citizens Portal / Submit a Complaint / <span className="text-navy font-bold">Complainant Information</span></p>
          </nav>
        </div>

        
        <section aria-label="Complaint Submission Progress" className="bg-surface border border-outline rounded-md p-gutter-md shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span data-design-text-token="label-md" className="font-label text-label-md text-primary">Step 2 of 9 · Complainant Information</span>
            <span data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Next: Select Organization</span>
          </div>
          <div className="w-full h-2 rounded-full bg-surface-subtle overflow-hidden">
            <div className="h-full w-[22%] bg-primary rounded-full"></div>
          </div>
        </section>

        <header>
          <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-navy">Complainant Information</h1>
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted mt-1 max-w-prose">
            Confirm your contact details and indicate whether you are submitting this complaint for yourself or on behalf of another person.
          </p>
        </header>

        <form className="bg-surface border border-outline rounded-md p-gutter-lg sm:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Full name</span>
              <input type="text" defaultValue="Halima Warsame" className="w-full rounded border border-outline-strong bg-surface px-3 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
            </label>

            <label className="flex flex-col gap-1.5">
              <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Phone number</span>
              <input type="tel" defaultValue="+252 61 555 0142" className="w-full rounded border border-outline-strong bg-surface px-3 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
            </label>

            <label className="flex flex-col gap-1.5">
              <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Email address</span>
              <input type="email" defaultValue="halima.warsame@example.so" className="w-full rounded border border-outline-strong bg-surface px-3 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
            </label>

            <label className="flex flex-col gap-1.5">
              <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">City / District</span>
              <input type="text" defaultValue="Mogadishu / Hodan" className="w-full rounded border border-outline-strong bg-surface px-3 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
            </label>
          </div>

          
          <fieldset className="flex flex-col gap-2">
            <legend data-design-text-token="label-md" className="font-label text-label-md text-on-surface mb-1">Preferred contact method</legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
              <label className="flex items-center gap-2.5 p-3 rounded border border-primary bg-primary-container/50 cursor-pointer">
                <input type="radio" name="contact-method" defaultValue="Email" defaultChecked className="text-primary focus:ring-primary" />
                <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Email</span>
              </label>
              <label className="flex items-center gap-2.5 p-3 rounded border border-outline-strong bg-surface hover:bg-surface-muted cursor-pointer">
                <input type="radio" name="contact-method" defaultValue="Phone" className="text-primary focus:ring-primary" />
                <span data-design-text-token="label-lg" className="font-label text-label-lg text-on-surface">Phone</span>
              </label>
              <label className="flex items-center gap-2.5 p-3 rounded border border-outline-strong bg-surface hover:bg-surface-muted cursor-pointer">
                <input type="radio" name="contact-method" defaultValue="SMS" className="text-primary focus:ring-primary" />
                <span data-design-text-token="label-lg" className="font-label text-label-lg text-on-surface">SMS</span>
              </label>
            </div>
          </fieldset>

          
          <fieldset className="flex flex-col gap-3 pt-gutter-sm border-t border-outline">
            <legend data-design-text-token="label-md" className="font-label text-label-md text-on-surface mb-1">Are you submitting on behalf of another person?</legend>
            <div className="flex flex-wrap items-center gap-gutter-md">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="on-behalf" defaultValue="No" defaultChecked className="behalf-radio text-primary focus:ring-primary" />
                <span data-design-text-token="body-md" className="font-body text-body-md text-on-surface">No, I am submitting for myself</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="on-behalf" defaultValue="Yes" className="behalf-radio text-primary focus:ring-primary" />
                <span data-design-text-token="body-md" className="font-body text-body-md text-on-surface">Yes, on behalf of another person</span>
              </label>
            </div>

            
            <div id="relationship-wrap" hidden className="mt-2">
              <label className="flex flex-col gap-1.5 max-w-md">
                <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Relationship to affected person</span>
                <input type="text" placeholder="e.g., Parent, Legal guardian, Authorized representative" className="w-full rounded border border-outline-strong bg-surface px-3 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </label>
            </div>
          </fieldset>
        </form>

        
        <footer className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <Link href="/citizens/complaints/new" className="inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded border border-outline-strong bg-surface text-on-surface font-label text-label-lg hover:bg-surface-subtle transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
            <span data-design-text-token="label-lg">Previous Step</span>
          </Link>
          <Link href="/citizens/complaints/new/organization" className="inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy transition-colors duration-state-change">
            <span data-design-text-token="label-lg">Continue to Select Organization</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
          </Link>
        </footer>

      </div>
    </main>
  </div>

  


</div>;
}
