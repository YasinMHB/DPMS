"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { post, ApiError } from "@/services/api/client";
import { refreshSession, sessionChanged } from "@/services/api/session";
import type { Portal, Values } from "@/services/api/types";
import { DataForm, Notice, Panel, s, type Field } from "./ui";
const labels: Record<Portal, string> = {
  citizens: "Citizen",
  organizations: "Organization",
  admin: "DPA staff",
};
export function AuthScreen({
  portal,
  mode,
  token,
}: {
  portal: Portal;
  mode:
    | "login"
    | "register"
    | "verify"
    | "forgot-password"
    | "reset-password"
    | "two-factor";
  token?: string;
}) {
  const router = useRouter(),
    [done, setDone] = useState(false),
    [backup, setBackup] = useState(false);
  const origin = () => window.location.origin;
  async function submit(v: Values) {
    if (mode === "login") {
      const result = await post<{ twoFactorRedirect?: boolean }>(
        "/auth/sign-in/email",
        { email: v.email, password: v.password, rememberMe: false },
      );
      if (result.twoFactorRedirect) {
        router.push("/" + portal + "/two-factor");
        return;
      }
      await refreshSession();
      sessionChanged();
      router.push("/" + portal + "/dashboard");
    } else if (mode === "register") {
      if (v.password !== v.confirm)
        throw new ApiError(400, "PASSWORDS_DO_NOT_MATCH");
      await post("/auth/sign-up/email", {
        name: v.name,
        email: v.email,
        password: v.password,
        callbackURL: origin() + "/" + portal + "/login",
      });
      setDone(true);
    } else if (mode === "verify") {
      await post("/auth/send-verification-email", {
        email: v.email,
        callbackURL: origin() + "/" + portal + "/login",
      });
      setDone(true);
    } else if (mode === "forgot-password") {
      await post("/auth/request-password-reset", {
        email: v.email,
        redirectTo: origin() + "/reset-password?portal=" + portal,
      });
      setDone(true);
    } else if (mode === "reset-password") {
      if (!token) throw new ApiError(400, "RESET_LINK_REQUIRED");
      if (v.password !== v.confirm)
        throw new ApiError(400, "PASSWORDS_DO_NOT_MATCH");
      await post("/auth/reset-password", { token, newPassword: v.password });
      setDone(true);
      window.history.replaceState(null, "", "/reset-password?portal=" + portal);
    } else {
      await post(
        backup
          ? "/auth/two-factor/verify-backup-code"
          : "/auth/two-factor/verify-totp",
        { code: v.code, trustDevice: false },
      );
      await refreshSession();
      sessionChanged();
      router.push("/" + portal + "/dashboard");
    }
  }
  const password: Field = {
    name: "password",
    label: mode === "login" ? "Password" : "New password",
    type: "password",
    required: true,
    minLength: mode === "login" ? undefined : 12,
    maxLength: 128,
    help: mode === "login" ? undefined : "Use 12–128 characters.",
  };
  const email: Field = {
    name: "email",
    label: "Email address",
    type: "email",
    required: true,
    maxLength: 254,
  };
  const fields: Field[] =
    mode === "login"
      ? [email, password]
      : mode === "register"
        ? [
            {
              name: "name",
              label: "Full name",
              required: true,
              maxLength: 200,
            },
            email,
            password,
            {
              ...password,
              name: "confirm",
              label: "Confirm password",
              help: undefined,
            },
          ]
        : mode === "reset-password"
          ? [
              password,
              {
                ...password,
                name: "confirm",
                label: "Confirm password",
                help: undefined,
              },
            ]
          : mode === "two-factor"
            ? [
                {
                  name: "code",
                  label: backup ? "Recovery code" : "Authenticator code",
                  required: true,
                  maxLength: 100,
                },
              ]
            : [email];
  const title =
    mode === "login"
      ? "Sign in"
      : mode === "register"
        ? "Create an account"
        : mode === "verify"
          ? "Verify your email"
          : mode === "forgot-password"
            ? "Password recovery"
            : mode === "reset-password"
              ? "Set a new password"
              : "Two-factor verification";
  return (
    <div className={s.auth}>
      <Panel title={labels[portal] + " · " + title}>
        {done ? (
          <Notice>
            {mode === "register"
              ? "Your account is created. Follow the email verification link before signing in."
              : mode === "reset-password"
                ? "Your password has been updated. Sign in with your new password."
                : "If the address is eligible, a link has been prepared. Follow the link to continue."}
          </Notice>
        ) : mode === "reset-password" && !token ? (
          <Notice>
            Open the link from your password recovery email to set a new
            password.
          </Notice>
        ) : (
          <DataForm
            key={mode + ":" + backup}
            fields={fields}
            onSubmit={submit}
            submitLabel={mode === "two-factor" ? "Verify" : title}
          />
        )}
        {mode === "two-factor" && (
          <button
            type="button"
            className={s.button + " " + s.secondary}
            onClick={() => setBackup((v) => !v)}
          >
            {backup ? "Use authenticator" : "Use a recovery code"}
          </button>
        )}
        <div className={s.actions}>
          <Link className={s.link} href={"/" + portal + "/login"}>
            Sign in
          </Link>
          {portal !== "admin" && (
            <Link className={s.link} href={"/" + portal + "/register"}>
              Create account
            </Link>
          )}
          <Link className={s.link} href={"/forgot-password?portal=" + portal}>
            Forgot password?
          </Link>
          <Link className={s.link} href={"/" + portal + "/verify"}>
            Resend verification link
          </Link>
        </div>
      </Panel>
    </div>
  );
}
export function SecurityScreen({
  portal,
  staff,
}: {
  portal: Portal;
  staff: boolean;
}) {
  const [setup, setSetup] = useState<{
      totpURI: string;
      backupCodes: string[];
    } | null>(null),
    [regenerated, setRegenerated] = useState<string[]>([]);
  return (
    <>
      <h1>Account security</h1>
      <p className={s.lead}>
        Manage your password and authenticator. Recovery codes are shown only
        when you create them.
      </p>
      <Panel title="Authenticator setup">
        {setup ? (
          <>
            <Notice>
              Add this account in your authenticator and save the recovery codes
              securely before verifying.
            </Notice>
            <label className={s.field}>
              Authenticator setup key
              <input
                readOnly
                value={new URL(setup.totpURI).searchParams.get("secret") ?? ""}
                autoComplete="off"
              />
            </label>
            <details>
              <summary>Recovery codes</summary>
              <div className={s.secret}>{setup.backupCodes.join("\n")}</div>
            </details>
            <DataForm
              fields={[
                {
                  name: "code",
                  label: "Current authenticator code",
                  required: true,
                },
                {
                  name: "saved",
                  label: "I have saved my recovery codes securely.",
                  type: "checkbox",
                  required: true,
                },
              ]}
              submitLabel="Verify authenticator"
              onSubmit={async (v) => {
                await post("/auth/two-factor/verify-totp", {
                  code: v.code,
                  trustDevice: false,
                });
                setSetup(null);
                await refreshSession();
                sessionChanged();
              }}
            />
          </>
        ) : (
          <DataForm
            fields={[
              {
                name: "password",
                label: "Current password",
                type: "password",
                required: true,
              },
            ]}
            submitLabel="Set up authenticator"
            onSubmit={async (v) => {
              setSetup(
                await post("/auth/two-factor/enable", { password: v.password }),
              );
            }}
          />
        )}
      </Panel>
      <Panel title="Change password">
        <DataForm
          fields={[
            {
              name: "currentPassword",
              label: "Current password",
              type: "password",
              required: true,
            },
            {
              name: "password",
              label: "New password",
              type: "password",
              required: true,
              minLength: 12,
              maxLength: 128,
            },
            {
              name: "confirm",
              label: "Confirm new password",
              type: "password",
              required: true,
              minLength: 12,
              maxLength: 128,
            },
          ]}
          submitLabel="Update password"
          onSubmit={async (v) => {
            if (v.password !== v.confirm)
              throw new ApiError(400, "PASSWORDS_DO_NOT_MATCH");
            await post("/auth/change-password", {
              currentPassword: v.currentPassword,
              newPassword: v.password,
              revokeOtherSessions: true,
            });
            sessionChanged();
          }}
        />
      </Panel>
      <Panel title="Replace recovery codes">
        <DataForm
          fields={[
            {
              name: "password",
              label: "Current password",
              type: "password",
              required: true,
            },
          ]}
          submitLabel="Generate new recovery codes"
          onSubmit={async (v) => {
            const result = await post<{ backupCodes: string[] }>(
              "/auth/two-factor/generate-backup-codes",
              { password: v.password },
            );
            setRegenerated(result.backupCodes);
          }}
        />
        {regenerated.length > 0 && (
          <div className={s.secret}>{regenerated.join("\n")}</div>
        )}
      </Panel>
      {!staff && (
        <Panel title="Disable authenticator">
          <DataForm
            fields={[
              {
                name: "password",
                label: "Current password",
                type: "password",
                required: true,
              },
            ]}
            submitLabel="Disable authenticator"
            onSubmit={async (v) => {
              await post("/auth/two-factor/disable", { password: v.password });
              sessionChanged();
            }}
          />
        </Panel>
      )}
      <Link className={s.link} href={"/" + portal + "/dashboard"}>
        Back to dashboard
      </Link>
    </>
  );
}
