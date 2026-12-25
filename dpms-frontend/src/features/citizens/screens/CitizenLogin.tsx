"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginCitizen } from "@/services/citizen.service";

export function CitizenLogin() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  function handleLogin(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); const email = (document.getElementById("login-email") as HTMLInputElement | null)?.value ?? ""; const password = (document.getElementById("login-password") as HTMLInputElement | null)?.value ?? ""; if (!email.trim() || !password.trim()) { router.push("/citizens/login?state=missing"); return; } const result = loginCitizen(email, password); if (!result.ok) { router.push(result.reason === "verification-required" ? "/citizens/login?state=verification-required" : "/citizens/login?state=invalid"); return; } router.push("/citizens/dashboard"); }
  return <div className={"citizens-portal " + "bg-surface-muted text-on-surface font-body antialiased"}>

  <div className="min-h-[1024px] flex flex-col justify-between py-gutter-xl px-gutter-md sm:px-gutter-lg" data-stitch-vh="min-h-[1024px]===min-h-screen">
    
    <main className="w-full max-w-[460px] mx-auto my-auto">
      <div className="bg-surface border border-outline rounded-md shadow-sm p-gutter-lg sm:p-gutter-xl">
        
        <header className="flex flex-col items-center text-center mb-gutter-lg pb-gutter-lg border-b border-outline">
          <div className="w-12 h-12 rounded bg-navy text-on-navy flex items-center justify-center mb-gutter-sm">
            <span className="material-symbols-outlined text-[26px]" aria-hidden="true">verified_user</span>
          </div>
          <p data-design-text-token="label-md" className="font-label text-label-md text-primary tracking-wide uppercase">Somali Data Protection Authority</p>
          <h1 data-design-text-token="headline-md" className="font-headline text-headline-md text-navy mt-1">Citizens Portal Sign In</h1>
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted mt-1 text-pretty">
            Access your citizen account to submit complaints, track progress, and manage preferences.
          </p>
        </header>

        
        <div id="auth-alert" hidden role="alert" className="mb-gutter-md rounded p-3.5 border flex items-start gap-2.5">
          <span id="auth-alert-icon" className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">error</span>
          <div className="flex flex-col gap-1">
            <p id="auth-alert-title" data-design-text-token="label-lg" className="font-label text-label-lg"></p>
            <p id="auth-alert-desc" data-design-text-token="body-sm" className="font-body text-body-sm"></p>
            <Link id="auth-alert-link" hidden href="/citizens/verify-account" data-design-text-token="label-md" className="font-label text-label-md underline mt-0.5 w-fit">Go to Account Verification</Link>
          </div>
        </div>

        
        <form id="login-form" className="flex flex-col gap-gutter-md" noValidate onSubmit={handleLogin}>
          
          <label data-component-id="input-field-icon" data-component-type="input-field" data-component-variant="with-icon" className="flex flex-col gap-1.5">
            <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Email address or account identifier</span>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3 text-[18px] text-on-surface-muted pointer-events-none" aria-hidden="true">mail</span>
              <input id="login-email" type="email" autoComplete="username" placeholder="citizen@example.so" className="w-full rounded border border-outline-strong bg-surface pl-10 pr-3 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
            </div>
            <span id="email-error" hidden role="alert" data-design-text-token="body-sm" className="font-body text-body-sm text-error">Please enter your registered email address or account identifier.</span>
          </label>

          
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="login-password" data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Password</label>
              <Link href="/citizens/forgot-password" data-design-text-token="label-md" className="font-label text-label-md text-primary hover:underline">Forgot Password?</Link>
            </div>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3 text-[18px] text-on-surface-muted pointer-events-none" aria-hidden="true">lock</span>
              <input id="login-password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" className="w-full rounded border border-outline-strong bg-surface pl-10 pr-11 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
              <button id="toggle-password" type="button" aria-label="Show password" aria-pressed="false" className="absolute right-2 p-1.5 rounded text-on-surface-muted hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" onClick={() => setShowPassword((value) => !value)}>
                <span id="toggle-password-icon" className="material-symbols-outlined text-[18px]" aria-hidden="true">{showPassword ? "visibility_off" : "visibility"}</span>
              </button>
            </div>
            <span id="password-error" hidden role="alert" data-design-text-token="body-sm" className="font-body text-body-sm text-error">Please enter your password.</span>
          </div>

          
          <button data-component-id="button-primary" data-component-type="button" data-component-variant="primary" type="submit" className="w-full mt-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change">
            <span data-design-text-token="label-lg">Sign In</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
          </button>
        </form>

        
        <div className="mt-gutter-lg pt-gutter-md border-t border-outline text-center">
          <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted">
            New to the DPMS Citizens Portal?
            <Link href="/citizens/register" data-design-text-token="label-lg" className="font-label text-label-lg text-primary hover:underline ml-1">Create Citizen Account</Link>
          </p>
        </div>

        
        <aside className="mt-gutter-md rounded bg-surface-muted border border-outline p-3 flex items-start gap-2.5">
          <span className="material-symbols-outlined text-[18px] text-teal shrink-0 mt-0.5" aria-hidden="true">shield</span>
          <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted text-pretty">
            <strong className="text-on-surface">Privacy &amp; Security Notice:</strong> Only sign in on official Somali Data Protection Authority portals. Your account access and complaint records are protected against unauthorized disclosure.
          </p>
        </aside>
      </div>
    </main>

    
    <footer className="max-w-[460px] w-full mx-auto mt-gutter-lg text-center">
      <p data-design-text-token="body-sm" className="font-body text-body-sm text-on-surface-muted">
        Somali Data Protection Authority · Data Protection Management System (DPMS) · Prototype View
      </p>
    </footer>
  </div>

  


</div>;
}
