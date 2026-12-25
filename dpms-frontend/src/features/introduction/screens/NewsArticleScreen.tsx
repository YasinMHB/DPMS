"use client";
import Link from "next/link";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";

export function NewsArticleScreen() {
  
  const [portalOpen, setPortalOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  
  return <div className="min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col">

  
  <header className="sticky top-0 z-40 px-gutter-md lg:px-gutter-lg pt-gutter-md">
    <div className="max-w-7xl mx-auto bg-light-surface-card border border-light-outline-variant rounded-lg lg:rounded-full shadow-sm px-gutter-md lg:px-gutter-lg py-2.5 flex items-center justify-between gap-gutter-md">
      <Link href="/" className="flex items-center gap-gutter-sm min-w-0 lg:shrink-0">
        <div className="w-10 h-10 rounded bg-primary-navy text-white flex items-center justify-center shrink-0"><span className="material-symbols-outlined text-headline-sm" aria-hidden="true">verified_user</span></div>
        <div className="flex flex-col">
          <span data-design-text-token="title-sm" className="font-title text-body-sm font-semibold text-primary-navy tracking-tight uppercase leading-tight lg:whitespace-nowrap">Somali Data Protection Authority</span>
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

  <main className="flex-1 py-section-sm px-gutter-md lg:px-gutter-lg">
    <div className="max-w-6xl mx-auto flex flex-col gap-gutter-lg">
      
      <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-xs font-body text-body-sm text-light-on-surface-muted">
        <Link href="/news" className="hover:text-primary-navy inline-flex items-center gap-1">
          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">arrow_back</span>
          <span>News &amp; Updates</span>
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-primary-navy">Article Detail</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        
        <article className="lg:col-span-8 bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase">Public Notice</span>
              <span data-design-text-token="label-md" className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-light-surface-subtle text-light-on-surface-muted">Placeholder Article</span>
              <span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Sample Date · 2026</span>
            </div>
            <h1 data-design-text-token="display-md" className="font-headline text-display-md-mobile lg:text-display-md text-primary-navy text-balance">
              Preparing Your Organization for DPMS Registration
            </h1>
          </header>

          <img src="https://lh3.googleusercontent.com/aida/ALJJyrC6jqBqge1ucGUH-8ZheNXaFEGKHcEmhppXoYO_LCVOvDCf1gz3-RouFv2o1UWvba1YClayIjvvHnJrrVXFK1H8ZKNMADlCOlwKqtZByYazAtpn9s6o3OVRrqoAD5DutPFhW6372PvL_Ogx1IS0AS3apYN9TYjEJBK2nmeGeyRhjKjDHAHM3ORBIAKsVxg55iaZGd50FpaktfQ6zshgmYm_FEKuxV3-yfUXCdRSPx58av2RLRSftCDF1rV-ZNbVF1XI" alt="Modern government briefing room" className="w-full h-64 sm:h-80 object-cover rounded-md" />

          <div className="flex flex-col gap-gutter-md max-w-prose">
            <p data-design-text-token="body-lg" className="font-body text-body-lg text-light-on-surface text-pretty">
              [Placeholder Content] Data controllers and processors preparing to register with the Somali Data Protection Authority can streamline their application by gathering core organization records in advance.
            </p>
            <h2 data-design-text-token="headline-sm" className="font-headline text-headline-sm text-primary-navy pt-gutter-sm">Baseline Information Required</h2>
            <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted text-pretty">
              Within the secure Organization Portal, applicants provide their legal organization name, registration and operating license numbers, physical address, primary contact details, and a description of how personal information is handled.
            </p>
            <h2 data-design-text-token="headline-sm" className="font-headline text-headline-sm text-primary-navy pt-gutter-sm">Review &amp; Certificate Issuance</h2>
            <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-muted text-pretty">
              Once submitted, DPA officers review each section and supporting document. A registration certificate is issued only after required documents are complete, DPA review is approved, and applicable fee payment is confirmed.
            </p>
          </div>
        </article>

        
        <aside className="lg:col-span-4 flex flex-col gap-gutter-lg">
          <div className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h2 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">Related Actions</h2>
            <Link href="/organizations/login" className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-navy">
              <span data-design-text-token="label-lg">Open Organization Portal</span>
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">open_in_new</span>
            </Link>
            <Link href="/verify-certificate" className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded border border-light-outline-variant text-primary-navy font-label text-label-lg hover:bg-light-surface-subtle">
              <span data-design-text-token="label-lg">Verify a Certificate</span>
            </Link>
          </div>

          <div className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 data-design-text-token="title-lg" className="font-title text-title-lg text-primary-navy">More Updates</h2>
            <Link href="/news" className="py-2 border-b border-light-outline-variant text-primary-navy hover:text-light-primary font-title text-title-sm">How Public Certificate Verification Works</Link>
            <Link href="/news" className="py-2 text-primary-navy hover:text-light-primary font-title text-title-sm">Submitting a Citizen Data Concern</Link>
          </div>
        </aside>
      </div>
    </div>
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
