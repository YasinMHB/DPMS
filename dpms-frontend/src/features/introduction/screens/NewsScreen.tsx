"use client";
import Link from "next/link";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";

export function NewsScreen() {
  
  const [portalOpen, setPortalOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  
  return <div className="min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col">

  
  <header className="sticky top-0 z-40 px-gutter-md lg:px-gutter-lg pt-gutter-md">
    <div className="max-w-7xl mx-auto bg-light-surface-card border border-light-outline-variant rounded-lg lg:rounded-full shadow-sm px-gutter-md lg:px-gutter-lg py-2.5 flex items-center justify-between gap-gutter-md">
      <Link href="/" className="flex items-center gap-gutter-sm min-w-0 lg:shrink-0">
        <div className="w-10 h-10 rounded bg-primary-navy text-white flex items-center justify-center shrink-0"><span className="material-symbols-outlined text-headline-sm" aria-hidden="true">verified_user</span></div>
        <div className="flex flex-col">
          <span data-design-text-token="body-sm" className="font-title text-body-sm font-semibold text-primary-navy tracking-tight uppercase leading-tight lg:whitespace-nowrap">Somali Data Protection Authority</span>
          <span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider lg:whitespace-nowrap">Public Information &amp; Services</span>
        </div>
      </Link>

      <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-gutter-md">
        <Link href="/" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">Home</Link>
        <Link href="/about" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">About DPA</Link>
        <Link href="/data-protection" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">Data Protection</Link>
        <Link href="/services" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">Services</Link>
        <Link href="/resources" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">Resources</Link>
        <Link href="/news" aria-current="page" className="font-label text-label-lg text-primary-navy border-b-2 border-teal pb-1 whitespace-nowrap">News &amp; Updates</Link>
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
        <Link href="/services" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">Services</Link>
        <Link href="/resources" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">Resources</Link>
        <Link href="/news" aria-current="page" className="px-gutter-sm py-2 rounded bg-light-primary-tint text-primary-navy font-label text-label-lg">News &amp; Updates</Link>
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
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-sm max-w-2xl">
          <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase tracking-wider">Public Announcements</span>
          <h1 data-design-text-token="display-md" className="font-headline text-display-md-mobile lg:text-display-md text-primary-navy">News &amp; Institutional Updates</h1>
          <p data-design-text-token="body-lg" className="font-body text-body-lg text-light-on-surface-muted">
            Sample announcements, regulatory guidance previews, and DPMS platform updates. Official DPA press releases will appear here once published.
          </p>
        </div>
        <div className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-md bg-light-primary-tint border border-primary-90 text-light-on-primary-tint shrink-0 self-start lg:self-auto">
          <span className="material-symbols-outlined text-light-primary text-title-md" aria-hidden="true">info</span>
          <span data-design-text-token="body-sm" className="font-body text-body-sm">Visual prototype · Sample updates</span>
        </div>
      </div>
    </section>

    
    <section className="pb-gutter-lg px-gutter-md lg:px-gutter-lg">
      <div className="max-w-6xl mx-auto bg-light-surface-card border border-light-outline-variant rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <img src="https://lh3.googleusercontent.com/aida/ALJJyrC6jqBqge1ucGUH-8ZheNXaFEGKHcEmhppXoYO_LCVOvDCf1gz3-RouFv2o1UWvba1YClayIjvvHnJrrVXFK1H8ZKNMADlCOlwKqtZByYazAtpn9s6o3OVRrqoAD5DutPFhW6372PvL_Ogx1IS0AS3apYN9TYjEJBK2nmeGeyRhjKjDHAHM3ORBIAKsVxg55iaZGd50FpaktfQ6zshgmYm_FEKuxV3-yfUXCdRSPx58av2RLRSftCDF1rV-ZNbVF1XI" alt="Modern government briefing room" className="w-full h-64 lg:h-full object-cover" />
        </div>
        <div className="lg:col-span-7 p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase tracking-wider">Featured · Public Notice</span>
              <span data-design-text-token="label-md" className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-light-surface-subtle text-light-on-surface-muted">Placeholder Announcement</span>
            </div>
            <h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-primary-navy">Preparing Your Organization for DPMS Registration</h2>
            <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
              Sample overview explaining how data controllers and processors can organize their registration records, designated contact details, and supporting documents prior to submitting an application in the Organization Portal.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
            <span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Sample Date · 2026</span>
            <Link href="/news/preparing-your-organization-for-registration" className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-primary-navy transition-colors duration-state-change">
              <span data-design-text-token="label-lg">Read full article</span>
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">arrow_forward</span>
            </Link>
          </div>
        </div>
      </div>
    </section>

    
    <section className="py-section-sm px-gutter-md lg:px-gutter-lg">
      <div className="max-w-6xl mx-auto flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-xs" aria-label="News categories">
            <span className="px-4 py-2 rounded-full bg-light-primary text-white font-label text-label-md">All Updates</span>
            <span className="px-4 py-2 rounded-full bg-light-surface-card border border-light-outline-variant text-light-on-surface font-label text-label-md">Public Notices</span>
            <span className="px-4 py-2 rounded-full bg-light-surface-card border border-light-outline-variant text-light-on-surface font-label text-label-md">Guidance</span>
            <span className="px-4 py-2 rounded-full bg-light-surface-card border border-light-outline-variant text-light-on-surface font-label text-label-md">Platform Updates</span>
          </div>
          <span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">6 sample updates</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
          <Link href="/news/preparing-your-organization-for-registration" className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-primary transition-colors duration-state-change">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase">Public Notice</span>
                <span data-design-text-token="label-md" className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-light-surface-subtle text-light-on-surface-muted">Placeholder</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">How Public Certificate Verification Works</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                Sample guide showing how citizens and partners can confirm an organization&#39;s active DPMS registration status using a certificate reference.
              </p>
            </div>
            <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
              <span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">2026</span>
              <span data-design-text-token="label-md" className="font-label text-label-md text-light-primary">Read article →</span>
            </div>
          </Link>

          <Link href="/news/preparing-your-organization-for-registration" className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-primary transition-colors duration-state-change">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase">Guidance</span>
                <span data-design-text-token="label-md" className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-light-surface-subtle text-light-on-surface-muted">Placeholder</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Submitting a Citizen Data Concern</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                Sample overview of incident details and supporting records helpful when filing a personal data concern in the Citizen Portal.
              </p>
            </div>
            <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
              <span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">2026</span>
              <span data-design-text-token="label-md" className="font-label text-label-md text-light-primary">Read article →</span>
            </div>
          </Link>

          <Link href="/news/preparing-your-organization-for-registration" className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-primary transition-colors duration-state-change">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase">Platform Update</span>
                <span data-design-text-token="label-md" className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-light-surface-subtle text-light-on-surface-muted">Placeholder</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Four-Portal DPMS Architecture Overview</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                Sample summary explaining how the public website connects to the Organization, Citizen, and Admin portals.
              </p>
            </div>
            <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
              <span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">2026</span>
              <span data-design-text-token="label-md" className="font-label text-label-md text-light-primary">Read article →</span>
            </div>
          </Link>

          <Link href="/news/preparing-your-organization-for-registration" className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-primary transition-colors duration-state-change">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase">Guidance</span>
                <span data-design-text-token="label-md" className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-light-surface-subtle text-light-on-surface-muted">Placeholder</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Understanding Data Controller &amp; Processor Roles</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                Sample explanation helping organizations determine their registration category before starting a new DPMS application.
              </p>
            </div>
            <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
              <span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">2026</span>
              <span data-design-text-token="label-md" className="font-label text-label-md text-light-primary">Read article →</span>
            </div>
          </Link>

          <Link href="/news/preparing-your-organization-for-registration" className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-primary transition-colors duration-state-change">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase">Public Notice</span>
                <span data-design-text-token="label-md" className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-light-surface-subtle text-light-on-surface-muted">Placeholder</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Public Guidance &amp; FAQ Library</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                Sample announcement introducing downloadable templates, checklists, and frequently asked questions for organizations and citizens.
              </p>
            </div>
            <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
              <span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">2026</span>
              <span data-design-text-token="label-md" className="font-label text-label-md text-light-primary">Read article →</span>
            </div>
          </Link>

          <Link href="/news/preparing-your-organization-for-registration" className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-primary transition-colors duration-state-change">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase">Platform Update</span>
                <span data-design-text-token="label-md" className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-light-surface-subtle text-light-on-surface-muted">Placeholder</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Incident &amp; Breach Reporting Workflow</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
                Sample preview of how registered organizations submit structured incident notifications and follow-up updates through DPMS.
              </p>
            </div>
            <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
              <span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">2026</span>
              <span data-design-text-token="label-md" className="font-label text-label-md text-light-primary">Read article →</span>
            </div>
          </Link>
        </div>

        
        <div className="flex items-center justify-between pt-gutter-md border-t border-light-outline-variant">
          <span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Showing 6 of 6 sample updates</span>
          <div className="flex items-center gap-gutter-xs">
            <button type="button" disabled className="px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface-muted font-label text-label-md opacity-50 cursor-not-allowed">Previous</button>
            <button type="button" className="px-3 py-1.5 rounded bg-light-primary text-white font-label text-label-md">1</button>
            <button type="button" disabled className="px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface-muted font-label text-label-md opacity-50 cursor-not-allowed">Next</button>
          </div>
        </div>
      </div>
    </section>

    
    <section className="pb-section-sm px-gutter-md lg:px-gutter-lg">
      <div className="max-w-6xl mx-auto bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs max-w-2xl">
          <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase tracking-wider">Media &amp; Public Information</span>
          <h2 data-design-text-token="headline-sm" className="font-headline text-headline-sm text-primary-navy">Looking for official guidance or press contacts?</h2>
          <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted">
            Browse our guidance library and FAQs, or submit a general enquiry through the DPA contact page.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
          <Link href="/resources" className="px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-primary-navy font-label text-label-lg hover:border-light-primary transition-colors duration-state-change">Resources &amp; FAQs</Link>
          <Link href="/contact" className="px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-navy transition-colors duration-state-change">Contact DPA</Link>
        </div>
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
