"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useResource } from "@/services/api/resource";
import { post, download, segment, query } from "@/services/api/client";
import {
  list,
  object,
  text,
  type Entity,
  type Portal,
  type Invoice,
  type Capabilities,
  type Inbox,
  type Preferences,
} from "@/services/api/types";
import {
  Panel,
  DataForm,
  ActionButton,
  Loading,
  ErrorPanel,
  Details,
  History,
  Badge,
  Notice,
  Empty,
  RecordTable,
  s,
  label,
} from "./ui";
import { field, choose, reason } from "./forms";
export function Dashboard({
  portal,
  organizationId,
}: {
  portal: Portal;
  organizationId?: string;
}) {
  const path =
      portal === "admin"
        ? "/staff/dashboard"
        : portal === "citizens"
          ? "/citizen/dashboard"
          : "/organizations/" + organizationId + "/dashboard",
    r = useResource<Record<string, unknown>>(path);
  return (
    <>
      <h1>Dashboard</h1>
      <p className={s.lead}>Your current records and workflow status.</p>
      {r.status === "loading" ? (
        <Loading />
      ) : r.error ? (
        <ErrorPanel error={r.error} onRetry={r.reload} />
      ) : (
        <div className={s.cards}>
          {Object.entries(r.data ?? {}).map(([key, value]) => (
            <Panel key={key} title={label(key.replace(/([A-Z])/g, " $1"))}>
              {typeof value === "number" ? (
                <strong>{value}</strong>
              ) : Array.isArray(value) ? (
                value.length ? (
                  value.map((item, i) => (
                    <p key={i}>
                      <Badge value={item.status} />
                      <strong>
                        {" "}
                        {text(
                          object(item._count)._all ?? item._count ?? item.count,
                        )}
                      </strong>
                    </p>
                  ))
                ) : (
                  <Empty>No records yet.</Empty>
                )
              ) : (
                <Details
                  data={object(value)}
                  fields={Object.keys(object(value))
                    .filter((k) => typeof object(value)[k] !== "object")
                    .map((k) => [k, label(k)])}
                />
              )}
            </Panel>
          ))}
        </div>
      )}
    </>
  );
}
export function Notifications({
  portal,
  preferences = false,
}: {
  portal: Portal;
  preferences?: boolean;
}) {
  return preferences ? <PreferenceForm /> : <InboxView portal={portal} />;
}
function PreferenceForm() {
  const r = useResource<Preferences>("/notification-preferences");
  if (r.status === "loading") return <Loading />;
  if (r.error) return <ErrorPanel error={r.error} onRetry={r.reload} />;
  if (!r.data) return null;
  return (
    <Panel title="Communication preferences">
      <Notice>
        In-app notifications stay enabled. SMS is{" "}
        {r.data.smsConfigured ? "available" : "disabled until configured"}.
      </Notice>
      <DataForm
        key={JSON.stringify(r.data.preferences)}
        fields={r.data.preferences
          .filter((p) => p.channel === "EMAIL")
          .map((p) => ({
            name: p.type,
            label: label(p.type) + " email updates",
            type: "checkbox",
          }))}
        initial={Object.fromEntries(
          r.data.preferences
            .filter((p) => p.channel === "EMAIL")
            .map((p) => [p.type, p.enabled]),
        )}
        onSubmit={async (v) => {
          await import("@/services/api/backend").then(({ backend }) =>
            backend.savePreferences(
              r
                .data!.preferences.filter((p) => p.channel === "EMAIL")
                .map((p) => ({ ...p, enabled: v[p.type] === true })),
            ),
          );
          await r.reload();
        }}
      />
    </Panel>
  );
}
function InboxView({ portal }: { portal: Portal }) {
  const [cursor, setCursor] = useState<{
      before: string;
      beforeId: string;
    } | null>(null),
    r = useResource<Inbox>(
      query("/notifications", { limit: 20, ...(cursor ?? {}) }),
    );
  const links: Record<string, string> = {
    RegistrationApplication: "applications",
    Certificate: "certificates",
    Complaint: "complaints",
    ComplianceSubmission: "compliance",
    DataBreachReport: "breaches",
    CorrectiveAction: "corrective-actions",
    Invoice: "invoices",
    ContactEnquiry: "support",
  };
  return (
    <>
      <h1>Notifications</h1>
      {r.status === "loading" ? (
        <Loading />
      ) : r.error ? (
        <ErrorPanel error={r.error} onRetry={r.reload} />
      ) : (
        <>
          <p>{r.data?.unreadCount ?? 0} unread notifications</p>
          {!r.data?.notifications.length && <Empty>No notifications.</Empty>}
          {r.data?.notifications.map((n) => (
            <Panel key={n.id} title={n.title}>
              <p>{n.body}</p>
              {n.entityId && links[n.entityType ?? ""] && (
                <Link
                  className={s.link}
                  href={
                    "/" +
                    portal +
                    "/" +
                    links[n.entityType ?? ""] +
                    "?id=" +
                    segment(n.entityId)
                  }
                >
                  Open record
                </Link>
              )}
              {!n.readAt && (
                <ActionButton
                  action={async () => {
                    await post("/notifications/" + n.id + "/read");
                    await r.reload();
                  }}
                >
                  Mark as read
                </ActionButton>
              )}
            </Panel>
          ))}
          <div className={s.actions}>
            {cursor && (
              <button className={s.button} onClick={() => setCursor(null)}>
                Latest
              </button>
            )}
            {r.data?.nextCursor && (
              <button
                className={s.button}
                onClick={() => setCursor(r.data!.nextCursor)}
              >
                Older notifications
              </button>
            )}
          </div>
        </>
      )}
    </>
  );
}
export function CertificateView({
  id,
  staff,
  canIssue = false,
  canRenew = false,
}: {
  id: string;
  staff: boolean;
  canIssue?: boolean;
  canRenew?: boolean;
}) {
  const r = useResource<Entity>("/certificates/" + segment(id)),
    router = useRouter();
  if (r.status === "loading") return <Loading />;
  if (r.error) return <ErrorPanel error={r.error} onRetry={r.reload} />;
  if (!r.data) return null;
  const c = r.data;
  return (
    <>
      <h1>Certificate {text(c.certificateNumber)}</h1>
      <Panel>
        <Badge value={c.status} />
        <Details
          data={c}
          fields={[
            ["organizationName", "Organization"],
            ["organizationRegistrationNumber", "Registration number"],
            ["issuedAt", "Issued"],
            ["expiresAt", "Expires"],
            ["supersededByNumber", "Replaced by"],
          ]}
        />
        <Link className={s.link} href="/verify-certificate">
          Public verification
        </Link>
        <Notice>
          Official signed certificate documents await the approved signing
          setup.
        </Notice>
        {!staff && canRenew && (
          <ActionButton
            action={async () => {
              const app = await post<Entity>(
                "/certificates/" + id + "/renewals",
              );
              router.push(
                "/organizations/applications?id=" +
                  app.id +
                  "&organization=" +
                  text(app.organizationId),
              );
            }}
          >
            Start renewal application
          </ActionButton>
        )}
      </Panel>
      {staff && canIssue && (
        <Panel title="Certificate status decision">
          <DataForm
            fields={[
              choose("status", "Status", ["ACTIVE", "SUSPENDED", "REVOKED"]),
              reason,
              field(
                "endsAt",
                "Suspension ends (optional)",
                "datetime-local",
                false,
              ),
            ]}
            submitLabel="Update status"
            onSubmit={async (v) => {
              await post("/staff/certificates/" + id + "/status", {
                ...v,
                expectedRevision: c.revision,
              });
              await r.reload();
            }}
          />
        </Panel>
      )}
      <History rows={list(c.history)} />
    </>
  );
}
export function CertificateDecision({ id }: { id: string }) {
  const path = "/staff/registrations/" + segment(id),
    r = useResource<Entity>(path + "/certificate-eligibility"),
    app = useResource<Entity>("/registrations/" + segment(id)),
    router = useRouter();
  return (
    <>
      <h1>Certificate issuance</h1>
      {r.status === "loading" ? (
        <Loading />
      ) : r.error ? (
        <ErrorPanel error={r.error} onRetry={r.reload} />
      ) : (
        <Panel title="Eligibility">
          <Badge value={r.data?.eligible ? "ELIGIBLE" : "BLOCKED"} />
          {Array.isArray(r.data?.blockers) &&
            (r.data.blockers as string[]).map((b) => <p key={b}>{label(b)}</p>)}
        </Panel>
      )}
      {app.error ? (
        <ErrorPanel error={app.error} onRetry={app.reload} />
      ) : (
        app.data && (
          <>
            <Panel title="Issue certificate">
              <DataForm
                fields={[
                  field("expiresAt", "Expiry date and time", "datetime-local"),
                  reason,
                ]}
                submitLabel="Issue certificate"
                disabled={!r.data?.eligible}
                onSubmit={async (v) => {
                  const cert = await post<Entity>(path + "/issue-certificate", {
                    ...v,
                    expectedRevision: app.data?.revision,
                  });
                  router.push("/admin/certificates?id=" + cert.id);
                }}
              />
            </Panel>
            <Panel title="Hold pending fee">
              <DataForm
                fields={[reason]}
                submitLabel="Record fee hold"
                onSubmit={async (v) => {
                  await post(path + "/hold-for-fee", {
                    ...v,
                    expectedRevision: app.data?.revision,
                  });
                  await Promise.all([r.reload(), app.reload()]);
                }}
              />
            </Panel>
          </>
        )
      )}
    </>
  );
}
export function InvoiceView({ id, staff }: { id: string; staff: boolean }) {
  const r = useResource<Invoice>("/invoices/" + segment(id)),
    caps = useResource<Capabilities>("/finance/capabilities");
  if (r.status === "loading") return <Loading />;
  if (r.error) return <ErrorPanel error={r.error} onRetry={r.reload} />;
  if (!r.data) return null;
  const invoice = r.data;
  return (
    <>
      <h1>Invoice {invoice.reference}</h1>
      <Panel>
        <Badge value={invoice.status} />
        <Details
          data={invoice}
          fields={[
            ["currency", "Currency"],
            ["total", "Total"],
            ["settledAmount", "Settled"],
            ["outstandingAmount", "Outstanding"],
            ["dueAt", "Due"],
          ]}
        />
        <RecordTable
          rows={list(invoice.items)}
          columns={[
            ["description", "Description"],
            ["quantity", "Quantity"],
            ["unitPrice", "Unit price"],
            ["amount", "Amount"],
          ]}
        />
        {caps.error ? (
          <ErrorPanel error={caps.error} onRetry={caps.reload} />
        ) : (
          !caps.data?.paymentsEnabled && (
            <Notice>
              Payments are disabled until the payment provider and approved fees
              are confirmed.
            </Notice>
          )
        )}
        <button className={s.button} disabled>
          Online payment unavailable
        </button>
      </Panel>
      {staff && invoice.status === "DRAFT" && (
        <Panel title="Issue invoice">
          <DataForm
            fields={[reason]}
            submitLabel="Issue invoice"
            onSubmit={async (v) => {
              await post("/staff/invoices/" + id + "/issue", {
                ...v,
                expectedRevision: invoice.revision,
              });
              await r.reload();
            }}
          />
        </Panel>
      )}
      {staff && ["DRAFT", "ISSUED"].includes(invoice.status) && (
        <Panel title="Void invoice">
          <DataForm
            fields={[reason]}
            submitLabel="Void invoice"
            onSubmit={async (v) => {
              await post("/staff/invoices/" + id + "/void", {
                ...v,
                expectedRevision: invoice.revision,
              });
              await r.reload();
            }}
          />
        </Panel>
      )}
      <ReviewPayments rows={list(invoice.payments)} />
    </>
  );
}
function ReviewPayments({ rows }: { rows: Entity[] }) {
  return (
    <Panel title="Payment history">
      <RecordTable
        rows={rows}
        columns={[
          ["reference", "Reference"],
          ["status", "Status"],
          ["amount", "Amount"],
          ["createdAt", "Created"],
        ]}
      />
    </Panel>
  );
}
export function Reports() {
  return (
    <>
      <h1>Reports and exports</h1>
      <Panel title="Export CSV">
        <DataForm
          fields={[
            choose("kind", "Report", [
              "registrations",
              "certificates",
              "complaints",
              "compliance",
              "breaches",
              "finance",
              "organizations",
              "workload",
            ]),
            field("from", "From", "datetime-local", false),
            field("to", "To", "datetime-local", false),
          ]}
          submitLabel="Download CSV"
          onSubmit={async (v) => {
            const { kind, ...filters } = v;
            await download(
              "/staff/reports/" + segment(text(kind)) + "/exports",
              text(kind) + ".csv",
              filters,
            );
          }}
        />
      </Panel>
    </>
  );
}
export function Audit() {
  const [cursor, setCursor] = useState<{
      before: string;
      beforeId: string;
    } | null>(null),
    r = useResource<{ events: Entity[] }>(
      query("/staff/audit-logs", { limit: 20, ...(cursor ?? {}) }),
    );
  return (
    <>
      <h1>Audit history</h1>
      {r.error ? (
        <ErrorPanel error={r.error} onRetry={r.reload} />
      ) : r.status === "loading" ? (
        <Loading />
      ) : (
        <Panel>
          <RecordTable
            rows={r.data?.events ?? []}
            columns={[
              ["action", "Action"],
              ["entityType", "Record type"],
              ["entityId", "Record"],
              ["createdAt", "Time"],
            ]}
          />
          <div className={s.actions}>
            {cursor && (
              <button className={s.button} onClick={() => setCursor(null)}>
                Latest
              </button>
            )}
            {r.data?.events.length === 20 && (
              <button
                className={s.button}
                onClick={() => {
                  const last = r.data!.events.at(-1)!;
                  setCursor({
                    before: text(last.createdAt),
                    beforeId: last.id,
                  });
                }}
              >
                Older events
              </button>
            )}
          </div>
        </Panel>
      )}
    </>
  );
}
