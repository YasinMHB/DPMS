"use client";

import { useState, type FormEvent } from "react";
import { isWorkEmail } from "@/lib/organization-validation";
import { requestOrganizationPasswordReset, resetOrganizationPassword } from "@/services/organization.service";

export function OrganizationPasswordRecovery({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<"email" | "reset" | "done">("email");
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (step === "email") {
      if (!isWorkEmail(email)) { setError("Enter a valid work email address."); return; }
      if (!requestOrganizationPasswordReset(email)) {
        setError("No verified demo account was found for this email."); return;
      }
      setStep("reset");
    } else if (step === "reset") {
      if (password.length < 8) { setError("Use at least eight characters."); return; }
      if (password !== confirm) { setError("Passwords do not match."); return; }
      if (!resetOrganizationPassword(code, password)) { setError("The code is invalid or expired."); return; }
      setStep("done");
    }
  }
  const inputClass = "w-full px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-card text-light-on-surface font-body text-body-md";
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <section role="dialog" aria-modal="true" aria-labelledby="recovery-title"
      className="w-full max-w-md rounded-md bg-light-surface-card border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
      <h2 id="recovery-title" className="font-title text-title-md text-primary-navy">
        {step === "email" ? "Recover your password" : step === "reset" ? "Reset your password" : "Password updated"}
      </h2>
      {step === "done" ? <p role="status">Your demo password has been updated.</p> :
        <form data-org-recovery="true" noValidate onSubmit={submit} className="flex flex-col gap-gutter-md">
          {step === "email" ? <label className="flex flex-col gap-1">Work email
            <input autoFocus type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </label> : <>
            <p className="text-body-sm text-light-on-surface-muted">Demo recovery code is 123456. No email is sent.</p>
            <label className="flex flex-col gap-1">Recovery code
              <input autoFocus inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} className={inputClass} />
            </label>
            <label className="flex flex-col gap-1">New password
              <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
            </label>
            <label className="flex flex-col gap-1">Confirm password
              <input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputClass} />
            </label>
          </>}
          {error && <p role="alert" className="text-light-error text-body-sm">{error}</p>}
          <button type="submit" className="rounded bg-light-primary text-white px-4 py-2 font-label">
            {step === "email" ? "Request recovery code" : "Update password"}
          </button>
        </form>}
      <button type="button" onClick={onClose} className="self-start text-light-primary font-label">
        {step === "done" ? "Back to sign in" : "Cancel"}
      </button>
    </section>
  </div>;
}
