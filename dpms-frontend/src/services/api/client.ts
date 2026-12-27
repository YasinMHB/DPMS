export type ErrorBody = {
  error?: string;
  message?: string;
  code?: string;
  fields?: string[];
};
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    public fields: string[] = [],
    public retryAfter?: number,
  ) {
    super(code);
  }
}
export const API_BASE = "/api";
export function apiPath(path: string) {
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("://"))
    throw new Error("Invalid API path");
  return API_BASE + path;
}
export function errorMessage(error: unknown) {
  if (!(error instanceof ApiError))
    return "Something went wrong. Please retry.";
  const messages: Record<string, string> = {
    ORGANIZATION_REGISTRATION_MISMATCH:
      "Your application registration number differs from the organization setup number. Correct the draft number or request correction of the organization record before submitting.",
    INVALID_SIGNUP:
      "Enter your full name, a valid email address and a password of 12–128 characters.",
    SIGNUP_NAME_REQUIRED: "Enter your full name (2–150 characters).",
    SIGNUP_PASSWORD_LENGTH:
      "Your password must contain 12–128 characters. Enter the same password in both fields.",
    UNAUTHENTICATED: "Your session has ended. Please sign in again.",
    EMAIL_NOT_VERIFIED: "Verify your email before signing in.",
    EMAIL_VERIFICATION_REQUIRED: "Verify your email before continuing.",
    INVALID_EMAIL_OR_PASSWORD: "The email or password is incorrect.",
    FORBIDDEN: "You do not have permission to perform this action.",
    NOT_FOUND: "This record is unavailable or you do not have access.",
    REVISION_CONFLICT: "This record changed. Reload it before saving again.",
    STALE_REVISION: "This record changed. Reload it before saving again.",
    CONFLICT_RETRY: "Another update was made. Reload the record and try again.",
    PAYMENTS_NOT_CONFIGURED: "Payments are not available yet.",
    SMS_NOT_CONFIGURED: "SMS notifications are not available yet.",
    NETWORK_ERROR:
      "The service could not be reached. Check your connection and retry.",
    REQUEST_TIMEOUT:
      "The request took too long. Reload before retrying an update.",
    VALIDATION_ERROR: "Please check the highlighted fields.",
    MFA_ENROLLMENT_REQUIRED: "Set up an authenticator to continue.",
    MFA_CHALLENGE_REQUIRED: "Complete two-factor verification to continue.",
    MFA_REQUIRED: "Complete two-factor verification to continue.",
    INVALID_CODE:
      "The code was not accepted. Use the current six-digit code from the authenticator entry matching the latest setup key. Set your phone time automatically and try a fresh code.",
    ENTER_SIX_DIGIT_AUTHENTICATOR_CODE:
      "Enter the changing six-digit code from your authenticator app, not the setup key or a recovery code.",
    REVIEWER_CONFLICT_OF_INTEREST:
      "A reviewer must be independent of this organization.",
    ASSIGNED_REVIEWER_REQUIRED:
      "This action is available to the assigned reviewer.",
    ASSIGNED_OFFICER_REQUIRED:
      "This action is available to the assigned officer.",
    DOCUMENT_SCAN_REQUIRED:
      "The documents need an eligible scan before continuing.",
    UNSCANNED_ACKNOWLEDGEMENT_REQUIRED:
      "Acknowledge the local unscanned evidence before deciding.",
    REQUIRED_INVOICE_MISSING:
      "An approved invoice is required before issuance.",
    INVOICE_NOT_SETTLED: "The required fee has not been settled.",
    PAYMENT_PROVIDER_CONFIGURATION_REQUIRED:
      "Payment settlement is not available yet.",
  };
  if (error.status === 429)
    return error.retryAfter
      ? `Too many requests. Try again in ${error.retryAfter} seconds.`
      : "Too many requests. Please try again later.";
  return (
    messages[error.code] ??
    (error.status >= 500
      ? "The service is temporarily unavailable. Please retry."
      : error.code
          .replaceAll("_", " ")
          .toLowerCase()
          .replace(/^./, (c) => c.toUpperCase()) + ".")
  );
}
export type ApiOptions = {
  method?: string;
  body?: unknown;
  signal?: AbortSignal;
  headers?: Record<string, string>;
  timeout?: number;
  blob?: boolean;
};
export async function request<T>(
  path: string,
  options: ApiOptions = {},
): Promise<T> {
  const controller = new AbortController(),
    timeout = setTimeout(
      () => controller.abort("timeout"),
      options.timeout ?? 30000,
    );
  const abort = () => controller.abort(options.signal?.reason);
  options.signal?.addEventListener("abort", abort, { once: true });
  if (options.signal?.aborted) abort();
  try {
    const binary =
      options.body instanceof Blob || options.body instanceof ArrayBuffer;
    const response = await fetch(apiPath(path), {
      method: options.method ?? (options.body === undefined ? "GET" : "POST"),
      credentials: "include",
      cache: "no-store",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        ...(options.body === undefined
          ? {}
          : {
              "Content-Type": binary
                ? "application/octet-stream"
                : "application/json",
            }),
        ...options.headers,
      },
      body:
        options.body === undefined
          ? undefined
          : binary
            ? (options.body as Blob | ArrayBuffer)
            : JSON.stringify(options.body),
    });
    if (!response.ok) {
      let data: ErrorBody = {};
      try {
        data = (await response.json()) as ErrorBody;
      } catch {}
      const retry = Number(
        response.headers.get("Retry-After") ??
          response.headers.get("X-Retry-After"),
      );
      throw new ApiError(
        response.status,
        typeof data?.error === "string"
          ? data.error
          : typeof data?.code === "string"
            ? data.code
            : "REQUEST_FAILED",
        Array.isArray(data?.fields)
          ? data.fields.filter((x): x is string => typeof x === "string")
          : [],
        Number.isFinite(retry) && retry > 0 ? retry : undefined,
      );
    }
    if (response.status === 204) return undefined as T;
    return options.blob
      ? ((await response.blob()) as T)
      : ((await response.json()) as T);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (options.signal?.aborted)
      throw new DOMException("Request cancelled", "AbortError");
    throw new ApiError(
      0,
      controller.signal.aborted ? "REQUEST_TIMEOUT" : "NETWORK_ERROR",
    );
  } finally {
    clearTimeout(timeout);
    options.signal?.removeEventListener("abort", abort);
  }
}
export const get = <T>(path: string, signal?: AbortSignal) =>
  request<T>(path, { signal });
