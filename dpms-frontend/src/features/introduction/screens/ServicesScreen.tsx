"use client";
import Link from "next/link";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";

export function ServicesScreen() {
  
  const [portalOpen, setPortalOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  
  return <div className="min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col">

  
  <header className="sticky top-0 z-40 px-gutter-md lg:px-gutter-lg pt-gutter-md">
    <div className="max-w-7xl mx-auto bg-light-surface-card border border-light-outline-variant rounded-lg lg:rounded-full shadow-sm px-gutter-md lg:px-gutter-lg py-2.5 flex items-center justify-between gap-gutter-md">
      <Link href="/" className="flex items-center gap-gutter-sm min-w-0 lg:shrink-0">
        <div className="w-10 h-10 rounded bg-primary-navy text-white flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">verified_user</span>
        </div>
        <div className="flex flex-col">
          <span data-design-text-token="title-sm" className="font-title text-body-sm font-semibold text-primary-navy tracking-tight uppercase leading-tight lg:whitespace-nowrap">Somali Data Protection Authority</span>
          <span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider lg:whitespace-nowrap">Public Information &amp; Services</span>
        </div>
      </Link>

      <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-gutter-md">
        <Link href="/" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">Home</Link>
        <Link href="/about" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">About DPA</Link>
        <Link href="/data-protection" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">Data Protection</Link>
        <Link href="/services" aria-current="page" className="font-label text-label-lg text-primary-navy border-b-2 border-teal pb-1 whitespace-nowrap">Services</Link>
        <Link href="/resources" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">Resources</Link>
        <Link href="/news" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">News &amp; Updates</Link>
        <Link href="/contact" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">Contact</Link>
      </nav>

      <div className="flex items-center gap-gutter-sm">
        <div data-component-id="dropdown-menu-with-icon" data-component-type="dropdown-menu" data-component-variant="with-icon" className="relative">
          <button id="portal-access-btn" type="button" aria-haspopup="true" aria-expanded={portalOpen} aria-controls="menu-portal-access" className="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 rounded lg:rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-navy transition-colors duration-state-change shrink-0 whitespace-nowrap" onClick={() => setPortalOpen((open) => !open)}>
            <span data-design-text-token="label-lg">Portal Access</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">expand_more</span>
          </button>
          <ul role="menu" id="menu-portal-access" hidden={!portalOpen} className="absolute right-0 mt-gutter-sm w-80 bg-light-surface-card border border-light-outline-variant rounded-md shadow-lg p-gutter-sm flex flex-col gap-1 z-50">
            <li role="presentation" className="px-gutter-sm py-1"><span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider lg:whitespace-nowrap">Choose a DPMS portal</span></li>
            <li role="menuitem"><Link href="/organizations/login" className="rounded hover:bg-light-surface-subtle p-gutter-sm flex items-start gap-gutter-sm"><span className="material-symbols-outlined text-light-primary bg-light-primary-tint p-2 rounded shrink-0" aria-hidden="true">corporate_fare</span><div className="flex flex-col"><span data-design-text-token="title-sm" className="font-title text-title-sm text-primary-navy">Organization Portal</span><span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Data controllers &amp; processors (Login / Sign up)</span></div></Link></li>
            <li role="menuitem"><Link href="/citizens/login" className="rounded hover:bg-light-surface-subtle p-gutter-sm flex items-start gap-gutter-sm"><span className="material-symbols-outlined text-light-tertiary bg-light-teal-tint p-2 rounded shrink-0" aria-hidden="true">person</span><div className="flex flex-col"><span data-design-text-token="title-sm" className="font-title text-title-sm text-primary-navy">Citizen Portal</span><span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Citizen services &amp; complaints (Login / Sign up)</span></div></Link></li>
            <li role="separator" className="border-t border-light-outline-variant my-1"></li>
            <li role="menuitem"><Link href="/admin/login" className="rounded hover:bg-light-surface-subtle p-gutter-sm flex items-start gap-gutter-sm"><span className="material-symbols-outlined text-primary-navy bg-light-surface-subtle p-2 rounded shrink-0" aria-hidden="true">admin_panel_settings</span><div className="flex flex-col"><span data-design-text-token="title-sm" className="font-title text-title-sm text-primary-navy">DPMS Admin Portal</span><span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Authorized DPA staff login only</span></div></Link></li>
          </ul>
        </div>
        <button id="mobile-menu-btn" type="button" aria-label="Open navigation menu" aria-expanded={mobileOpen} aria-controls="mobile-nav-drawer" className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant text-primary-navy hover:bg-light-surface-subtle" onClick={() => setMobileOpen((open) => !open)}>
          <span className="material-symbols-outlined" aria-hidden="true">menu</span>
        </button>
      </div>
    </div>
    <div id="mobile-nav-drawer" hidden={!mobileOpen} className="lg:hidden max-w-6xl mx-auto mt-gutter-sm bg-light-surface-card border border-light-outline-variant rounded-md shadow-md p-gutter-md">
      <nav aria-label="Mobile navigation" className="flex flex-col gap-gutter-xs">
        <Link href="/" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">Home</Link>
        <Link href="/about" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">About DPA</Link>
        <Link href="/data-protection" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">Data Protection</Link>
        <Link href="/services" aria-current="page" className="px-gutter-sm py-2 rounded bg-light-primary-tint text-primary-navy font-label text-label-lg">Services</Link>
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
    
    <section className="py-section-sm px-gutter-md lg:px-gutter-lg">
      <div className="max-w-6xl mx-auto flex flex-col gap-gutter-md">
        <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase tracking-wider">Public Services Directory</span>
        <h1 data-design-text-token="display-md" className="font-headline text-display-md-mobile lg:text-display-md text-primary-navy text-balance">
          Find the service that fits your need.
        </h1>
        <p data-design-text-token="body-lg" className="font-body text-body-lg text-light-on-surface-muted max-w-prose">
          This public website helps you verify certificates and reach the appropriate secure DPMS portal.
        </p>

        <div role="alert" data-component-id="alert-info" data-component-type="alert" data-component-variant="info" className="flex items-start gap-gutter-sm p-gutter-md rounded-md bg-light-primary-tint border border-primary-90 text-light-on-primary-tint">
          <span className="material-symbols-outlined text-light-primary shrink-0 mt-0.5" aria-hidden="true">lock</span>
          <span data-design-text-token="body-md" className="font-body text-body-md">
            <strong>Secure services open in separate portals.</strong> Organization registration, complaint submission, and breach reporting are completed in their dedicated secure portals—not on this public website.
          </span>
        </div>
      </div>
    </section>

    
    <section className="py-gutter-lg px-gutter-md lg:px-gutter-lg">
      <div className="max-w-6xl mx-auto">
        <div className="bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
          <div className="flex items-start gap-gutter-md">
            <div className="w-12 h-12 rounded bg-light-teal-tint text-light-tertiary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">verified</span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h2 data-design-text-token="headline-sm" className="font-headline text-headline-sm text-primary-navy">Verify a Registration Certificate</h2>
                <span data-design-text-token="label-md" className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-light-teal-tint text-light-on-teal-tint">Available on public website</span>
              </div>
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                Check an organization&#39;s public certificate status (Active, Expired, or Suspended) using its unique DPMS certificate ID.
              </p>
            </div>
          </div>
          <Link href="/verify-certificate" className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-navy shrink-0 transition-colors duration-state-change">
            <span data-design-text-token="label-lg">Verify a Certificate</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
          </Link>
        </div>
      </div>
    </section>

    
    <section id="organization-portal" className="py-section-sm px-gutter-md lg:px-gutter-lg">
      <div className="max-w-6xl mx-auto flex flex-col gap-gutter-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span data-design-text-token="label-md" className="font-label text-label-md text-light-primary uppercase tracking-wider">Organization Portal Services</span>
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-primary-navy">Services for Data Controllers &amp; Processors</h2>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Link href="/organizations/login" className="inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-navy">
              <span data-design-text-token="label-lg">Organization Login / Sign Up</span>
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">open_in_new</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
          <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <span className="material-symbols-outlined text-light-primary text-headline-sm" aria-hidden="true">apartment</span>
            <h3 data-design-text-token="title-md" className="font-title text-title-md text-primary-navy">Register an Organization</h3>
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Submit your organization profile, data protection role, and supporting documents.</p>
          </article>
          <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <span className="material-symbols-outlined text-light-primary text-headline-sm" aria-hidden="true">edit_document</span>
            <h3 data-design-text-token="title-md" className="font-title text-title-md text-primary-navy">Manage Registration</h3>
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Track review progress, respond to DPA requests, and submit renewals or amendments.</p>
          </article>
          <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <span className="material-symbols-outlined text-light-tertiary text-headline-sm" aria-hidden="true">workspace_premium</span>
            <h3 data-design-text-token="title-md" className="font-title text-title-md text-primary-navy">View Registration Certificate</h3>
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Download your issued digital certificate PDF and public verification QR code.</p>
          </article>
          <article className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <span className="material-symbols-outlined text-light-error text-headline-sm" aria-hidden="true">report_problem</span>
            <h3 data-design-text-token="title-md" className="font-title text-title-md text-primary-navy">Report a Data Breach</h3>
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Submit secure breach notifications and communicate with DPA officers.</p>
          </article>
        </div>
      </div>
    </section>

    
    <section id="citizen-portal" className="py-section-sm px-gutter-md lg:px-gutter-lg bg-light-surface-card border-y border-light-outline-variant">
      <div className="max-w-6xl mx-auto flex flex-col gap-gutter-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase tracking-wider">Citizen Portal Services</span>
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-primary-navy">Services for Citizens &amp; the Public</h2>
          </div>
          <Link href="/citizens/login" className="inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-primary-navy text-white font-label text-label-lg hover:bg-light-primary">
            <span data-design-text-token="label-lg">Citizen Login / Sign Up</span>
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">open_in_new</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
          <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <span className="material-symbols-outlined text-light-warning text-headline-sm" aria-hidden="true">chat_bubble_outline</span>
            <h3 data-design-text-token="title-md" className="font-title text-title-md text-primary-navy">Submit a Personal Data Complaint</h3>
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">File a complaint about unauthorized sharing, access, or exposure of personal data.</p>
          </article>
          <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <span className="material-symbols-outlined text-light-primary text-headline-sm" aria-hidden="true">track_changes</span>
            <h3 data-design-text-token="title-md" className="font-title text-title-md text-primary-navy">Track a Complaint</h3>
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Follow your complaint reference number and view permitted DPA review updates.</p>
          </article>
          <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <span className="material-symbols-outlined text-light-tertiary text-headline-sm" aria-hidden="true">search</span>
            <h3 data-design-text-token="title-md" className="font-title text-title-md text-primary-navy">Find Registered Organizations</h3>
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Browse the approved public directory of organizations registered in DPMS.</p>
          </article>
          <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <span className="material-symbols-outlined text-primary-navy text-headline-sm" aria-hidden="true">policy</span>
            <h3 data-design-text-token="title-md" className="font-title text-title-md text-primary-navy">Access Published Privacy Policies</h3>
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Read the approved public privacy notices published by registered organizations.</p>
          </article>
        </div>
      </div>
    </section>

    
    <section id="admin-portal" className="py-section-sm px-gutter-md lg:px-gutter-lg">
      <div className="max-w-6xl mx-auto bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md">
        <div className="flex items-start gap-gutter-md">
          <span className="material-symbols-outlined text-primary-navy bg-light-surface-subtle p-3 rounded shrink-0" aria-hidden="true">admin_panel_settings</span>
          <div className="flex flex-col gap-1">
            <h3 data-design-text-token="title-md" className="font-title text-title-md text-primary-navy">DPMS Admin Portal — Authorized DPA Staff Only</h3>
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">
              Internal administration portal for authorized DPA officers and reviewers. Public self-registration is not available.
            </p>
          </div>
        </div>
        <Link href="/admin/login" className="inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 rounded border border-light-outline-variant text-primary-navy font-label text-label-lg hover:bg-light-surface-subtle shrink-0">
          <span data-design-text-token="label-lg">Staff Sign In</span>
          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">lock</span>
        </Link>
      </div>
    </section>
  </main>

  
  <footer className="bg-primary-navy text-white mt-section-sm">
    <div className="max-w-6xl mx-auto px-gutter-md lg:px-gutter-lg py-section-sm grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-xl">
      <div className="flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-9 h-9 rounded bg-white text-primary-navy flex items-center justify-center shrink-0"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">verified_user</span></div>
          <div className="flex flex-col"><span data-design-text-token="title-sm" className="font-title text-title-sm text-white uppercase">Somali Data Protection Authority</span><span data-design-text-token="label-md" className="font-label text-label-md text-primary-90 uppercase">Public Information &amp; Services</span></div>
        </div>
        <p data-design-text-token="body-sm" className="font-body text-body-sm text-primary-95">The public information and service entry point for Somalia&#39;s Data Protection Management System (DPMS).</p>
        <p data-design-text-token="body-sm" className="font-body text-body-sm text-primary-90">Official contact details pending confirmation.</p>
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
