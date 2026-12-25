"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerCitizen } from "@/services/citizen.service";

export function CitizenAccountRegistration() {
  const router = useRouter();
  const [registrationError, setRegistrationError] = useState("");
  function handleRegistration(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); const name = (document.getElementById("reg-name") as HTMLInputElement | null)?.value ?? ""; const email = (document.getElementById("reg-email") as HTMLInputElement | null)?.value ?? ""; const phone = (document.getElementById("reg-phone") as HTMLInputElement | null)?.value ?? ""; const password = (document.getElementById("reg-password") as HTMLInputElement | null)?.value ?? ""; const confirm = (document.getElementById("reg-confirm") as HTMLInputElement | null)?.value ?? ""; const acknowledged = (document.getElementById("reg-ack") as HTMLInputElement | null)?.checked ?? false; if (!name || !email || !phone || !password) { setRegistrationError("Please complete all required fields before continuing."); return; } if (password !== confirm) { setRegistrationError("Passwords do not match. Please re-enter both password fields."); return; } if (!acknowledged) { setRegistrationError("Please confirm the required privacy acknowledgment checkbox to create your account."); return; } const result = registerCitizen({ name, email, phone, password }); if (result.ok) router.push("/citizens/verify-account"); else setRegistrationError("An account already exists for this email address."); }
  return <div className={"citizens-portal " + "bg-surface-muted text-on-surface font-body antialiased"}>

  <div className="min-h-[1024px] flex flex-col justify-between py-gutter-xl px-gutter-md sm:px-gutter-lg" data-stitch-vh="min-h-[1024px]===min-h-screen">
    <main className="w-full max-w-[520px] mx-auto my-auto">
      <div className="bg-surface border border-outline rounded-md shadow-sm p-gutter-lg sm:p-gutter-xl">
        
        <header className="flex flex-col items-center text-center mb-gutter-lg pb-gutter-lg border-b border-outline">
          <div className="w-12 h-12 rounded bg-navy text-on-navy flex items-center justify-center mb-gutter-sm">
            <span className="material-symbols-outlined text-[26px]" aria-hidden="true">person_add</span>
          </div>
          <p data-design-text-token="label-md" className="font-label text-label-md text-primary tracking-wide uppercase">Somali Data Protection Authority</p>
          <h1 data-design-text-token="headline-md" className="font-headline text-headline-md text-navy mt-1">Create Citizen Account</h1>
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted mt-1 text-pretty">
            Register with only the essential contact details needed to submit and track personal data protection complaints.
          </p>
        </header>

        
        <div id="reg-alert" hidden={!registrationError} role="alert" className="mb-gutter-md rounded p-3.5 border bg-error-container border-error/30 text-on-error-container flex items-start gap-2.5">
          <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">error</span>
          <div>
            <p data-design-text-token="label-lg" className="font-label text-label-lg">Please check your registration details</p>
            <p id="reg-alert-msg" data-design-text-token="body-sm" className="font-body text-body-sm mt-0.5">{registrationError}</p>
          </div>
        </div>

        <form id="reg-form" onSubmit={handleRegistration} className="flex flex-col gap-gutter-md" noValidate>
          
          <label className="flex flex-col gap-1.5">
            <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Full name</span>
            <input id="reg-name" type="text" autoComplete="name" placeholder="Enter your full name" className="w-full rounded border border-outline-strong bg-surface px-3 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
          </label>

          
          <label className="flex flex-col gap-1.5">
            <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Email address</span>
            <input id="reg-email" type="email" autoComplete="email" inputMode="email" placeholder="citizen@example.so" className="w-full rounded border border-outline-strong bg-surface px-3 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
          </label>

          
          <label className="flex flex-col gap-1.5">
            <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Phone number</span>
            <input id="reg-phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="+252 61 000 0000" className="w-full rounded border border-outline-strong bg-surface px-3 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
            <span data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Used for account verification and permitted complaint updates.</span>
          </label>

          
          <div className="flex flex-col gap-1.5">
            <label htmlFor="reg-password" data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Password</label>
            <input id="reg-password" type="password" autoComplete="new-password" placeholder="Create a strong password" className="w-full rounded border border-outline-strong bg-surface px-3 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">Use at least 8 characters with a mix of letters, numbers, and symbols.</p>
          </div>

          
          <label className="flex flex-col gap-1.5">
            <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Confirm password</span>
            <input id="reg-confirm" type="password" autoComplete="new-password" placeholder="Re-enter your password" className="w-full rounded border border-outline-strong bg-surface px-3 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
          </label>

          
          <aside className="rounded bg-surface-muted border border-outline p-3 flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[18px] text-teal shrink-0 mt-0.5" aria-hidden="true">shield</span>
            <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted text-pretty">
              <strong className="text-on-surface">Privacy Notice:</strong> The Somali Data Protection Authority collects only the minimum information required to create your citizen account and communicate permitted case updates.
            </p>
          </aside>

          
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input id="reg-ack" type="checkbox" className="mt-1 rounded border-outline-strong text-primary focus:ring-primary" />
            <span data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface text-pretty">
              I acknowledge the Citizens Portal privacy notice and understand that my account details are handled for DPMS service access <span className="text-on-surface-muted">(subject to DPA-approved wording)</span>.
            </span>
          </label>

          
          <button type="submit" data-component-id="button-primary" data-component-type="button" data-component-variant="primary" className="w-full mt-1 inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy transition-colors duration-state-change">
            <span data-design-text-token="label-lg">Create Account</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
          </button>
        </form>

        
        <div className="mt-gutter-lg pt-gutter-md border-t border-outline text-center">
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted">
            Already have a citizen account?
            <Link href="/citizens/login" data-design-text-token="label-lg" className="font-label text-label-lg text-primary hover:underline ml-1">Sign In</Link>
          </p>
        </div>
      </div>
    </main>

    <footer className="max-w-[520px] w-full mx-auto mt-gutter-lg text-center">
      <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">
        Somali Data Protection Authority · Data Protection Management System (DPMS) · Prototype View
      </p>
    </footer>
  </div>

  


</div>;
}
