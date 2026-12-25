"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
import { logoutCitizen } from "@/services/citizen.service";

export function SubmitAComplaintIntroduction() {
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
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Citizens Portal / Submit a Complaint / <span className="text-navy font-bold">Introduction</span></p>
          </nav>
        </div>

        
        <section aria-label="Complaint Submission Progress" className="bg-surface border border-outline rounded-md p-gutter-md shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span data-design-text-token="label-md" className="font-label text-label-md text-primary">Step 1 of 9 · Before You Begin</span>
            <span data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Next: Complainant Information</span>
          </div>
          <div className="w-full h-2 rounded-full bg-surface-subtle overflow-hidden">
            <div className="h-full w-[11%] bg-primary rounded-full"></div>
          </div>
        </section>

        
        <header>
          <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-navy">Submit a Personal Data Protection Complaint</h1>
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted mt-1 max-w-prose text-pretty">
            This service allows citizens to report suspected misuse, unauthorized sharing, or inadequate protection of personal information by an organization to the Somali Data Protection Authority.
          </p>
        </header>

        
        <aside role="note" className="bg-warning-container border border-warning/30 rounded-md p-gutter-md flex items-start gap-3">
          <span className="material-symbols-outlined text-warning text-[22px] shrink-0 mt-0.5" aria-hidden="true">warning</span>
          <div>
            <h2 data-design-text-token="label-lg" className="font-label text-label-lg text-on-warning-container">Important Privacy Guidance</h2>
            <p data-design-text-token="body-md" className="font-body text-body-md text-on-warning-container mt-0.5 text-pretty">
              Please provide only information relevant to your complaint. Do not upload unnecessary sensitive personal information belonging to you or another person.
            </p>
          </div>
        </aside>

        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
          <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-2">
            <div className="flex items-center gap-2 text-navy">
              <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">checklist</span>
              <h2 data-design-text-token="title-md" className="font-headline text-title-md">What to Prepare</h2>
            </div>
            <ul className="list-disc pl-5 font-body text-body-md text-on-surface-muted flex flex-col gap-1.5 mt-1">
              <li>Your contact details and preferred communication method.</li>
              <li>The name of the organization concerned.</li>
              <li>Approximate date of the incident and when you became aware.</li>
              <li>A clear description of what happened and how it affected you.</li>
            </ul>
          </section>

          <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-2">
            <div className="flex items-center gap-2 text-navy">
              <span className="material-symbols-outlined text-teal text-[20px]" aria-hidden="true">attach_file</span>
              <h2 data-design-text-token="title-md" className="font-headline text-title-md">Useful Supporting Evidence</h2>
            </div>
            <ul className="list-disc pl-5 font-body text-body-md text-on-surface-muted flex flex-col gap-1.5 mt-1">
              <li>Screenshots of unauthorized messages or exposed data.</li>
              <li>Relevant emails or SMS correspondence.</li>
              <li>Documents or website links showing the issue.</li>
              <li>Any response received if you contacted the organization.</li>
            </ul>
          </section>
        </div>

        
        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-2 text-navy">
            <span className="material-symbols-outlined text-teal text-[20px]" aria-hidden="true">lock</span>
            <h2 data-design-text-token="title-md" className="font-headline text-title-md">Confidentiality &amp; Assessment Notice</h2>
          </div>
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted text-pretty">
            Your complaint record is protected from unauthorized access. Your personal details are not exposed to the organization unless an authorized DPA officer determines disclosure is necessary and lawful.
          </p>
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted text-pretty">
            Submitting a complaint enables the DPA to assess your report and communicate permitted updates; submission does not guarantee a particular outcome.
          </p>
        </section>

        
        <footer className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-gutter-sm pt-gutter-sm">
          <Link href="/citizens/dashboard" className="inline-flex items-center justify-center px-gutter-md py-2.5 rounded border border-outline-strong bg-surface text-on-surface font-label text-label-lg hover:bg-surface-subtle transition-colors duration-state-change">
            <span data-design-text-token="label-lg">Return to Dashboard</span>
          </Link>
          <Link href="/citizens/complaints/new/complainant" data-component-id="button-primary" data-component-type="button" data-component-variant="primary" className="inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy transition-colors duration-state-change">
            <span data-design-text-token="label-lg">Start Complaint</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
          </Link>
        </footer>

      </div>
    </main>
  </div>

  


</div>;
}
