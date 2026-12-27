"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { demoEnabled } from "@/lib/portal-mode";
import { post, errorMessage, ApiError } from "@/services/api/client";
import { mockDatabase } from "@/data/mockDatabase";
import { isStaffPasswordValid } from "@/services/admin.service";
import {
  hasVerifiedPortalReset,
  portalLoginPath,
  requestPortalReset,
  resetPortalPassword,
  verifyPortalReset,
  type Portal,
} from "@/services/portal-auth.service";
import { authButton, authInput } from "./authStyles";
import {
  AdminSignInHeader,
  CitizenSignInHeader,
  OrganizationSignInHeader,
} from "./PortalBrandHeader";

const subscribe = () => () => {};
export function PortalRecovery({
  portal,
  step,
}: {
  portal: Portal;
  step: "email" | "code" | "password";
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const verified = useSyncExternalStore(
    subscribe,
    () => !demoEnabled() || hasVerifiedPortalReset(portal),
    () => false,
  );
  useEffect(() => {
    if (
      demoEnabled() &&
      step === "password" &&
      !hasVerifiedPortalReset(portal) &&
      !done
    )
      router.replace("/forgot-password?portal=" + portal);
  }, [step, portal, router, done]);
  const path = (next: string) =>
    "/forgot-password?portal=" + portal + (next === "code" ? "&step=code" : "");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    if (!demoEnabled()) {
      try {
        if (step === "email") {
          await post("/auth/request-password-reset", {
            email: String(data.get("email") ?? ""),
            redirectTo:
              window.location.origin + "/reset-password/" + portal,
          });
          setDone(true);
        } else if (step === "password") {
          const token = new URLSearchParams(window.location.search).get(
            "token",
          );
          if (!token)
            throw new ApiError(400, "OPEN_THE_LINK_FROM_YOUR_RECOVERY_EMAIL");
          if (data.get("password") !== data.get("confirm"))
            throw new ApiError(400, "PASSWORDS_DO_NOT_MATCH");
          await post("/auth/reset-password", {
            token,
            newPassword: String(data.get("password") ?? ""),
          });
          window.history.replaceState(
            null,
            "",
            "/reset-password?portal=" + portal,
          );
          setDone(true);
        } else throw new ApiError(400, "USE_THE_RECOVERY_LINK_FROM_YOUR_EMAIL");
      } catch (e) {
        setError(errorMessage(e));
      }
      return;
    }
    if (step === "email") {
      if (!requestPortalReset(portal, String(data.get("email") ?? ""))) {
        setError("Unable to start recovery for this account.");
        return;
      }
      router.push(path("code"));
    } else if (step === "code") {
      if (!verifyPortalReset(portal, String(data.get("code") ?? ""))) {
        setError("The verification code is invalid or expired.");
        return;
      }
      router.push("/reset-password?portal=" + portal);
    } else {
      const password = String(data.get("password") ?? "");
      if (password !== data.get("confirm")) {
        setError("Passwords do not match.");
        return;
      }
      if (!isStaffPasswordValid(password)) {
        setError("The new password does not meet the requirements below.");
        return;
      }
      if (!resetPortalPassword(portal, password)) {
        setError("Recovery expired. Request a new code.");
        return;
      }
      setDone(true);
    }
  }
  if (step === "password" && !verified && !done) return null;
  const title = done
    ? !demoEnabled() && step === "email"
      ? "Check Your Email"
      : "Password Updated"
    : step === "email"
      ? "Password Recovery"
      : step === "code"
        ? "Verify Identity"
        : "Set New Password";
  return (
    <div
      className={
        portal === "citizen"
          ? "citizens-portal min-h-screen bg-surface-muted text-on-surface font-body flex flex-col"
          : portal === "organization"
            ? "organizations-portal min-h-screen bg-light-surface text-light-on-surface font-body flex flex-col"
            : "admin-portal min-h-screen bg-admin-light-surface text-admin-light-on-surface font-admin-body flex flex-col"
      }
    >
      {portal === "admin" && <AdminSignInHeader recovery />}
      {portal === "organization" && <OrganizationSignInHeader recovery />}
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <section className="w-full max-w-md rounded-admin-md border border-admin-light-outline-variant bg-admin-light-surface-container-lowest p-6 sm:p-8 flex flex-col gap-4">
          {portal === "citizen" ? (
            <CitizenSignInHeader>
              <h1 className="font-headline text-headline-md text-navy mt-1">
                {title}
              </h1>
            </CitizenSignInHeader>
          ) : (
            <h1 className="font-admin-headline text-admin-headline-lg text-admin-light-primary">
              {title}
            </h1>
          )}
          {done ? (
            <p role="status">
              {!demoEnabled() && step === "email"
                ? "If this address is eligible, a password recovery link has been prepared. Follow that link to continue."
                : "Your password has been updated."}
            </p>
          ) : (
            <form key={step} onSubmit={submit} className="flex flex-col gap-4">
              {step === "email" && (
                <label className="flex flex-col gap-1.5">
                  Registered email
                  <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    className={authInput}
                  />
                </label>
              )}
              {step === "code" && (
                <>
                  <label className="flex flex-col gap-1.5">
                    Verification Code
                    <input
                      name="code"
                      required
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      className={authInput}
                    />
                  </label>
                  <p className="text-admin-body-sm text-admin-light-on-surface-variant">
                    {demoEnabled() ? (
                      <>
                        Demo code {mockDatabase.settings.demoPasswordResetCode}.
                        No email is sent.
                      </>
                    ) : (
                      "Follow the recovery link from your email."
                    )}
                  </p>
                </>
              )}
              {step === "password" && (
                <>
                  <label className="flex flex-col gap-1.5">
                    New Password
                    <input
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      required
                      className={authInput}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    Confirm New Password
                    <input
                      name="confirm"
                      type="password"
                      autoComplete="new-password"
                      required
                      className={authInput}
                    />
                  </label>
                  <p className="text-admin-body-sm text-admin-light-on-surface-variant">
                    Use 12 or more characters with uppercase, lowercase, a
                    number and a symbol.
                  </p>
                </>
              )}
              {error && (
                <p
                  role="alert"
                  className="text-admin-light-error text-admin-body-sm"
                >
                  {error}
                </p>
              )}
              <button type="submit" className={authButton}>
                {step === "email"
                  ? demoEnabled()
                    ? "Request Verification Code"
                    : "Request Recovery Link"
                  : step === "code"
                    ? "Verify Code"
                    : "Reset Password"}
              </button>
            </form>
          )}
          <Link
            href={step === "code" ? path("email") : portalLoginPath(portal)}
            className="text-admin-light-secondary font-admin-label text-admin-label-sm hover:underline"
          >
            {step === "code" ? "Change Email" : "Back to Sign In"}
          </Link>
        </section>
      </main>
    </div>
  );
}
