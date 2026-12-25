"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export function AdminSignInHeader({ recovery = false }: { recovery?: boolean }) {
  return <header className="bg-admin-light-primary text-admin-light-on-primary px-6 py-3 border-b border-admin-light-outline-variant">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-admin bg-admin-light-secondary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-admin-light-on-secondary text-[20px]" aria-hidden="true">shield_lock</span>
          </div>
          <div>
            <p className="font-admin-headline text-admin-label-md tracking-wide uppercase text-admin-light-on-primary" data-design-text-token="label-md">Somali Data Protection Authority</p>
            {!recovery && (<p className="font-admin-body text-admin-body-sm text-admin-light-primary-container" data-design-text-token="body-sm">DPMS — Internal Administration Portal</p>)}
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-admin-light-surface-container-lowest/10 border border-admin-light-on-primary/20">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">verified_user</span>
          <span className="font-admin-label text-admin-label-sm" data-design-text-token="label-sm">Authorized Personnel Only</span>
        </div>
      </div>
    </header>;
}

export function OrganizationSignInHeader({ recovery = false }: { recovery?: boolean }) {
  return <header className="bg-light-surface-card border-b border-light-outline-variant px-gutter-md lg:px-gutter-xl py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-10 h-10 rounded bg-primary-navy text-white flex items-center justify-center shrink-0">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-headline-sm"
              >
                verified_user
              </span>
            </div>
            <div className="flex flex-col">
              <span
                className="font-title text-title-sm text-primary-navy uppercase leading-tight"
                data-design-text-token="title-sm"
              >
                Somali Data Protection Authority
              </span>
              {!recovery && (<span
                className="font-label text-label-md text-light-on-surface-muted uppercase tracking-wider"
                data-design-text-token="label-md"
              >
                DPMS Organization Portal
              </span>)}
            </div>
          </div>
          <Link
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-primary-navy whitespace-nowrap"
            href="/"
          >
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-title-sm"
            >
              arrow_back
            </span>
            <span data-design-text-token="label-lg">Public Website</span>
          </Link>
        </div>
      </header>;
}

export function CitizenSignInHeader({ children }: { children: ReactNode }) {
  return <header className="flex flex-col items-center text-center mb-gutter-lg pb-gutter-lg border-b border-outline">
          <div className="w-12 h-12 rounded bg-navy text-on-navy flex items-center justify-center mb-gutter-sm">
            <span className="material-symbols-outlined text-[26px]" aria-hidden="true">verified_user</span>
          </div>
          <p data-design-text-token="label-md" className="font-label text-label-md text-primary tracking-wide uppercase">Somali Data Protection Authority</p>
          {children}</header>;
}
