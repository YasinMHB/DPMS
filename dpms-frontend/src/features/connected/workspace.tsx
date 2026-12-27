"use client";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { useSession } from "@/services/api/session";
import { demoEnabled } from "@/lib/portal-mode";
import { connect } from "./runtime";
import { notice } from "./dom";
import { bindDialogFocus } from "./focus";
import type { Context, DialogSpec } from "./types";
import type { Portal, Values, Me } from "@/services/api/types";
export function OriginalWorkspace({
  portal,
  screen,
  children,
}: {
  portal: Portal | null;
  screen?: string;
  children: ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <Connection portal={portal} screen={screen}>
        {children}
      </Connection>
    </Suspense>
  );
}
function Connection({
  portal,
  screen,
  children,
}: {
  portal: Portal | null;
  screen?: string;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null),
    router = useRouter(),
    path = usePathname(),
    search = useSearchParams(),
    session = useSession(),
    [dialog, setDialog] = useState<DialogSpec | null>(null),
    [generation, setGeneration] = useState(0);
  const route = portal
    ? path.replace(new RegExp("^/" + portal + "/?"), "") || "login"
    : path.replace(/^\//, "") || "home";
  const publicPage =
    !portal ||
    /^(login|register|verify(?:-account)?|two-factor|recovery)$/.test(route) ||
    (portal === "citizens" &&
      /^(organizations|privacy-policies|help|support)(\/|$)/.test(route));
  const query = search.toString();
  const identity = JSON.stringify(session.me);
  const me = useMemo(() => JSON.parse(identity) as Me | null, [identity]);
  useEffect(() => {
    if (!root.current || demoEnabled()) return;
    root.current.style.visibility = "hidden";
    if (
      session.status === "loading" &&
      (portal !== null || route === "contact")
    )
      return;
    if (!publicPage && !me) {
      router.replace("/" + portal + "/login");
      return;
    }
    if (
      !publicPage &&
      portal === "admin" &&
      me?.roles.every((r) => r === "Citizen")
    ) {
      router.replace("/citizens/login");
      return;
    }
    if (
      !publicPage &&
      me &&
      (me.mfaEnrollmentRequired || me.mfaChallengeRequired)
    ) {
      router.replace("/admin/two-factor");
      return;
    }
    const context: Context = {
      root: root.current,
      portal,
      route,
      screen,
      query: new URLSearchParams(query),
      me: me,
      organization: null,
      permissions: me?.permissions ?? [],
      record: null,
      rows: [],
      documents: [],
      selectedDocs: [],
      page: Number(new URLSearchParams(query).get("page") ?? 1),
      cancelled: false,
      formFields: [],
      dialog: setDialog,
      reload: async () => {
        setGeneration((v) => v + 1);
      },
      go: (destination, extra = {}) => {
        const url = new URL(
          destination.startsWith("/")
            ? destination
            : "/" + portal + "/" + destination,
          window.location.origin,
        );
        for (const key of ["organization", "id"]) {
          const v = context.query.get(key);
          if (
            v &&
            !url.searchParams.has(key) &&
            (key === "organization" || sameRecordRoute(path, url.pathname))
          )
            url.searchParams.set(key, v);
        }
        for (const [k, v] of Object.entries(extra)) url.searchParams.set(k, v);
        router.push(url.pathname + url.search);
      },
    };
    let dispose: (() => void) | undefined;
    void connect(context)
      .then((cleanup) => {
        if (context.cancelled) {
          cleanup();
          return;
        }
        dispose = cleanup;
        context.root.style.visibility = "visible";
      })
      .catch((error) => {
        if (context.cancelled) return;
        notice(context.root, error, true);
        context.root.style.visibility = "visible";
      });
    return () => {
      context.cancelled = true;
      dispose?.();
    };
  }, [
    path,
    portal,
    route,
    screen,
    query,
    publicPage,
    me,
    session.status,
    router,
    generation,
  ]);
  return (
    <div
      ref={root}
      style={{
        display: "contents",
        visibility: "hidden",
      }}
      data-original-api={portal ?? "introduction"}
    >
      {children}
      {dialog && (
        <OriginalActionDialog
          key={dialog.title}
          portal={portal}
          spec={dialog}
          close={() => setDialog((old) => (old === dialog ? null : old))}
        />
      )}
    </div>
  );
}
function OriginalActionDialog({
  portal,
  spec,
  close,
}: {
  portal: Portal | null;
  spec: DialogSpec;
  close: () => void;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const dialogRoot = useRef<HTMLElement>(null);
  const latest = useRef({ busy, close });
  useEffect(() => {
    latest.current = { busy, close };
  }, [busy, close]);
  useEffect(() => {
    const element = dialogRoot.current;
    if (!element) return;
    return bindDialogFocus(element, () => {
      if (!latest.current.busy) latest.current.close();
    });
  }, []);
  const org = portal === "organizations",
    citizen = portal === "citizens";
  const input = org
    ? "rounded border border-light-outline-variant bg-light-surface-card px-3 py-2 font-body text-body-md"
    : citizen
      ? "rounded border border-outline-strong bg-surface px-3 py-2 font-body text-body-md"
      : "rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-lowest px-3 py-2 font-admin-body text-admin-body-sm";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <section
        ref={dialogRoot}
        role="dialog"
        aria-modal="true"
        aria-labelledby="original-action-title"
        className={
          org
            ? "w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface-card p-6"
            : citizen
              ? "w-full max-w-md rounded-md border border-outline bg-surface p-6"
              : "w-full max-w-md rounded-admin-md border border-admin-light-outline-variant bg-admin-light-surface-container-lowest p-6"
        }
      >
        <h2 id="original-action-title" className="font-title text-title-lg">
          {spec.title}
        </h2>
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            setBusy(true);
            setError("");
            try {
              const data = new FormData(form),
                v: Values = {};
              spec.fields.forEach((f) => {
                const str = String(data.get(f.name) ?? "");
                if (f.type === "checkbox") v[f.name] = data.has(f.name);
                else if (str)
                  v[f.name] =
                    f.type === "datetime-local"
                      ? new Date(str).toISOString()
                      : str;
              });
              await spec.action(v);
              close();
            } catch (err) {
              setError(
                err instanceof Error
                  ? err.message
                  : "The action could not be completed.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          {spec.fields.map((f) => (
            <label key={f.name} className="flex flex-col gap-1">
              {f.label}
              {f.type === "select" ? (
                <select
                  name={f.name}
                  required={f.required}
                  defaultValue={String(f.value ?? "")}
                  className={input}
                >
                  <option value="">Select…</option>
                  {f.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : f.type === "textarea" ? (
                <textarea
                  name={f.name}
                  required={f.required}
                  defaultValue={String(f.value ?? "")}
                  rows={4}
                  className={input}
                />
              ) : (
                <input
                  name={f.name}
                  type={f.type ?? "text"}
                  required={f.required}
                  defaultValue={
                    f.type === "checkbox" ? undefined : String(f.value ?? "")
                  }
                  defaultChecked={
                    f.type === "checkbox" ? f.value === true : undefined
                  }
                  className={f.type === "checkbox" ? "rounded" : input}
                />
              )}
            </label>
          ))}
          {error && <p role="alert">{error}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={close}
              className={input}
            >
              Close
            </button>
            <button
              type="submit"
              disabled={busy}
              className={
                org
                  ? "rounded bg-light-primary text-white px-4 py-2 font-label"
                  : citizen
                    ? "rounded bg-primary text-on-primary px-4 py-2 font-label"
                    : "rounded-admin bg-admin-light-secondary text-admin-light-on-secondary px-4 py-2 font-admin-label"
              }
            >
              {busy ? "Working…" : spec.submit}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function sameRecordRoute(from: string, to: string) {
  const part = (s: string) =>
    s.split("/")[2]?.replace(/^applications$/, "registration");
  return part(from) === part(to) && to.split("/").length > 3;
}
