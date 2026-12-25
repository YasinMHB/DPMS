"use client";
import Link from "next/link";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";

export function HomeScreen() {
  
  const [portalOpen, setPortalOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  
  return <div className="min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col">

  
  <header className="sticky top-0 z-40 px-gutter-md lg:px-gutter-lg pt-gutter-md">
    <div className="max-w-7xl mx-auto bg-light-surface-card border border-light-outline-variant rounded-lg lg:rounded-full shadow-sm px-gutter-md lg:px-gutter-lg py-2.5 flex items-center justify-between gap-gutter-md">
      
      <Link href="/" className="flex items-center gap-gutter-sm min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded">
        <div className="w-10 h-10 rounded bg-primary-navy text-white flex items-center justify-center shrink-0" aria-label="DPA Shield Placeholder Logo">
          <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">verified_user</span>
        </div>
        <div className="flex flex-col">
          <span data-design-text-token="title-sm" className="font-title text-body-sm font-semibold text-primary-navy tracking-tight uppercase leading-tight lg:whitespace-nowrap">Somali Data Protection Authority</span>
          <span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider lg:whitespace-nowrap">Public Information &amp; Services</span>
        </div>
      </Link>

      
      <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-gutter-md">
        <Link href="/" aria-current="page" className="font-label text-label-lg text-primary-navy border-b-2 border-teal pb-1 whitespace-nowrap">Home</Link>
        <Link href="/about" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">About DPA</Link>
        <Link href="/data-protection" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">Data Protection</Link>
        <Link href="/services" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">Services</Link>
        <Link href="/resources" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">Resources</Link>
        <Link href="/news" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">News &amp; Updates</Link>
        <Link href="/contact" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">Contact</Link>
      </nav>

      
      <div className="flex items-center gap-gutter-sm">
        <div data-component-id="dropdown-menu-with-icon" data-component-type="dropdown-menu" data-component-variant="with-icon" className="relative">
          <button id="portal-access-btn" type="button" aria-haspopup="true" aria-expanded={portalOpen} aria-controls="menu-portal-access" className="inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-primary-navy text-light-on-primary font-label text-label-lg hover:bg-primary-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change" onClick={() => setPortalOpen((open) => !open)}>
            <span data-design-text-token="label-lg">Portal Access</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">expand_less</span>
          </button>

          <ul role="menu" id="menu-portal-access" hidden={!portalOpen} className="absolute right-0 mt-gutter-sm w-80 bg-light-surface-card border border-light-outline-variant rounded-md shadow-lg p-gutter-sm flex flex-col gap-1 z-50">
            <li role="presentation" className="px-gutter-sm py-1">
              <span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider lg:whitespace-nowrap">Choose a DPMS portal</span>
            </li>
            <li role="menuitem">
              <Link href="/organizations/login" className="rounded hover:bg-light-surface-subtle p-gutter-sm flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-light-primary bg-light-primary-tint p-2 rounded shrink-0" aria-hidden="true">corporate_fare</span>
                <div className="flex flex-col">
                  <span data-design-text-token="title-sm" className="font-title text-title-sm text-primary-navy">Organization Portal</span>
                  <span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Data controllers &amp; processors (Login / Sign up)</span>
                </div>
              </Link>
            </li>
            <li role="menuitem">
              <Link href="/citizens/login" className="rounded hover:bg-light-surface-subtle p-gutter-sm flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-light-tertiary bg-light-teal-tint p-2 rounded shrink-0" aria-hidden="true">person</span>
                <div className="flex flex-col">
                  <span data-design-text-token="title-sm" className="font-title text-title-sm text-primary-navy">Citizen Portal</span>
                  <span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Citizen services &amp; complaints (Login / Sign up)</span>
                </div>
              </Link>
            </li>
            <li role="separator" className="border-t border-light-outline-variant my-1"></li>
            <li role="menuitem">
              <Link href="/admin/login" className="rounded hover:bg-light-surface-subtle p-gutter-sm flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-primary-navy bg-light-surface-subtle p-2 rounded shrink-0" aria-hidden="true">admin_panel_settings</span>
                <div className="flex flex-col">
                  <span data-design-text-token="title-sm" className="font-title text-title-sm text-primary-navy">DPMS Admin Portal</span>
                  <span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Authorized DPA staff login only</span>
                </div>
              </Link>
            </li>
          </ul>
        </div>

        <button id="mobile-menu-btn" type="button" aria-label="Open navigation menu" aria-expanded={mobileOpen} aria-controls="mobile-nav-drawer" className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant text-primary-navy hover:bg-light-surface-subtle" onClick={() => setMobileOpen((open) => !open)}>
          <span className="material-symbols-outlined" aria-hidden="true">menu</span>
        </button>
      </div>
    </div>

    
    <div id="mobile-nav-drawer" hidden={!mobileOpen} className="lg:hidden max-w-6xl mx-auto mt-gutter-sm bg-light-surface-card border border-light-outline-variant rounded-md shadow-md p-gutter-md">
      <nav aria-label="Mobile navigation" className="flex flex-col gap-gutter-xs">
        <Link href="/" aria-current="page" className="px-gutter-sm py-2 rounded bg-light-primary-tint text-primary-navy font-label text-label-lg">Home</Link>
        <Link href="/about" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">About DPA</Link>
        <Link href="/data-protection" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">Data Protection</Link>
        <Link href="/services" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">Services</Link>
        <Link href="/resources" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">Resources</Link>
        <Link href="/news" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">News &amp; Updates</Link>
        <Link href="/contact" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">Contact</Link>
        <div className="pt-gutter-sm mt-gutter-xs border-t border-light-outline-variant flex flex-col gap-gutter-xs" aria-label="Portal Access (Mobile)">
          <span className="px-gutter-sm font-label text-label-md text-light-on-surface-muted uppercase tracking-wider">Portal Access</span>
          <Link href="/organizations/login" className="px-gutter-sm py-2 rounded text-light-primary hover:bg-light-surface-subtle font-label text-label-lg">Organization Portal</Link>
          <Link href="/citizens/login" className="px-gutter-sm py-2 rounded text-light-tertiary hover:bg-light-surface-subtle font-label text-label-lg">Citizen Portal</Link>
          <Link href="/admin/login" className="px-gutter-sm py-2 rounded text-primary-navy hover:bg-light-surface-subtle font-label text-label-lg">DPMS Admin Portal (Staff)</Link>
        </div>
      </nav>
    </div>
  </header>

  <main className="flex-1">
    
    <section className="py-section-sm lg:py-section-lg px-gutter-md lg:px-gutter-lg">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <div className="inline-flex items-center gap-gutter-sm">
            <span className="w-6 h-0.5 bg-teal" aria-hidden="true"></span>
            <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase tracking-wider">Somali Data Protection Authority</span>
          </div>
          <h1 data-design-text-token="display-lg" className="font-headline text-display-lg-mobile lg:text-display-lg text-primary-navy text-balance">
            Protecting Personal Data. Building Digital Trust.
          </h1>
          <p data-design-text-token="body-lg" className="font-body text-body-lg text-light-on-surface-muted max-w-prose text-pretty">
            The Somali Data Protection Authority works to promote responsible handling of personal information, strengthen privacy awareness, and support a trusted digital environment in Somalia.
          </p>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <Link href="/services" data-component-id="button-with-icon" data-component-type="button" data-component-variant="with-icon" className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-navy transition-colors duration-state-change">
              <span data-design-text-token="label-lg">Explore Our Services</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
            </Link>
            <Link href="/data-protection" data-component-id="button-secondary" data-component-type="button" data-component-variant="secondary" className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-surface-card border border-light-outline-variant text-primary-navy font-label text-label-lg hover:bg-light-primary-tint hover:border-light-primary transition-colors duration-state-change">
              <span data-design-text-token="label-lg">Learn About Data Protection</span>
            </Link>
          </div>
          <div className="flex items-center gap-gutter-sm pt-gutter-xs">
            <span className="w-8 h-8 rounded bg-light-teal-tint text-light-tertiary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">verified_user</span>
            </span>
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">
              <strong className="text-primary-navy">Official DPMS Public Entry Point</strong> — Clear guidance and trusted access to public &amp; portal services.
            </p>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-md">
            <img src="https://lh3.googleusercontent.com/aida/ALJJyrDhs6zNesoRo8HKtD4ks08FhNgqh2OKLX5lNjbhwrFdLDrvJiKWuv-cPFUY9PKFz8z3PjejIUnHXMzTrH5wrKxxGCahiOacIx2PNxquaXQcIjTSIemOB9haXlQr1SGAveYAvJKr8CllvJ6qYq49IQNFtO3n0nSxBZb0nXOuP_rtYUSIjaOb-vh4MkcvIfCLgICVLLgXjSI1VeDBg1GMNG-s4himBgcVlwDVBMowB5-bTLEBmvpgPHNSgw" alt="Somali Data Protection Authority digital trust and personal data protection illustration" className="w-full h-auto rounded object-cover" />
            <div className="mt-gutter-md flex items-center justify-between gap-gutter-sm px-gutter-sm py-2 bg-light-surface rounded">
              <span data-design-text-token="label-md" className="font-label text-label-md text-primary-navy">People · DPA · Organizations</span>
              <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary">Integrated DPMS</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    
    <section className="py-section-sm px-gutter-md lg:px-gutter-lg bg-light-surface-card border-y border-light-outline-variant">
      <div className="max-w-6xl mx-auto flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase tracking-wider">Public Services</span>
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-primary-navy">Key DPMS Services at a Glance</h2>
          </div>
          <Link href="/services" className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-primary-navy">
            <span data-design-text-token="label-lg">View all services</span>
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">arrow_forward</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
          <article data-component-id="card-action" data-component-type="card" data-component-variant="action" className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md h-full">
            <div className="flex flex-col gap-gutter-md">
              <div className="w-11 h-11 rounded bg-light-primary-tint text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">apartment</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Register an Organization</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                Start or continue data controller and processor registration in the secure Organization Portal.
              </p>
            </div>
            <footer className="pt-gutter-sm border-t border-light-outline-variant">
              <Link href="/organizations/login" className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-primary-navy">
                <span data-design-text-token="label-lg">Organization Portal</span>
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">open_in_new</span>
              </Link>
            </footer>
          </article>

          <article data-component-id="card-action" data-component-type="card" data-component-variant="action" className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md h-full">
            <div className="flex flex-col gap-gutter-md">
              <div className="w-11 h-11 rounded bg-light-teal-tint text-light-tertiary flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">verified</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Verify a Certificate</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                Check public registration certificate status using an organization&#39;s official DPMS reference number.
              </p>
            </div>
            <footer className="pt-gutter-sm border-t border-light-outline-variant">
              <Link href="/verify-certificate" className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-primary-navy">
                <span data-design-text-token="label-lg">Verify now</span>
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">arrow_forward</span>
              </Link>
            </footer>
          </article>

          <article data-component-id="card-action" data-component-type="card" data-component-variant="action" className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md h-full">
            <div className="flex flex-col gap-gutter-md">
              <div className="w-11 h-11 rounded bg-light-warning-tint text-light-warning flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">chat_bubble_outline</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Submit a Complaint</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                Report a personal data concern and track your complaint progress through the Citizen Portal.
              </p>
            </div>
            <footer className="pt-gutter-sm border-t border-light-outline-variant">
              <Link href="/citizens/login" className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-primary-navy">
                <span data-design-text-token="label-lg">Citizen Portal</span>
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">open_in_new</span>
              </Link>
            </footer>
          </article>

          <article data-component-id="card-action" data-component-type="card" data-component-variant="action" className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md h-full">
            <div className="flex flex-col gap-gutter-md">
              <div className="w-11 h-11 rounded bg-light-error-tint text-light-error flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">report_problem</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Report a Data Breach</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                Access the designated secure Organization Portal channel for reporting a personal data breach.
              </p>
            </div>
            <footer className="pt-gutter-sm border-t border-light-outline-variant">
              <Link href="/organizations/login" className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-primary-navy">
                <span data-design-text-token="label-lg">Open breach channel</span>
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">open_in_new</span>
              </Link>
            </footer>
          </article>
        </div>
      </div>
    </section>

    
    <section className="py-section-sm px-gutter-md lg:px-gutter-lg">
      <div className="max-w-6xl mx-auto bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase tracking-wider">About the Authority</span>
          <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-primary-navy">Supporting a Trusted Digital Environment in Somalia</h2>
          <p data-design-text-token="body-lg" className="font-body text-body-lg text-light-on-surface-muted text-pretty">
            The Somali Data Protection Authority (DPA) serves as the public institution responsible for administering the Data Protection Management System (DPMS), guiding organizations on responsible data handling, and helping citizens understand how personal information is protected.
          </p>
          <div>
            <Link href="/about" className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-primary-navy">
              <span data-design-text-token="label-lg">Read more about the DPA</span>
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">arrow_forward</span>
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <div className="bg-light-surface rounded-md p-gutter-md border border-light-outline-variant flex flex-col gap-gutter-xs">
            <span className="material-symbols-outlined text-light-primary text-headline-sm" aria-hidden="true">fact_check</span>
            <h3 data-design-text-token="title-sm" className="font-title text-title-sm text-primary-navy">Public Registry</h3>
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Maintains verifiable registration records for data controllers and processors.</p>
          </div>
          <div className="bg-light-surface rounded-md p-gutter-md border border-light-outline-variant flex flex-col gap-gutter-xs">
            <span className="material-symbols-outlined text-light-tertiary text-headline-sm" aria-hidden="true">policy</span>
            <h3 data-design-text-token="title-sm" className="font-title text-title-sm text-primary-navy">Compliance &amp; Guidance</h3>
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Supports structured compliance reviews and public awareness materials.</p>
          </div>
        </div>
      </div>
    </section>

    
    <section className="py-section-sm px-gutter-md lg:px-gutter-lg">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
        
        <article className="bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-lg h-full">
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-10 h-10 rounded bg-light-primary-tint text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined" aria-hidden="true">corporate_fare</span>
              </span>
              <span data-design-text-token="label-md" className="font-label text-label-md text-light-primary uppercase tracking-wider">For Organizations</span>
            </div>
            <h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-primary-navy">Services for Data Controllers &amp; Processors</h2>
            <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
              Manage your organization&#39;s data protection lifecycle in a dedicated, auditable self-service portal.
            </p>
            <ul className="flex flex-col gap-gutter-sm pt-gutter-xs">
              <li className="flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface">
                <span className="material-symbols-outlined text-light-tertiary text-title-md" aria-hidden="true">check_circle</span>
                <span>Organization registration and renewal applications</span>
              </li>
              <li className="flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface">
                <span className="material-symbols-outlined text-light-tertiary text-title-md" aria-hidden="true">check_circle</span>
                <span>Registration certificate download and status tracking</span>
              </li>
              <li className="flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface">
                <span className="material-symbols-outlined text-light-tertiary text-title-md" aria-hidden="true">check_circle</span>
                <span>Compliance questionnaire submissions &amp; policy updates</span>
              </li>
              <li className="flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface">
                <span className="material-symbols-outlined text-light-tertiary text-title-md" aria-hidden="true">check_circle</span>
                <span>Data breach reporting and secure DPA communication</span>
              </li>
            </ul>
          </div>
          <div>
            <Link href="/organizations/login" className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-navy transition-colors duration-state-change">
              <span data-design-text-token="label-lg">Access Organization Portal</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
            </Link>
          </div>
        </article>

        
        <article className="bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-lg h-full">
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-10 h-10 rounded bg-light-teal-tint text-light-tertiary flex items-center justify-center">
                <span className="material-symbols-outlined" aria-hidden="true">groups</span>
              </span>
              <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase tracking-wider">For Citizens</span>
            </div>
            <h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-primary-navy">Services for Citizens &amp; Public Visitors</h2>
            <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
              Access clear privacy guidance, look up registered organizations, and submit personal data complaints securely.
            </p>
            <ul className="flex flex-col gap-gutter-sm pt-gutter-xs">
              <li className="flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface">
                <span className="material-symbols-outlined text-light-primary text-title-md" aria-hidden="true">check_circle</span>
                <span>Understanding personal data protection in plain language</span>
              </li>
              <li className="flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface">
                <span className="material-symbols-outlined text-light-primary text-title-md" aria-hidden="true">check_circle</span>
                <span>Finding registered organizations in the public directory</span>
              </li>
              <li className="flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface">
                <span className="material-symbols-outlined text-light-primary text-title-md" aria-hidden="true">check_circle</span>
                <span>Accessing published organization privacy policies</span>
              </li>
              <li className="flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface">
                <span className="material-symbols-outlined text-light-primary text-title-md" aria-hidden="true">check_circle</span>
                <span>Submitting complaints and following review progress</span>
              </li>
            </ul>
          </div>
          <div>
            <Link href="/citizens/login" className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-primary-navy text-white font-label text-label-lg hover:bg-light-primary transition-colors duration-state-change">
              <span data-design-text-token="label-lg">Access Citizen Portal</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
            </Link>
          </div>
        </article>
      </div>
    </section>

    
    <section className="py-section-sm px-gutter-md lg:px-gutter-lg bg-light-surface-card border-y border-light-outline-variant">
      <div className="max-w-6xl mx-auto flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase tracking-wider">Public Awareness</span>
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-primary-navy">Understanding Personal Data Protection</h2>
          </div>
          <Link href="/data-protection" className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-primary-navy">
            <span data-design-text-token="label-lg">Explore full guide</span>
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">arrow_forward</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <span className="material-symbols-outlined text-light-primary text-headline-md" aria-hidden="true">badge</span>
            <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">What is Personal Data?</h3>
            <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
              Information that identifies or can identify a living person, such as a name, phone number, email, or national identification details.
            </p>
          </article>
          <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <span className="material-symbols-outlined text-light-tertiary text-headline-md" aria-hidden="true">health_and_safety</span>
            <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Sensitive Information</h3>
            <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
              Health, financial, or biometric records that require heightened care and stronger safeguards when collected or stored.
            </p>
          </article>
          <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <span className="material-symbols-outlined text-primary-navy text-headline-md" aria-hidden="true">admin_panel_settings</span>
            <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Responsible Handling</h3>
            <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
              Organizations should collect only what is needed, explain why it is used, and protect records against unauthorized access.
            </p>
          </article>
        </div>
      </div>
    </section>

    
    <section className="py-section-sm px-gutter-md lg:px-gutter-lg">
      <div className="max-w-6xl mx-auto flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase tracking-wider">Announcements</span>
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-primary-navy">Latest News &amp; Updates</h2>
          </div>
          <Link href="/news" className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-primary-navy">
            <span data-design-text-token="label-lg">All news &amp; updates</span>
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">arrow_forward</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          <Link href="/news/preparing-your-organization-for-registration" className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-primary transition-colors duration-state-change">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase">Guidance</span>
                <span data-design-text-token="label-md" className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-light-surface-subtle text-light-on-surface-muted">Placeholder</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Preparing Your Organization for DPMS Registration</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                Sample article outlining the baseline organization profile and supporting documents needed before applying.
              </p>
            </div>
            <span data-design-text-token="label-md" className="font-label text-label-md text-light-primary">Read placeholder article →</span>
          </Link>

          <Link href="/news/preparing-your-organization-for-registration" className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-primary transition-colors duration-state-change">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase">Public Notice</span>
                <span data-design-text-token="label-md" className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-light-surface-subtle text-light-on-surface-muted">Placeholder</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Public Certificate Verification Guide</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                Sample announcement explaining how citizens and partners can verify an organization&#39;s registration status online.
              </p>
            </div>
            <span data-design-text-token="label-md" className="font-label text-label-md text-light-primary">Read placeholder article →</span>
          </Link>

          <Link href="/news/preparing-your-organization-for-registration" className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-primary transition-colors duration-state-change">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase">Awareness</span>
                <span data-design-text-token="label-md" className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-light-surface-subtle text-light-on-surface-muted">Placeholder</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">How to Report a Personal Data Concern</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                Sample overview of what details are helpful when submitting a complaint through the Citizen Portal.
              </p>
            </div>
            <span data-design-text-token="label-md" className="font-label text-label-md text-light-primary">Read placeholder article →</span>
          </Link>
        </div>
      </div>
    </section>

    
    <section className="py-section-sm px-gutter-md lg:px-gutter-lg">
      <div className="max-w-4xl mx-auto flex flex-col gap-gutter-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase tracking-wider">Common Questions</span>
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-primary-navy">Frequently Asked Questions</h2>
          </div>
          <Link href="/resources" className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-primary-navy">
            <span data-design-text-token="label-lg">View all FAQs &amp; resources</span>
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">arrow_forward</span>
          </Link>
        </div>

        <div data-component-id="accordion-group" data-component-type="accordion" data-component-variant="group" className="flex flex-col gap-gutter-sm">
          <details open className="group bg-light-surface-card border border-light-outline-variant rounded-md">
            <summary className="flex items-center justify-between gap-gutter-md p-gutter-lg cursor-pointer list-none font-title text-title-md text-primary-navy hover:bg-light-surface-subtle/50 rounded-md">
              <span data-design-text-token="title-md">How do I verify an organization&#39;s registration certificate?</span>
              <span className="material-symbols-outlined text-light-primary transition-transform duration-surface-enter group-open:rotate-180" aria-hidden="true">expand_more</span>
            </summary>
            <div className="px-gutter-lg pb-gutter-lg pt-gutter-xs border-t border-light-outline-variant/60">
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                Open the Verify a Certificate page and enter the organization&#39;s DPMS certificate ID to view its public status, issue date, and expiry date.
              </p>
            </div>
          </details>

          <details className="group bg-light-surface-card border border-light-outline-variant rounded-md">
            <summary className="flex items-center justify-between gap-gutter-md p-gutter-lg cursor-pointer list-none font-title text-title-md text-primary-navy hover:bg-light-surface-subtle/50 rounded-md">
              <span data-design-text-token="title-md">Where do organizations submit registration applications and breach reports?</span>
              <span className="material-symbols-outlined text-light-primary transition-transform duration-surface-enter group-open:rotate-180" aria-hidden="true">expand_more</span>
            </summary>
            <div className="px-gutter-lg pb-gutter-lg pt-gutter-xs border-t border-light-outline-variant/60">
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                All organization registrations, compliance updates, and breach reports are completed securely inside the Organization Portal, accessible from the Portal Access menu.
              </p>
            </div>
          </details>

          <details className="group bg-light-surface-card border border-light-outline-variant rounded-md">
            <summary className="flex items-center justify-between gap-gutter-md p-gutter-lg cursor-pointer list-none font-title text-title-md text-primary-navy hover:bg-light-surface-subtle/50 rounded-md">
              <span data-design-text-token="title-md">How can citizens track a submitted personal data complaint?</span>
              <span className="material-symbols-outlined text-light-primary transition-transform duration-surface-enter group-open:rotate-180" aria-hidden="true">expand_more</span>
            </summary>
            <div className="px-gutter-lg pb-gutter-lg pt-gutter-xs border-t border-light-outline-variant/60">
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                Citizens receive a unique complaint reference upon submission and can follow status updates inside the Citizen Portal.
              </p>
            </div>
          </details>
        </div>
      </div>
    </section>

    
    <section className="py-section-sm px-gutter-md lg:px-gutter-lg">
      <div className="max-w-6xl mx-auto bg-light-primary text-light-on-primary rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span data-design-text-token="label-md" className="font-label text-label-md text-primary-95 uppercase tracking-wider">Get Started</span>
          <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-white">Ready to Access DPMS Public Services?</h2>
          <p data-design-text-token="body-md" className="font-body text-body-md text-primary-95 max-w-prose">
            Verify a registration certificate online, explore data protection guidance, or proceed to the Organization or Citizen Portal.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-md shrink-0">
          <Link href="/verify-certificate" className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded bg-white text-primary-navy font-label text-label-lg hover:bg-primary-95 transition-colors duration-state-change">
            <span data-design-text-token="label-lg">Verify a Certificate</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
          </Link>
          <Link href="/contact" className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded border border-primary-90 text-white font-label text-label-lg hover:bg-primary-navy transition-colors duration-state-change">
            <span data-design-text-token="label-lg">Contact the DPA</span>
          </Link>
        </div>
      </div>
    </section>
  </main>

  
  <footer className="bg-primary-navy text-white mt-section-sm">
    <div className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg py-section-sm grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-xl">
      <div className="flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-9 h-9 rounded bg-white text-primary-navy flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">verified_user</span>
          </div>
          <div className="flex flex-col">
            <span data-design-text-token="title-sm" className="font-title text-title-sm text-white uppercase">Somali Data Protection Authority</span>
            <span data-design-text-token="label-md" className="font-label text-label-md text-primary-90 uppercase">Public Information &amp; Services</span>
          </div>
        </div>
        <p data-design-text-token="body-sm" className="font-body text-body-sm text-primary-95">
          The public information and service entry point for Somalia&#39;s Data Protection Management System (DPMS).
        </p>
        <p data-design-text-token="body-sm" className="font-body text-body-sm text-primary-90">
          Official contact details pending confirmation.
        </p>
      </div>

      <div className="flex flex-col gap-gutter-sm">
        <h3 data-design-text-token="title-sm" className="font-title text-title-sm text-white">Explore</h3>
        <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-primary-95">
          <li><Link href="/about" className="hover:text-white underline-offset-4 hover:underline">About the DPA</Link></li>
          <li><Link href="/data-protection" className="hover:text-white underline-offset-4 hover:underline">Data Protection</Link></li>
          <li><Link href="/services" className="hover:text-white underline-offset-4 hover:underline">Public Services</Link></li>
          <li><Link href="/news" className="hover:text-white underline-offset-4 hover:underline">News &amp; Updates</Link></li>
        </ul>
      </div>

      <div className="flex flex-col gap-gutter-sm">
        <h3 data-design-text-token="title-sm" className="font-title text-title-sm text-white">Portals &amp; Tools</h3>
        <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-primary-95">
          <li><Link href="/verify-certificate" className="hover:text-white underline-offset-4 hover:underline">Verify a Certificate</Link></li>
          <li><Link href="/resources" className="hover:text-white underline-offset-4 hover:underline">Resources &amp; FAQs</Link></li>
          <li><Link href="/organizations/login" className="hover:text-white underline-offset-4 hover:underline">Organization Portal</Link></li>
          <li><Link href="/citizens/login" className="hover:text-white underline-offset-4 hover:underline">Citizen Portal</Link></li>
        </ul>
      </div>

      <div className="flex flex-col gap-gutter-sm">
        <h3 data-design-text-token="title-sm" className="font-title text-title-sm text-white">Contact (Placeholders)</h3>
        <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-primary-95">
          <li><Link href="/contact" className="hover:text-white underline-offset-4 hover:underline">General enquiries</Link></li>
          <li>[Office address to be confirmed]</li>
          <li>[Telephone to be confirmed]</li>
          <li>[Email to be confirmed]</li>
        </ul>
      </div>
    </div>

    <div className="border-t border-white/15">
      <div className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg py-gutter-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm font-body text-body-sm text-primary-90">
        <span>© 2026 Somali Data Protection Authority.</span>
        <div className="flex flex-wrap items-center gap-gutter-md">
          <Link href="/data-protection" className="hover:text-white">Privacy Notice</Link>
          <Link href="/resources" className="hover:text-white">Accessibility</Link>
          <Link href="/resources" className="hover:text-white">Terms of Use</Link>
        </div>
      </div>
    </div>
  </footer>

  


</div>;
}
