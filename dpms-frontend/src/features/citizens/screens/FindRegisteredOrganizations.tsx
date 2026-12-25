"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";
import Link from "next/link";
import { mockDatabase } from "@/data/mockDatabase";
import { logoutCitizen } from "@/services/citizen.service";

export function FindRegisteredOrganizations() {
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
      <div className="max-w-[1040px] mx-auto flex flex-col gap-gutter-lg">

        
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <button id="open-drawer-btn" type="button" aria-label="Open navigation menu" className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-surface border border-outline text-on-surface hover:bg-surface-subtle" onClick={() => setDrawerOpen(true)}>
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">menu</span>
            </button>
            <nav aria-label="Breadcrumb">
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Citizens Portal / <span className="text-navy font-bold">Find Organizations</span></p>
            </nav>
          </div>
        </div>

        
        <header>
          <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-navy">Find Registered Organizations</h1>
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted mt-1 max-w-prose text-pretty">
            Search the public directory of organizations registered with the Somali Data Protection Authority. Only information approved for public release is displayed.
          </p>
        </header>

        
        <section aria-label="Directory Search and Filters" className="bg-surface border border-outline rounded-md p-gutter-lg shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Organization name</span>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-[18px] text-on-surface-muted pointer-events-none" aria-hidden="true">search</span>
                <input id="org-search" type="search" placeholder="Search by name..." className="w-full rounded border border-outline-strong bg-surface pl-10 pr-3 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Organization type</span>
              <select id="filter-type" className="w-full rounded border border-outline-strong bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20">
                <option value="">All types</option>
                <option value="Telecommunications company">Telecommunications company</option>
                <option value="Bank/Financial institution">Bank/Financial institution</option>
                <option value="Hospital/Healthcare institution">Hospital/Healthcare institution</option>
                <option value="University/Educational institution">University/Educational institution</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Sector (Public)</span>
              <select id="filter-sector" className="w-full rounded border border-outline-strong bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20">
                <option value="">All sectors</option>
                <option value="Telecommunications">Telecommunications</option>
                <option value="Financial Services">Financial Services</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Higher Education">Higher Education</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Public registration status</span>
              <select id="filter-status" className="w-full rounded border border-outline-strong bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20">
                <option value="">All approved statuses</option>
                <option value="Registered (Public)">Registered (Public)</option>
              </select>
            </label>
          </div>

          <div className="mt-gutter-md pt-gutter-md border-t border-outline flex flex-wrap items-center justify-between gap-gutter-sm">
            <p id="result-count" data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted tabular-nums text-balance">Showing 4 approved public organizations · Sample Data</p>
            <div className="flex items-center gap-gutter-sm">
              <button id="clear-filters-btn" type="button" className="px-gutter-md py-2 rounded text-primary font-label text-label-lg hover:bg-primary-container transition-colors duration-state-change">
                <span data-design-text-token="label-lg">Clear Filters</span>
              </button>
              <button id="apply-search-btn" type="button" className="inline-flex items-center gap-2 px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy transition-colors duration-state-change">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">search</span>
                <span data-design-text-token="label-lg">Search Directory</span>
              </button>
            </div>
          </div>
        </section>

        
        <section id="state-results" className="flex flex-col gap-gutter-md">
          <div id="org-grid" className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
            
            <article className="org-card h-full bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md" data-name="Banadir Telecom Services" data-type="Telecommunications company" data-sector="Telecommunications">
              <div>
                <div className="flex items-start justify-between gap-2 mb-gutter-sm">
                  <h2 data-design-text-token="title-md" className="font-headline text-title-md text-navy">{mockDatabase.organizations[0].name}</h2>
                  <span className="shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">Registered (Public)</span>
                </div>
                <dl className="grid grid-cols-2 gap-2 text-body-sm font-body mt-2">
                  <div>
                    <dt className="text-on-surface-muted">Organization Type</dt>
                    <dd className="text-on-surface font-bold">Telecommunications company</dd>
                  </div>
                  <div>
                    <dt className="text-on-surface-muted">Approved Sector</dt>
                    <dd className="text-on-surface font-bold">Telecommunications</dd>
                  </div>
                </dl>
              </div>
              <div className="pt-gutter-sm border-t border-outline flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-label text-label-md text-success">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">description</span>
                  Published Privacy Policy
                </span>
                <Link href="/citizens/organizations/banadir-telecom" className="inline-flex items-center justify-center px-3.5 py-1.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-navy transition-colors duration-state-change">View Profile</Link>
              </div>
            </article>

            
            <article className="org-card h-full bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md" data-name="Horn Commercial Bank" data-type="Bank/Financial institution" data-sector="Financial Services">
              <div>
                <div className="flex items-start justify-between gap-2 mb-gutter-sm">
                  <h2 data-design-text-token="title-md" className="font-headline text-title-md text-navy">{mockDatabase.organizations[1].name}</h2>
                  <span className="shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">Registered (Public)</span>
                </div>
                <dl className="grid grid-cols-2 gap-2 text-body-sm font-body mt-2">
                  <div>
                    <dt className="text-on-surface-muted">Organization Type</dt>
                    <dd className="text-on-surface font-bold">Bank/Financial institution</dd>
                  </div>
                  <div>
                    <dt className="text-on-surface-muted">Approved Sector</dt>
                    <dd className="text-on-surface font-bold">Financial Services</dd>
                  </div>
                </dl>
              </div>
              <div className="pt-gutter-sm border-t border-outline flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-label text-label-md text-success">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">description</span>
                  Published Privacy Policy
                </span>
                <Link href="/citizens/organizations/horn-commercial-bank" className="inline-flex items-center justify-center px-3.5 py-1.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-navy transition-colors duration-state-change">View Profile</Link>
              </div>
            </article>

            
            <article className="org-card h-full bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md" data-name="Mogadishu Health Clinic" data-type="Hospital/Healthcare institution" data-sector="Healthcare">
              <div>
                <div className="flex items-start justify-between gap-2 mb-gutter-sm">
                  <h2 data-design-text-token="title-md" className="font-headline text-title-md text-navy">{mockDatabase.organizations[2].name}</h2>
                  <span className="shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">Registered (Public)</span>
                </div>
                <dl className="grid grid-cols-2 gap-2 text-body-sm font-body mt-2">
                  <div>
                    <dt className="text-on-surface-muted">Organization Type</dt>
                    <dd className="text-on-surface font-bold">Hospital/Healthcare institution</dd>
                  </div>
                  <div>
                    <dt className="text-on-surface-muted">Approved Sector</dt>
                    <dd className="text-on-surface font-bold">Healthcare</dd>
                  </div>
                </dl>
              </div>
              <div className="pt-gutter-sm border-t border-outline flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-muted">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">info</span>
                  No Published Policy Yet
                </span>
                <Link href="/citizens/organizations/mogadishu-health-clinic" className="inline-flex items-center justify-center px-3.5 py-1.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-navy transition-colors duration-state-change">View Profile</Link>
              </div>
            </article>

            
            <article className="org-card h-full bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md" data-name="Somali National University" data-type="University/Educational institution" data-sector="Higher Education">
              <div>
                <div className="flex items-start justify-between gap-2 mb-gutter-sm">
                  <h2 data-design-text-token="title-md" className="font-headline text-title-md text-navy">{mockDatabase.organizations[3].name}</h2>
                  <span className="shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">Registered (Public)</span>
                </div>
                <dl className="grid grid-cols-2 gap-2 text-body-sm font-body mt-2">
                  <div>
                    <dt className="text-on-surface-muted">Organization Type</dt>
                    <dd className="text-on-surface font-bold">University/Educational institution</dd>
                  </div>
                  <div>
                    <dt className="text-on-surface-muted">Approved Sector</dt>
                    <dd className="text-on-surface font-bold">Higher Education</dd>
                  </div>
                </dl>
              </div>
              <div className="pt-gutter-sm border-t border-outline flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-label text-label-md text-success">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">description</span>
                  Published Privacy Policy
                </span>
                <Link href="/citizens/organizations/somali-national-university" className="inline-flex items-center justify-center px-3.5 py-1.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-navy transition-colors duration-state-change">View Profile</Link>
              </div>
            </article>
          </div>

          
          <div className="flex items-center justify-between pt-gutter-sm">
            <span data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted tabular-nums">Page 1 of 1</span>
            <div className="flex items-center gap-1">
              <button type="button" disabled className="px-3 py-1.5 rounded border border-outline bg-surface text-on-surface-muted font-label text-label-md opacity-60 cursor-not-allowed">Previous</button>
              <button type="button" className="px-3 py-1.5 rounded bg-primary text-on-primary font-label text-label-md">1</button>
              <button type="button" disabled className="px-3 py-1.5 rounded border border-outline bg-surface text-on-surface-muted font-label text-label-md opacity-60 cursor-not-allowed">Next</button>
            </div>
          </div>
        </section>

        
        <section id="state-empty" hidden className="bg-surface border border-outline rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <div className="w-12 h-12 rounded-full bg-surface-muted text-on-surface-muted flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">search_off</span>
          </div>
          <h2 data-design-text-token="title-lg" className="font-headline text-title-lg text-navy">No matching organizations found</h2>
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted max-w-md">
            Try adjusting your search terms or clearing the selected filters. Only organizations approved for public release appear in this directory.
          </p>
          <button type="button" id="empty-reset-btn" className="mt-2 px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy">Reset Search</button>
        </section>

        
        <section id="state-loading" hidden className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md" aria-busy="true" aria-label="Loading organizations">
          <div className="bg-surface border border-outline rounded-md p-gutter-lg animate-pulse flex flex-col gap-3">
            <div className="h-5 w-2/3 bg-surface-subtle rounded"></div>
            <div className="h-4 w-1/2 bg-surface-subtle rounded"></div>
            <div className="h-8 w-full bg-surface-subtle rounded mt-2"></div>
          </div>
          <div className="bg-surface border border-outline rounded-md p-gutter-lg animate-pulse flex flex-col gap-3">
            <div className="h-5 w-2/3 bg-surface-subtle rounded"></div>
            <div className="h-4 w-1/2 bg-surface-subtle rounded"></div>
            <div className="h-8 w-full bg-surface-subtle rounded mt-2"></div>
          </div>
        </section>

        
        <section id="state-error" hidden role="alert" className="bg-error-container border border-error/30 rounded-md p-gutter-lg flex items-start gap-3">
          <span className="material-symbols-outlined text-error text-[22px] shrink-0" aria-hidden="true">error</span>
          <div className="flex flex-col gap-1">
            <h2 data-design-text-token="title-md" className="font-headline text-title-md text-on-error-container">Unable to load organization directory</h2>
            <p data-design-text-token="body-md" className="font-body text-body-md text-on-error-container">We could not retrieve the public organization directory right now. Please try again shortly.</p>
            <button type="button" id="error-retry-btn" className="mt-2 w-fit px-3.5 py-1.5 rounded bg-error text-on-error font-label text-label-md">Retry</button>
          </div>
        </section>

      </div>
    </main>
  </div>

  


</div>;
}
