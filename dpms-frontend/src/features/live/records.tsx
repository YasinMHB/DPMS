"use client";
import { useState } from "react";
import { useResource } from "@/services/api/resource";
import { query } from "@/services/api/client";
import { list, type Entity } from "@/services/api/types";
import {
  Panel,
  Loading,
  ErrorPanel,
  RecordTable,
  Pagination,
  DataForm,
} from "./ui";
export function Collection({
  path,
  property,
  title,
  columns,
  href,
  search = false,
  children,
}: {
  path: string;
  property: string;
  title: string;
  columns?: Array<[string, string]>;
  href?: (row: Entity) => string;
  search?: boolean;
  children?: React.ReactNode;
}) {
  const [page, setPage] = useState(1),
    [term, setTerm] = useState("");
  const r = useResource<Record<string, unknown>>(
    query(path, {
      page,
      limit: 20,
      ...(search && term ? { search: term } : {}),
    }),
  );
  const rows = list(r.data?.[property]);
  return (
    <>
      <h1>{title}</h1>
      {children}
      {search && (
        <Panel>
          <DataForm
            fields={[{ name: "search", label: "Search", maxLength: 200 }]}
            submitLabel="Search"
            onSubmit={async (v) => {
              setTerm(String(v.search ?? ""));
              setPage(1);
            }}
          />
        </Panel>
      )}
      {r.status === "loading" ? (
        <Loading />
      ) : r.error ? (
        <ErrorPanel error={r.error} onRetry={r.reload} />
      ) : (
        <Panel>
          <RecordTable
            rows={rows}
            columns={
              columns ?? [
                ["reference", "Reference"],
                ["status", "Status"],
                ["createdAt", "Created"],
              ]
            }
            href={href}
          />
          <Pagination page={page} count={rows.length} onPage={setPage} />
        </Panel>
      )}
    </>
  );
}
