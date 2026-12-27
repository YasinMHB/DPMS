import { post, ApiError } from "@/services/api/client";
import {
  refreshSession,
  sessionChanged,
  signOut,
} from "@/services/api/session";
import { notice, words, text } from "./dom";
import type { Context } from "./types";
const selected = (root: ParentNode, selector: string) =>
  root.querySelector<HTMLInputElement>(selector)?.value.trim() ?? "";
export function bindAuth(c: Context) {
  const auth =
    /^(login|register|verify(?:-account)?|two-factor|recovery)$/.test(c.route);
  if (!auth) return false;
  const root = c.root;
  // A session refresh on tab focus must not restart an in-progress enrollment.
  if (
    c.route === "two-factor" &&
    c.me?.mfaEnrollmentRequired &&
    root.querySelector<HTMLInputElement>("main form input")?.dataset.enrolled &&
    root.querySelector("[data-api-factor]")
  )
    return true;
  root.querySelectorAll<HTMLInputElement>("main input").forEach((el) => {
    if (el.type !== "checkbox" && el.type !== "radio") el.value = "";
  });
  if (c.route.startsWith("verify")) {
    root.querySelectorAll<HTMLInputElement>("main input").forEach((el) => {
      el.type = "email";
      el.removeAttribute("maxlength");
      el.placeholder = "Your registered email address";
      el.setAttribute("aria-label", "Registered email address");
    });
    root.querySelectorAll("main p").forEach((p) => {
      if (/(?:code|123456|phone|sms)/i.test(words(p)))
        p.textContent =
          "Follow the verification link sent to your email. Enter your email to resend the link.";
    });
  }
  if (c.route === "two-factor") {
    const field = root.querySelector<HTMLInputElement>("main form input");
    if (field) {
      field.value = "";
      field.removeAttribute("maxlength");
      if (c.me?.mfaEnrollmentRequired) {
        field.type = "password";
        field.inputMode = "text";
        field.autocomplete = "current-password";
        field.placeholder = "Current password";
        field.setAttribute("aria-label", "Current password");
        const title = root.querySelector("main form label");
        if (title) setLabel(title, "Current password");
        const submit = root.querySelector('main form button[type="submit"]');
        if (submit) submit.textContent = "Set up authenticator";
      } else {
        field.type = "text";
        field.inputMode = "numeric";
        field.autocomplete = "one-time-code";
        field.setAttribute("aria-label", "Authenticator code");
      }
    }
    root.querySelectorAll("main p").forEach((p) => {
      if (/(?:code.*(?:email|phone|sent)|482910|resend)/i.test(words(p)))
        p.textContent = "Enter the current code from your authenticator app.";
    });
  }
  return true;
}
function setLabel(label: Element, value: string) {
  const child = Array.from(label.childNodes).find(
    (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim(),
  );
  if (child) child.textContent = value;
  else {
    const span = label.querySelector("span");
    if (span) span.textContent = value;
  }
}
export async function authSubmit(c: Context, form: HTMLFormElement) {
  const fields = Array.from(form.querySelectorAll<HTMLInputElement>("input")),
    value = (pattern: RegExp, type?: string) =>
      fields
        .find(
          (el) =>
            (!type || el.type === type) &&
            pattern.test(
              words(el.closest("label")) || el.placeholder || el.name || el.id,
            ),
        )
        ?.value.trim() ?? "";
  const email =
      fields.find((el) => el.type === "email")?.value.trim() ||
      value(/email|identifier/i),
    password =
      form.querySelector<HTMLInputElement>(
        "#login-password,#signin-pass,#staff-password,#su-pass,#reg-password",
      )?.value ??
      fields.find((el) => el.type === "password")?.value ??
      "";
  if (c.route === "login") {
    if (!email || !password)
      throw new ApiError(400, "EMAIL_AND_PASSWORD_REQUIRED");
    const result = await post<{ twoFactorRedirect?: boolean }>(
      "/auth/sign-in/email",
      { email, password, rememberMe: false },
    );
    await refreshSession();
    sessionChanged();
    c.go(
      result.twoFactorRedirect
        ? "/admin/two-factor"
        : "/" + c.portal + "/dashboard",
    );
    return;
  }
  if (c.route === "register") {
    const acknowledgment = form.querySelector<HTMLInputElement>("#reg-ack");
    if (acknowledgment && !acknowledgment.checked)
      throw new ApiError(400, "PRIVACY_ACKNOWLEDGEMENT_REQUIRED");
    const passwords = [
      form.querySelector<HTMLInputElement>("#reg-password,#su-pass"),
      form.querySelector<HTMLInputElement>("#reg-confirm,#su-confirm"),
    ];
    if (passwords[0]?.value !== passwords[1]?.value)
      throw new ApiError(400, "PASSWORDS_DO_NOT_MATCH");
    const names = fields.filter(
      (el) =>
        el.type === "text" &&
        !/phone|org|position|title/i.test(words(el.closest("label"))),
    );
    const name =
      value(/full name|contact name|your name/i) ||
      names
        .slice(0, 2)
        .map((el) => el.value.trim())
        .filter(Boolean)
        .join(" ");
    if (name.length < 2 || name.length > 150)
      throw new ApiError(400, "SIGNUP_NAME_REQUIRED");
    if (password.length < 12 || password.length > 128)
      throw new ApiError(400, "SIGNUP_PASSWORD_LENGTH");
    await post("/auth/sign-up/email", {
      name,
      email,
      password,
      callbackURL: window.location.origin + "/" + c.portal + "/login",
    });
    notice(
      c.root,
      "Account created. Follow the verification link in your email before signing in.",
    );
    return;
  }
  if (c.route.startsWith("verify")) {
    await post("/auth/send-verification-email", {
      email: email || fields[0]?.value,
      callbackURL: window.location.origin + "/" + c.portal + "/login",
    });
    notice(
      c.root,
      "If eligible, a verification link has been prepared for this email address.",
    );
    return;
  }
  if (c.route === "two-factor") {
    const field = fields[0];
    if (!field) return;
    if (c.me?.mfaEnrollmentRequired && !field.dataset.enrolled) {
      const result = await post<{ totpURI: string; backupCodes: string[] }>(
        "/auth/two-factor/enable",
        { password: field.value },
      );
      field.dataset.enrolled = "true";
      delete field.dataset.backup;
      field.type = "text";
      field.value = "";
      field.inputMode = "numeric";
      field.placeholder = "Authenticator code";
      field.autocomplete = "one-time-code";
      field.setAttribute("aria-label", "Authenticator code");
      const label = field.closest("label");
      if (label) setLabel(label, "6-digit code from your authenticator app");
      const p = document.createElement("p");
      p.className =
        "font-admin-mono text-admin-body-sm break-all whitespace-pre-wrap";
      p.dataset.apiFactor = "true";
      p.textContent =
        "Authenticator setup key: " +
        new URL(result.totpURI).searchParams.get("secret") +
        "\nAdd this key to Google Authenticator or Microsoft Authenticator as a time-based account named Somali DPMS. Enter the changing six-digit code from that app below, not this setup key. If you restart setup, replace the old app entry with this new key.\nSave these recovery codes securely for future sign-ins:\n" +
        result.backupCodes.join("\n");
      form.prepend(p);
      const submit = form.querySelector('button[type="submit"]');
      if (submit) submit.textContent = "Verify & Open Admin Dashboard";
      return;
    }
    const code = field.value.replace(/\s/g, "");
    const backup = !!field.dataset.backup && !c.me?.mfaEnrollmentRequired;
    if (!backup && !/^\d{6}$/.test(code))
      throw new ApiError(400, "ENTER_SIX_DIGIT_AUTHENTICATOR_CODE");
    await post(
      backup
        ? "/auth/two-factor/verify-backup-code"
        : "/auth/two-factor/verify-totp",
      { code, trustDevice: false },
    );
    rootClear(c);
    await refreshSession();
    sessionChanged();
    c.go("/admin/dashboard");
  }
}
function rootClear(c: Context) {
  c.root.querySelector("[data-api-factor]")?.remove();
}
export async function authClick(c: Context, target: HTMLElement) {
  const label = words(target);
  if (
    /sign out|log out|logout/i.test(label) ||
    target.getAttribute("aria-label") === "Sign Out"
  ) {
    await signOut();
    c.go("/" + c.portal + "/login");
    return true;
  }
  if (c.route === "two-factor" && /alternative|recovery|backup/i.test(label)) {
    if (c.me?.mfaEnrollmentRequired) {
      notice(
        c.root,
        "Finish setup with the six-digit code from your authenticator app. Recovery codes are for future sign-ins after setup is verified.",
      );
      return true;
    }
    const field = c.root.querySelector<HTMLInputElement>("main form input");
    if (field) {
      field.dataset.backup = field.dataset.backup ? "" : "true";
      field.setAttribute(
        "aria-label",
        field.dataset.backup ? "Recovery code" : "Authenticator code",
      );
      field.value = "";
      field.inputMode = field.dataset.backup ? "text" : "numeric";
    }
    return true;
  }
  if (c.route === "two-factor" && /resend/i.test(label)) {
    notice(
      c.root,
      "Authenticator codes are generated in your authenticator app. Use a recovery code if needed.",
    );
    return true;
  }
  return false;
}
