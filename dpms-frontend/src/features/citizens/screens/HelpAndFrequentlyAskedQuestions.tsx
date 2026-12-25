"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
import { logoutCitizen } from "@/services/citizen.service";

export function HelpAndFrequentlyAskedQuestions() {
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
          <Link href="/citizens/notifications" className="flex items-center justify-between gap-2 px-3 py-2.5 rounded text-on-surface hover:bg-surface-muted font-label text-label-lg transition-colors duration-state-change">
            <span className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[20px] text-on-surface-muted" aria-hidden="true">notifications</span>
              <span data-design-text-token="label-lg">Notifications</span>
            </span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-on-primary font-label text-label-md tabular-nums">
              <span data-design-text-token="label-md">2</span>
            </span>
          </Link>
          <Link href="/citizens/help" aria-current="page" className="flex items-center gap-3 px-3 py-2.5 rounded bg-primary-container text-primary font-label text-label-lg">
            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">help</span>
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
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Citizens Portal / <span className="text-navy font-bold">Help &amp; FAQs</span></p>
            </nav>
          </div>
          <Link href="/citizens/support" className="font-label text-label-md text-primary hover:underline">Contact &amp; Support</Link>
        </div>

        <header>
          <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-navy">Help &amp; Frequently Asked Questions</h1>
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted mt-1">
            Guidance on using the DPMS Citizens Portal. Items marked as pending require formal DPA policy approval.
          </p>
        </header>

        
        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-3">
          <h2 data-design-text-token="title-md" className="font-headline text-title-md text-navy">Finding Organizations</h2>
          <details className="border border-outline rounded p-3" open>
            <summary className="font-label text-label-lg text-navy cursor-pointer">How do I find an organization registered in DPMS?</summary>
            <p className="font-body text-body-md text-on-surface-muted mt-2">Open Find Organizations from the sidebar and search by organization name or filter by type, sector, and public registration status.</p>
          </details>
          <details className="border border-outline rounded p-3">
            <summary className="font-label text-label-lg text-navy cursor-pointer">Where can I read an organization&#39;s published privacy policy?</summary>
            <p className="font-body text-body-md text-on-surface-muted mt-2">Open Privacy Policies in the sidebar or select View Privacy Policy from an organization&#39;s public profile.</p>
          </details>
        </section>

        
        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-3">
          <h2 data-design-text-token="title-md" className="font-headline text-title-md text-navy">Complaints</h2>
          <details className="border border-outline rounded p-3">
            <summary className="font-label text-label-lg text-navy cursor-pointer">How do I submit a complaint?</summary>
            <p className="font-body text-body-md text-on-surface-muted mt-2">Select Submit a Complaint in the sidebar and complete each step from Complainant Information through Review.</p>
          </details>
          <details className="border border-outline rounded p-3">
            <summary className="font-label text-label-lg text-navy cursor-pointer">What information should I provide?</summary>
            <p className="font-body text-body-md text-on-surface-muted mt-2">Provide your contact details, the organization concerned, incident dates, what happened, and any relevant supporting evidence.</p>
          </details>
          <details className="border border-outline rounded p-3">
            <summary className="font-label text-label-lg text-navy cursor-pointer">Can I attach evidence?</summary>
            <p className="font-body text-body-md text-on-surface-muted mt-2">Yes. Step 7 allows you to upload relevant screenshots, emails, SMS messages, documents, or links.</p>
          </details>
          <details className="border border-outline rounded p-3">
            <summary className="font-label text-label-lg text-navy cursor-pointer">What happens after submission?</summary>
            <p className="font-body text-body-md text-on-surface-muted mt-2">You receive a unique complaint reference and can follow permitted status updates. <span className="text-on-surface">(Detailed review timelines pending formal DPA policy approval.)</span></p>
          </details>
          <details className="border border-outline rounded p-3">
            <summary className="font-label text-label-lg text-navy cursor-pointer">How can I track my complaint?</summary>
            <p className="font-body text-body-md text-on-surface-muted mt-2">Open My Complaints from the sidebar and select View Details on your complaint reference.</p>
          </details>
        </section>

        
        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-3">
          <h2 data-design-text-token="title-md" className="font-headline text-title-md text-navy">Privacy and Confidentiality</h2>
          <details className="border border-outline rounded p-3">
            <summary className="font-label text-label-lg text-navy cursor-pointer">Why should I avoid uploading unnecessary sensitive information?</summary>
            <p className="font-body text-body-md text-on-surface-muted mt-2">Providing only relevant evidence helps protect your privacy and reduces exposure of unrelated personal information.</p>
          </details>
          <details className="border border-outline rounded p-3">
            <summary className="font-label text-label-lg text-navy cursor-pointer">Who can access my complaint?</summary>
            <p className="font-body text-body-md text-on-surface-muted mt-2">Only authorized DPA personnel handling your complaint under DPMS access controls. <span className="text-on-surface">(Subject to formal DPA policy wording.)</span></p>
          </details>
          <details className="border border-outline rounded p-3">
            <summary className="font-label text-label-lg text-navy cursor-pointer">What information may be shared with an organization?</summary>
            <p className="font-body text-body-md text-on-surface-muted mt-2">Complainant details are not exposed to an organization unless an authorized DPA officer determines disclosure is necessary and lawful.</p>
          </details>
        </section>

        
        <section className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-3">
          <h2 data-design-text-token="title-md" className="font-headline text-title-md text-navy">Accounts and Notifications</h2>
          <details className="border border-outline rounded p-3">
            <summary className="font-label text-label-lg text-navy cursor-pointer">How do I access my account?</summary>
            <p className="font-body text-body-md text-on-surface-muted mt-2">Sign in through the Citizen Login entry screen reached from the DPMS Introduction Site.</p>
          </details>
          <details className="border border-outline rounded p-3">
            <summary className="font-label text-label-lg text-navy cursor-pointer">How can I change my communication preferences?</summary>
            <p className="font-body text-body-md text-on-surface-muted mt-2">Select Communication Preferences in the bottom section of the sidebar to choose Email, Phone, or SMS.</p>
          </details>
        </section>

      </div>
    </main>
  </div>

  


</div>;
}