export const post = <T>(path: string, body: unknown = {}) =>
  request<T>(path, { body });
export const patch = <T>(path: string, body: unknown) =>
  request<T>(path, { method: "PATCH", body });
export const put = <T>(path: string, body: unknown) =>
  request<T>(path, { method: "PUT", body });
export const remove = (path: string) =>
  request<void>(path, { method: "DELETE" });
export const segment = (value: string) => encodeURIComponent(value);
export function query(
  path: string,
  values: Record<string, string | number | undefined>,
) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(values))
    if (v !== undefined && v !== "") p.set(k, String(v));
  return path + (p.size ? "?" + p : "");
}
export async function upload(path: string, file: File, purpose: string) {
  if (!file.size || file.size > 5 * 1024 * 1024)
    throw new ApiError(413, "INVALID_FILE_SIZE");
  const mime =
    file.type ||
    (/\.pdf$/i.test(file.name)
      ? "application/pdf"
      : /\.png$/i.test(file.name)
        ? "image/png"
        : /\.jpe?g$/i.test(file.name)
          ? "image/jpeg"
          : "application/octet-stream");
  return request<import("./types").DocumentDto>(path, {
    body: file,
    headers: {
      "X-File-Name": encodeURIComponent(file.name),
      "X-File-Type": mime,
      "X-Document-Purpose": purpose,
    },
    timeout: 60000,
  });
}
export async function download(path: string, fileName: string, body?: unknown) {
  const blob = await request<Blob>(path, { blob: true, body });
  const url = URL.createObjectURL(blob),
    link = document.createElement("a");
  link.href = url;
  link.download = fileName.replace(/[\\/\r\n]/g, "_");
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
