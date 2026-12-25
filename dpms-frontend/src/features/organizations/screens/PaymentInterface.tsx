"use client";
import { OrganizationSidebar } from "@/features/organizations/components/OrganizationSidebar";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import Link from "next/link";

export function PaymentInterface() {
  return <div className={"organizations-portal min-h-[1024px] bg-light-surface text-light-on-surface font-body flex flex-col"}>
<header className="sticky top-0 z-40 bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-lg py-2.5">
<div className="flex items-center justify-between gap-gutter-md">
<div className="flex items-center gap-gutter-sm min-w-0">
<button aria-label="Toggle navigation sidebar" className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-primary-navy hover:bg-light-surface-subtle shrink-0" id="sidebar-toggle" type="button"><span aria-hidden="true" className="material-symbols-outlined">menu</span></button>
<div className="w-9 h-9 rounded bg-primary-navy text-white flex items-center justify-center shrink-0"><span aria-hidden="true" className="material-symbols-outlined text-title-lg">verified_user</span></div>
<div className="flex flex-col min-w-0"><span className="font-title text-body-sm font-semibold text-primary-navy uppercase leading-tight truncate">Somali Data Protection Authority</span><span className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider truncate">DPMS · Organization Portal</span></div>
</div>

</div>
</header>
<div className="flex-1 flex min-h-[1024px]" data-stitch-vh="min-h-[1024px]===min-h-screen">
<aside className="w-64 bg-light-surface-card border-r border-light-outline-variant p-gutter-md flex flex-col justify-between shrink-0 hidden lg:flex" id="org-sidebar">
<OrganizationSidebar />
<div className="p-3 rounded bg-light-surface border border-light-outline-variant font-body text-body-sm text-light-on-surface-muted"><strong className="text-primary-navy block">Role: Data Controller</strong><span>Reg Ref: REG-SO-2019-4418</span></div>
</aside>
<main className="flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg min-w-0">
<div>
<nav aria-label="Breadcrumb" className="font-body text-body-sm text-light-on-surface-muted">Organization Portal / <Link className="hover:underline" href="/organizations/payments">Payments</Link> / <span className="text-primary-navy">Checkout</span></nav>
<h1 className="font-headline text-headline-lg text-primary-navy" data-design-text-token="headline-lg">Pay Invoice INV-2026-104</h1>
</div>

<section className="bg-light-surface-card border border-light-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-md max-w-2xl" id="pay-ready">
<div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
<span className="font-title text-title-md text-primary-navy">Select Payment Method</span>
<span className="font-headline text-headline-sm text-primary-navy tabular-nums">$250.00 <span className="font-body text-body-sm text-light-on-surface-muted">(Sample)</span></span>
</div>
<div className="flex flex-col gap-gutter-sm font-body text-body-md">
<label className="flex items-center gap-3 p-3 rounded border border-light-primary bg-light-primary-tint/30"><input defaultChecked className="text-light-primary" name="pm" type="radio" /><span><strong>Government Bank Transfer</strong> (EFT / Swift Reference)</span></label>
<label className="flex items-center gap-3 p-3 rounded border border-light-outline-variant"><input className="text-light-primary" name="pm" type="radio" /><span><strong>Mobile Money Gateway</strong> (EVC Plus / Zaad / Sahal — Placeholder)</span></label>
<label className="flex items-center gap-3 p-3 rounded border border-light-outline-variant"><input className="text-light-primary" name="pm" type="radio" /><span><strong>Corporate Card</strong> (Visa / Mastercard)</span></label>
</div>
<button className="w-full py-3 rounded bg-light-primary text-white font-label text-label-lg hover:bg-primary-navy" data-org-click="setPayState(&#39;processing&#39;)" type="button">Authorize &amp; Pay $250.00</button>
</section>






</main>
</div>

</div>;
}
