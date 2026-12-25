"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { getCertificateByNumber } from "@/services/public-site.service";

export function CertificateDefaultScreen() {
  const certificate = getCertificateByNumber("DPA 20260001482");
  const [portalOpen, setPortalOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  function handleCertificateSubmit(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); const value = (document.getElementById("cert-input") as HTMLInputElement | null)?.value.trim().toUpperCase() ?? ""; const state = value.includes("2024") ? "expired" : value.includes("2025") ? "suspended" : value.includes("2026") ? "active" : "invalid"; router.push("/verify-certificate?state=loading"); window.setTimeout(() => router.push(`/verify-certificate?state=${state}`), 300); }
  return <div className="min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col">

  
  <header className="sticky top-0 z-40 px-gutter-md lg:px-gutter-lg pt-gutter-md">
    <div className="max-w-7xl mx-auto bg-light-surface-card border border-light-outline-variant rounded-lg lg:rounded-full shadow-sm px-gutter-md lg:px-gutter-lg py-2.5 flex items-center justify-between gap-gutter-md">
      <a href="/" className="flex items-center gap-gutter-sm min-w-0 lg:shrink-0">
        <div className="w-10 h-10 rounded bg-primary-navy text-white flex items-center justify-center shrink-0"><span className="material-symbols-outlined text-headline-sm" aria-hidden="true">verified_user</span></div>
        <div className="flex flex-col">
          <span data-design-text-token="title-sm" className="font-title text-body-sm font-semibold text-primary-navy tracking-tight uppercase leading-tight lg:whitespace-nowrap">Somali Data Protection Authority</span>
          <span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider lg:whitespace-nowrap">Public Information &amp; Services</span>
        </div>
      </a>

      <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-gutter-md">
        <a href="/" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">Home</a>
        <a href="/about" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">About DPA</a>
        <a href="/data-protection" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">Data Protection</a>
        <a href="/services" aria-current="page" className="font-label text-label-lg text-primary-navy border-b-2 border-teal pb-1 whitespace-nowrap">Services</a>
        <a href="/resources" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">Resources</a>
        <a href="/news" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">News &amp; Updates</a>
        <a href="/contact" className="font-label text-label-lg text-light-on-surface-muted hover:text-primary-navy pb-1 border-b-2 border-transparent transition-colors duration-state-change whitespace-nowrap">Contact</a>
      </nav>

      <div className="flex items-center gap-gutter-sm">
        <div data-component-id="dropdown-menu-with-icon" data-component-type="dropdown-menu" data-component-variant="with-icon" className="relative">
          <button id="portal-access-btn" type="button" aria-haspopup="true" aria-expanded={portalOpen} aria-controls="menu-portal-access" className="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 rounded lg:rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-navy transition-colors duration-state-change shrink-0 whitespace-nowrap" onClick={() => setPortalOpen((open) => !open)}>
            <span data-design-text-token="label-lg">Portal Access</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">expand_more</span>
          </button>
          <ul role="menu" id="menu-portal-access" hidden={!portalOpen} className="absolute right-0 mt-gutter-sm w-80 bg-light-surface-card border border-light-outline-variant rounded-md shadow-lg p-gutter-sm flex flex-col gap-1 z-50">
            <li role="presentation" className="px-gutter-sm py-1"><span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider lg:whitespace-nowrap">Choose a DPMS portal</span></li>
            <li role="menuitem"><a href="/services#organization-portal" className="rounded hover:bg-light-surface-subtle p-gutter-sm flex items-start gap-gutter-sm"><span className="material-symbols-outlined text-light-primary bg-light-primary-tint p-2 rounded shrink-0" aria-hidden="true">corporate_fare</span><div className="flex flex-col"><span data-design-text-token="title-sm" className="font-title text-title-sm text-primary-navy">Organization Portal</span><span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Data controllers &amp; processors (Login / Sign up)</span></div></a></li>
            <li role="menuitem"><a href="/services#citizen-portal" className="rounded hover:bg-light-surface-subtle p-gutter-sm flex items-start gap-gutter-sm"><span className="material-symbols-outlined text-light-tertiary bg-light-teal-tint p-2 rounded shrink-0" aria-hidden="true">person</span><div className="flex flex-col"><span data-design-text-token="title-sm" className="font-title text-title-sm text-primary-navy">Citizen Portal</span><span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Citizen services &amp; complaints (Login / Sign up)</span></div></a></li>
            <li role="separator" className="border-t border-light-outline-variant my-1"></li>
            <li role="menuitem"><a href="/services#admin-portal" className="rounded hover:bg-light-surface-subtle p-gutter-sm flex items-start gap-gutter-sm"><span className="material-symbols-outlined text-primary-navy bg-light-surface-subtle p-2 rounded shrink-0" aria-hidden="true">admin_panel_settings</span><div className="flex flex-col"><span data-design-text-token="title-sm" className="font-title text-title-sm text-primary-navy">DPMS Admin Portal</span><span data-design-text-token="body-sm" className="font-body text-body-sm text-light-on-surface-muted">Authorized DPA staff login only</span></div></a></li>
          </ul>
        </div>
        <button id="mobile-menu-btn" type="button" aria-label="Open navigation menu" aria-expanded={mobileOpen} aria-controls="mobile-nav-drawer" className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant text-primary-navy hover:bg-light-surface-subtle" onClick={() => setMobileOpen((open) => !open)}>
          <span className="material-symbols-outlined" aria-hidden="true">menu</span>
        </button>
      </div>
    </div>
    <div id="mobile-nav-drawer" hidden={!mobileOpen} className="lg:hidden max-w-6xl mx-auto mt-gutter-sm bg-light-surface-card border border-light-outline-variant rounded-md shadow-md p-gutter-md">
      <nav aria-label="Mobile navigation" className="flex flex-col gap-gutter-xs">
        <a href="/" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">Home</a>
        <a href="/about" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">About DPA</a>
        <a href="/data-protection" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">Data Protection</a>
        <a href="/services" aria-current="page" className="px-gutter-sm py-2 rounded bg-light-primary-tint text-primary-navy font-label text-label-lg">Services</a>
        <a href="/resources" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">Resources</a>
        <a href="/news" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">News &amp; Updates</a>
        <a href="/contact" className="px-gutter-sm py-2 rounded text-light-on-surface hover:bg-light-surface-subtle font-label text-label-lg">Contact</a>
        <div className="pt-gutter-sm mt-gutter-xs border-t border-light-outline-variant flex flex-col gap-gutter-xs" aria-label="Portal Access (Mobile)">
          <span className="px-gutter-sm font-label text-label-md text-light-on-surface-muted uppercase tracking-wider">Portal Access</span>
          <a href="/services#organization-portal" className="px-gutter-sm py-2 rounded text-light-primary hover:bg-light-surface-subtle font-label text-label-lg">Organization Portal</a>
          <a href="/services#citizen-portal" className="px-gutter-sm py-2 rounded text-light-tertiary hover:bg-light-surface-subtle font-label text-label-lg">Citizen Portal</a>
          <a href="/services#admin-portal" className="px-gutter-sm py-2 rounded text-primary-navy hover:bg-light-surface-subtle font-label text-label-lg">DPMS Admin Portal (Staff)</a>
        </div>
      </nav>
    </div>
  </header>

  <main className="flex-1 py-section-sm px-gutter-md lg:px-gutter-lg">
    <div className="max-w-4xl mx-auto flex flex-col gap-gutter-lg">
      
      <div className="flex flex-col gap-gutter-sm">
        <span data-design-text-token="label-md" className="font-label text-label-md text-light-tertiary uppercase tracking-wider">Public Verification</span>
        <h1 data-design-text-token="display-md" className="font-headline text-display-md-mobile lg:text-display-md text-primary-navy">Verify a Registration Certificate</h1>
        <p data-design-text-token="body-lg" className="font-body text-body-lg text-light-on-surface-muted">
          Enter an organization&#39;s DPMS certificate ID to check its approved public registration status.
        </p>
        <div role="alert" className="flex items-start gap-gutter-sm p-gutter-md rounded-md bg-light-primary-tint border border-primary-90 text-light-on-primary-tint">
          <span className="material-symbols-outlined text-light-primary shrink-0 mt-0.5" aria-hidden="true">info</span>
          <span data-design-text-token="body-sm" className="font-body text-body-sm">
            <strong>Visual prototype only:</strong> Sample certificate records below are illustrative placeholders and do not represent live registry data.
          </span>
        </div>
      </div>

      
      <section className="bg-light-surface-card border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
        <form id="verify-form" onSubmit={handleCertificateSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-end gap-gutter-md">
          <label className="flex-1 flex flex-col gap-gutter-xs">
            <span data-design-text-token="label-lg" className="font-label text-label-lg text-primary-navy">Certificate ID / Reference</span>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined text-light-on-surface-muted absolute left-3 pointer-events-none text-title-lg" aria-hidden="true">badge</span>
              <input id="cert-input" type="text" defaultValue="DPA 20260001482" placeholder="e.g. DPA 20260001482" className="w-full pl-10 pr-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-light-on-surface font-mono text-mono-sm focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint focus:outline-none" />
            </div>
          </label>
          <button type="submit" className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-primary-navy transition-colors duration-state-change">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">search</span>
            <span data-design-text-token="label-lg">Verify certificate</span>
          </button>
        </form>

      </section>

      
      <section id="panel-valid" className="cert-panel bg-light-surface-card border border-light-outline-variant rounded-lg overflow-hidden">
        <div className="bg-light-success-tint border-b border-light-outline-variant px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm text-light-on-success-tint">
            <span className="material-symbols-outlined text-light-success" aria-hidden="true">verified</span>
            <span data-design-text-token="title-md" className="font-title text-title-md">Certificate Verified (Sample)</span>
          </div>
          <span role="status" className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-success text-white font-label text-label-md">
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">check_circle</span>
            <span>Active</span>
          </span>
        </div>
        <div className="p-gutter-lg grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
          <div><span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface-muted uppercase block">Organization Name</span><span data-design-text-token="title-md" className="font-title text-title-md text-primary-navy">{certificate?.organizationName}</span></div>
          <div><span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface-muted uppercase block">Certificate ID</span><span data-design-text-token="mono-sm" className="font-mono text-mono-sm text-primary-navy tabular-nums">{certificate?.certificateNumber}</span></div>
          <div><span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface-muted uppercase block">Issue Date</span><span data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface tabular-nums">{certificate?.issuedAt}</span></div>
          <div><span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface-muted uppercase block">Expiry Date</span><span data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface tabular-nums">{certificate?.expiresAt}</span></div>
          <div><span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface-muted uppercase block">Certificate Status</span><span data-design-text-token="body-md" className="font-body text-body-md text-light-success font-semibold">Active</span></div>
          <div><span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface-muted uppercase block">Verification Reference</span><span data-design-text-token="mono-sm" className="font-mono text-mono-sm text-light-on-surface-muted tabular-nums">{certificate?.verificationReference}</span></div>
        </div>
      </section>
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
          <li><a href="/about" className="hover:text-white underline-offset-4 hover:underline">About the DPA</a></li>
          <li><a href="/data-protection" className="hover:text-white underline-offset-4 hover:underline">Data Protection</a></li>
          <li><a href="/services" className="hover:text-white underline-offset-4 hover:underline">Public Services</a></li>
          <li><a href="/news" className="hover:text-white underline-offset-4 hover:underline">News &amp; Updates</a></li>
        </ul>
      </div>
      <div className="flex flex-col gap-gutter-sm">
        <h3 data-design-text-token="title-sm" className="font-title text-title-sm text-white">Portals &amp; Tools</h3>
        <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-primary-95">
          <li><a href="/verify-certificate" className="hover:text-white underline-offset-4 hover:underline">Verify a Certificate</a></li>
          <li><a href="/resources" className="hover:text-white underline-offset-4 hover:underline">Resources &amp; FAQs</a></li>
          <li><a href="/services#organization-portal" className="hover:text-white underline-offset-4 hover:underline">Organization Portal</a></li>
          <li><a href="/services#citizen-portal" className="hover:text-white underline-offset-4 hover:underline">Citizen Portal</a></li>
        </ul>
      </div>
      <div className="flex flex-col gap-gutter-sm">
        <h3 data-design-text-token="title-sm" className="font-title text-title-sm text-white">Contact (Placeholders)</h3>
        <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-primary-95">
          <li><a href="/contact" className="hover:text-white underline-offset-4 hover:underline">General enquiries</a></li>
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
          <a href="/data-protection" className="hover:text-white">Privacy Notice</a>
          <a href="/resources" className="hover:text-white">Accessibility</a>
          <a href="/resources" className="hover:text-white">Terms of Use</a>
        </div>
      </div>
    </div>
  </footer>

  


</div>;
}
