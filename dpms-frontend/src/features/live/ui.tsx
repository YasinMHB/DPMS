"use client";
import { useState, useId, type ReactNode, type FormEvent } from "react";
import Link from "next/link";
import { ApiError, errorMessage } from "@/services/api/client";
import {
  object,
  text,
  type Entity,
  type Json,
  type Values,
} from "@/services/api/types";
import s from "./live.module.css";
export { s };
export function Panel({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <section className={s.panel}>
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}
export function Notice({ children }: { children: ReactNode }) {
  return (
    <div className={s.notice} role="status">
      {children}
    </div>
  );
}
export function Empty({
  children = "No records to show.",
}: {
  children?: ReactNode;
}) {
  return <p className={s.empty}>{children}</p>;
}
export function Loading() {
  return (
    <div className={s.loading} role="status" aria-live="polite">
      Loading records…
    </div>
  );
}
export function ErrorPanel({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry?: () => void;
}) {
  return (
    <div role="alert" className={s.alert}>
      <p>{errorMessage(error)}</p>
      {error instanceof ApiError && error.fields.length > 0 && (
        <p>
          Please review:{" "}
          {error.fields
            .map((x) =>
              x
                .split(".")
                .at(-1)
                ?.replace(/([A-Z])/g, " $1"),
            )
            .join(", ")}
          .
        </p>
      )}
      {onRetry && (
        <button
          type="button"
          className={s.button + " " + s.secondary}
          onClick={onRetry}
        >
          Retry
        </button>
      )}
      {error instanceof ApiError && error.status === 401 && (
        <Link className={s.link} href="/login">
          Sign in
        </Link>
      )}
    </div>
  );
}
export function Badge({ value }: { value: unknown }) {
  return <span className={s.badge}>{label(text(value))}</span>;
}
export function label(value: string) {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
export function display(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value))
    return value.map(text).filter(Boolean).join(", ") || "—";
  return text(value) || "—";
}
export function date(value: unknown) {
  const str = text(value);
  if (!str) return "—";
  const d = new Date(str);
  return Number.isNaN(d.getTime()) ? str : d.toLocaleString();
}
export function Details({
  data,
  fields,
}: {
  data: Record<string, unknown>;
  fields: Array<[string, string]>;
}) {
  return (
    <dl className={s.detail}>
      {fields.map(([key, name]) => (
        <div key={key}>
          <dt>{name}</dt>
          <dd>{display(data[key])}</dd>
        </div>
      ))}
    </dl>
  );
}
export function History({ rows }: { rows?: Entity[] }) {
  if (!rows?.length) return null;
  return (
    <Panel title="History">
      <div className={s.statusList}>
        {rows.map((row, i) => (
          <article key={row.id ?? i}>
            <Badge
              value={row.toStatus ?? row.status ?? row.decision ?? row.outcome}
            />
            <span className={s.muted}>
              {" "}
              · {date(row.createdAt ?? row.decidedAt ?? row.reviewedAt)}
            </span>
            {text(row.reason ?? row.findings ?? row.body) && (
              <p>{text(row.reason ?? row.findings ?? row.body)}</p>
            )}
          </article>
        ))}
      </div>
    </Panel>
  );
}
export type Field = {
  name: string;
  label: string;
  type?:
    | "text"
    | "email"
    | "url"
    | "tel"
    | "password"
    | "date"
    | "datetime-local"
    | "number"
    | "textarea"
    | "checkbox"
    | "select"
    | "list";
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
  help?: string;
  wide?: boolean;
  min?: number;
  max?: number;
  step?: string;
  minLength?: number;
  maxLength?: number;
  nullable?: boolean;
  decimal?: boolean;
  defaultValue?: Json;
};
export function cleanValues(values: Values, fields: Field[]) {
  const out: Values = {};
  for (const f of fields) {
    let v = values[f.name];
    if (v === undefined) v = f.defaultValue;
    if (f.type === "checkbox") {
      out[f.name] = v === true;
      continue;
    }
    if (f.type === "list") {
      out[f.name] =
        typeof v === "string"
          ? [
              ...new Set(
                v
                  .split(",")
                  .map((x) => x.trim())
                  .filter(Boolean),
              ),
            ]
          : (v ?? []);
      continue;
    }
    if (v === "" || v === undefined) {
      if (f.nullable) out[f.name] = null;
      continue;
    }
    if (f.type === "number" && !f.decimal) {
      out[f.name] = v === null ? null : Number(v);
      continue;
    }
    if (f.type === "datetime-local") {
      out[f.name] = v === null ? null : new Date(String(v)).toISOString();
      continue;
    }
    out[f.name] = v;
  }
  return out;
}
export function mergeDraft(previous: Values, changes: Values, fields: Field[]) {
  const out = { ...previous };
  for (const f of fields) {
    delete out[f.name];
    if (changes[f.name] !== undefined) out[f.name] = changes[f.name];
  }
  return out;
}
export function DataForm({
  fields,
  initial = {},
  onSubmit,
  submitLabel = "Save",
  draftLabel,
  children,
  disabled = false,
}: {
  fields: Field[];
  initial?: Values;
  onSubmit: (values: Values, intent: "save" | "draft") => Promise<void>;
  submitLabel?: string;
  draftLabel?: string;
  children?: ReactNode;
  disabled?: boolean;
}) {
  const formId = useId();
  const [values, setValues] = useState<Values>(() => ({
    ...Object.fromEntries(
      fields
        .filter((f) => f.defaultValue !== undefined)
        .map((f) => [f.name, f.defaultValue]),
    ),
    ...initial,
  }));
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>(null),
    [success, setSuccess] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const intent =
      (event.nativeEvent as SubmitEvent).submitter?.getAttribute(
        "data-intent",
      ) === "draft"
        ? "draft"
        : "save";
    setBusy(true);
    setError(null);
    setSuccess(false);
    try {
      await onSubmit(cleanValues(values, fields), intent);
      setSuccess(true);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <fieldset disabled={busy || disabled}>
        <div className={s.grid}>
          {fields.map((f) => {
            const invalid =
              error instanceof ApiError &&
              error.fields.some(
                (x) => x === f.name || x.endsWith("." + f.name),
              );
            const id = formId + "-field-" + f.name,
              value = values[f.name] ?? "",
              change = (v: Json) => {
                setValues((old) => ({ ...old, [f.name]: v }));
                setSuccess(false);
              };
            if (f.type === "checkbox")
              return (
                <div className={s.wide} key={f.name}>
                  <label className={s.checkbox} htmlFor={id}>
                    <input
                      id={id}
                      name={f.name}
                      type="checkbox"
                      checked={value === true}
                      required={f.required}
                      onChange={(e) => change(e.target.checked)}
                    />
                    <span>
                      {f.label}
                      {f.help && <small className={s.muted}> · {f.help}</small>}
                    </span>
                  </label>
                </div>
              );
            const string = Array.isArray(value)
              ? value.join(", ")
              : typeof value === "object"
                ? ""
                : String(value ?? "");
            const shared = {
              id,
              name: f.name,
              required: f.required,
              "aria-invalid": invalid || undefined,
              "aria-describedby": f.help ? id + "-help" : undefined,
              maxLength: f.maxLength,
              minLength: f.minLength,
            };
            return (
              <label
                className={
                  s.field +
                  (f.wide || f.type === "textarea" ? " " + s.wide : "")
                }
                key={f.name}
                htmlFor={id}
              >
                <span>
                  {f.label}
                  {f.required ? " *" : ""}
                </span>
                {f.type === "textarea" || f.type === "list" ? (
                  <textarea
                    {...shared}
                    rows={f.type === "list" ? 2 : 4}
                    value={string}
                    onChange={(e) => change(e.target.value)}
                  />
                ) : f.type === "select" ? (
                  <select
                    {...shared}
                    value={string}
                    onChange={(e) => change(e.target.value)}
                  >
                    <option value="">Select…</option>
                    {f.options?.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    {...shared}
                    type={f.type ?? "text"}
                    value={
                      f.type === "date"
                        ? string.slice(0, 10)
                        : f.type === "datetime-local" && string.endsWith("Z")
                          ? localDateTime(string)
                          : string
                    }
                    onChange={(e) => change(e.target.value)}
                    min={f.min}
                    max={f.max}
                    step={f.step}
                    autoComplete={f.type === "password" ? "off" : undefined}
                  />
                )}{" "}
                {f.help && <small id={id + "-help"}>{f.help}</small>}
              </label>
            );
          })}
        </div>
        {children}
        {error !== null && <ErrorPanel error={error} />}{" "}
        {success && (
          <p role="status" className={s.toast}>
            Saved successfully.
          </p>
        )}
        <div className={s.actions}>
          {draftLabel && (
            <button
              type="submit"
              data-intent="draft"
              formNoValidate
              className={s.button + " " + s.secondary}
            >
              {busy ? "Saving…" : draftLabel}
            </button>
          )}
          <button type="submit" className={s.button}>
            {busy ? "Working…" : submitLabel}
          </button>
        </div>
      </fieldset>
    </form>
  );
}
export function ActionButton({
  children,
  action,
  danger = false,
  disabled = false,
}: {
  children: ReactNode;
  action: () => Promise<void>;
  danger?: boolean;
  disabled?: boolean;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<unknown>(null);
  return (
    <>
      <button
        type="button"
        className={s.button + (danger ? " " + s.danger : "")}
        disabled={busy || disabled}
        onClick={async () => {
          if (busy) return;
          setBusy(true);
          setError(null);
          try {
            await action();
          } catch (e) {
            setError(e);
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Working…" : children}
      </button>
      {error !== null && <ErrorPanel error={error} />}
    </>
  );
}
export function RecordTable({
  rows,
  columns,
  href,
}: {
  rows: Entity[];
  columns: Array<[string, string]>;
  href?: (r: Entity) => string;
}) {
  if (!rows.length) return <Empty />;
  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        <thead>
          <tr>
            {columns.map(([key, name]) => (
              <th scope="col" key={key}>
                {name}
              </th>
            ))}
            {href && <th scope="col">Action</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id ?? i}>
              {columns.map(([key]) => (
                <td key={key}>
                  {key === "status" ? (
                    <Badge value={row[key]} />
                  ) : (
                    display(row[key])
                  )}
                </td>
              ))}
              {href && (
                <td>
                  <Link href={href(row)}>View details</Link>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Pagination({
  page,
  count,
  onPage,
}: {
  page: number;
  count: number;
  onPage: (n: number) => void;
}) {
  return (
    <div className={s.toolbar}>
      <button
        className={s.button + " " + s.secondary}
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        Previous
      </button>
      <span>Page {page}</span>
      <button
        className={s.button + " " + s.secondary}
        disabled={count < 20}
        onClick={() => onPage(page + 1)}
      >
        Next
      </button>
    </div>
  );
}
export function asValues(value: unknown): Values {
  return object(value) as Values;
}
export function localDateTime(value: string) {
  const d = new Date(value);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
