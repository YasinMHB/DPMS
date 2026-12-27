"use client";
import { useState } from "react";
import { useResource } from "@/services/api/resource";
import { upload, download, post, segment } from "@/services/api/client";
import type { DocumentDto } from "@/services/api/types";
import {
  Panel,
  ErrorPanel,
  Loading,
  Empty,
  Badge,
  ActionButton,
  s,
  label,
} from "./ui";
export function Files({
  path,
  purposes,
  editable = false,
  selected,
  onSelect,
  registration = false,
  staff = false,
}: {
  path: string;
  purposes: string[];
  editable?: boolean;
  selected?: string[];
  onSelect?: (ids: string[]) => void;
  registration?: boolean;
  staff?: boolean;
}) {
  const r = useResource<{ documents: DocumentDto[] }>(path),
    [file, setFile] = useState<File | null>(null),
    [purpose, setPurpose] = useState(purposes[0]),
    [error, setError] = useState<unknown>(null),
    [busy, setBusy] = useState(false);
  return (
    <Panel title="Supporting documents">
      <p className={s.muted}>
        PDF, PNG or JPEG, up to 5 MiB per file. Check the scan status before
        using evidence.
      </p>
      {r.status === "loading" ? (
        <Loading />
      ) : r.error ? (
        <ErrorPanel error={r.error} onRetry={r.reload} />
      ) : (
        <>
          {!r.data?.documents.length && <Empty>No documents uploaded.</Empty>}
          {r.data?.documents.map((d) => (
            <article className={s.toolbar} key={d.id}>
              <label className={s.checkbox}>
                {onSelect && (
                  <input
                    type="checkbox"
                    checked={selected?.includes(d.id) ?? false}
                    onChange={(e) =>
                      onSelect(
                        e.target.checked
                          ? [...(selected ?? []), d.id]
                          : (selected ?? []).filter((id) => id !== d.id),
                      )
                    }
                  />
                )}
                <span>
                  {d.fileName} · {label(d.purpose ?? "")}{" "}
                  <Badge value={d.scanStatus} />
                </span>
              </label>
              <ActionButton
                action={() =>
                  download(
                    registration
                      ? "/documents/" + segment(d.id) + "/content"
                      : path + "/" + segment(d.id) + "/content",
                    d.fileName,
                  )
                }
              >
                Download
              </ActionButton>
              {staff && (
                <ActionButton
                  action={async () => {
                    await post(
                      registration
                        ? "/documents/" + segment(d.id) + "/rescan"
                        : "/staff" + path + "/" + segment(d.id) + "/rescan",
                    );
                    await r.reload();
                  }}
                >
                  Rescan
                </ActionButton>
              )}
            </article>
          ))}
        </>
      )}
      {editable && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            if (!file || busy) return;
            setBusy(true);
            setError(null);
            try {
              const d = await upload(path, file, purpose);
              if (onSelect) onSelect([...(selected ?? []), d.id]);
              setFile(null);
              form.reset();
              await r.reload();
            } catch (err) {
              setError(err);
            } finally {
              setBusy(false);
            }
          }}
        >
          <div className={s.grid}>
            <label className={s.field}>
              Document purpose
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
              >
                {purposes.map((p) => (
                  <option key={p} value={p}>
                    {label(p)}
                  </option>
                ))}
              </select>
            </label>
            <label className={s.field}>
              File
              <input
                type="file"
                accept="application/pdf,image/png,image/jpeg"
                required
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>
          {error !== null && <ErrorPanel error={error} />}
          <button className={s.button} disabled={busy || !file}>
            {busy ? "Uploading…" : "Upload document"}
          </button>
        </form>
      )}
    </Panel>
  );
}
