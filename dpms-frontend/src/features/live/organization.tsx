"use client";
import { useRouter } from "next/navigation";
import { useResource } from "@/services/api/resource";
import { post, patch, segment } from "@/services/api/client";
import { backend } from "@/services/api/backend";
import { sessionChanged } from "@/services/api/session";
import {
  list,
  text,
  type Entity,
  type Organization,
  type Values,
} from "@/services/api/types";
import {
  Panel,
  DataForm,
  Details,
  ErrorPanel,
  Loading,
  RecordTable,
  ActionButton,
  asValues,
  Notice,
  type Field,
} from "./ui";
import { field, choose, reason } from "./forms";
const roles = [
  "Organization Administrator",
  "Compliance Contributor",
  "Finance & Billing",
  "Read-Only Viewer",
];
const profileFields: Field[] = [
  field("name", "Legal organization name"),
  field("registrationNumber", "Registration number"),
  field("tradingName", "Trading name", "text", false),
  field("type", "Organization type", "text", false),
  field("sector", "Sector", "text", false),
  field("email", "Email", "email", false),
  field("phone", "Phone", "tel", false),
  field("website", "Website", "url", false),
  field("country", "Country", "text", false),
  field("region", "Region", "text", false),
  field("district", "District", "text", false),
  field("city", "City", "text", false),
  field("streetAddress", "Street address", "text", false),
];
export function Setup({ token }: { token?: string }) {
  const router = useRouter();
  return (
    <>
      <h1>Organization setup</h1>
      {token && (
        <Panel title="Accept invitation">
          <p>
            Sign in with the invited, verified email address to accept this
            invitation.
          </p>
          <ActionButton
            action={async () => {
              const m = await post<Entity>(
                "/organizations/invitations/accept",
                { token },
              );
              sessionChanged();
              router.push(
                "/organizations/dashboard?organization=" +
                  text(m.organizationId),
              );
            }}
          >
            Accept invitation
          </ActionButton>
        </Panel>
      )}
      <Panel title="Register an organization profile">
        <DataForm
          fields={profileFields.slice(0, 2)}
          submitLabel="Create organization"
          onSubmit={async (v) => {
            const o = await backend.createOrganization(v);
            sessionChanged();
            router.push("/organizations/dashboard?organization=" + o.id);
          }}
        />
      </Panel>
      <Panel title="Join an existing organization">
        <DataForm
          fields={[
            field("registrationNumber", "Organization registration number"),
          ]}
          submitLabel="Request membership"
          onSubmit={async (v) => {
            await post("/organizations/join-requests", v);
            sessionChanged();
          }}
        />
        <Notice>
          A membership request requires approval by an organization
          administrator.
        </Notice>
      </Panel>
    </>
  );
}
export function OrganizationProfile({
  id,
  staff = false,
  canWrite = false,
}: {
  id: string;
  staff?: boolean;
  canWrite?: boolean;
}) {
  const path = (staff ? "/staff" : "") + "/organizations/" + segment(id),
    r = useResource<Organization>(path);
  if (r.status === "loading") return <Loading />;
  if (r.error) return <ErrorPanel error={r.error} onRetry={r.reload} />;
  if (!r.data) return null;
  const o = r.data,
    registered = o.status === "REGISTERED";
  return (
    <>
      <h1>{o.name}</h1>
      <Panel title="Organization profile">
        <Details
          data={o}
          fields={[
            ["status", "Status"],
            ...profileFields.map((f) => [f.name, f.label] as [string, string]),
          ]}
        />
      </Panel>
      {!staff && canWrite && (
        <Panel
          title={registered ? "Request a profile amendment" : "Edit profile"}
        >
          <DataForm
            key={o.revision}
            fields={[...profileFields, ...(registered ? [reason] : [])]}
            initial={asValues(o)}
            submitLabel={registered ? "Submit amendment" : "Save profile"}
            onSubmit={async (v) => {
              const { reason: why, ...changes } = v;
              await (registered
                ? post(path + "/amendments", {
                    expectedRevision: o.revision,
                    changes,
                    reason: why,
                  })
                : patch(path, { expectedRevision: o.revision, changes }));
              await r.reload();
            }}
          />
        </Panel>
      )}
    </>
  );
}
export function Team({ id }: { id: string }) {
  const base = "/organizations/" + segment(id),
    r = useResource<{ memberships: Entity[] }>(base + "/memberships?limit=100"),
    inv = useResource<{ invitations: Entity[] }>(
      base + "/invitations?limit=100",
    );
  return (
    <>
      <h1>Team and access</h1>
      {r.error ? (
        <ErrorPanel error={r.error} onRetry={r.reload} />
      ) : r.status === "loading" ? (
        <Loading />
      ) : (
        <>
          {r.data?.memberships.map((m) => (
            <Panel
              key={m.id}
              title={text((m.user as Entity)?.name) || text(m.userId)}
            >
              <Details
                data={(m.user as Entity) ?? {}}
                fields={[["email", "Email"]]}
              />
              <DataForm
                fields={[
                  choose("role", "Role", roles),
                  choose("status", "Membership status", [
                    "ACTIVE",
                    "SUSPENDED",
                  ]),
                ]}
                initial={{
                  role: text((m.role as Entity)?.name),
                  status: text(m.status),
                }}
                submitLabel="Update membership"
                onSubmit={async (v) => {
                  await patch(base + "/memberships/" + m.id, v);
                  sessionChanged();
                  await r.reload();
                }}
              />
            </Panel>
          ))}
        </>
      )}
      <Panel title="Invite a verified account">
        <DataForm
          fields={[
            field("email", "Email", "email"),
            choose("role", "Role", roles),
          ]}
          submitLabel="Send invitation"
          onSubmit={async (v) => {
            await post(base + "/invitations", v);
            await inv.reload();
          }}
        />
      </Panel>
      {inv.error ? (
        <ErrorPanel error={inv.error} onRetry={inv.reload} />
      ) : (
        <Panel title="Invitations">
          {inv.data?.invitations.map((i) => (
            <article key={i.id}>
              <Details
                data={i}
                fields={[
                  ["email", "Email"],
                  ["status", "Status"],
                  ["expiresAt", "Expires"],
                ]}
              />
              {i.status === "PENDING" && (
                <ActionButton
                  action={async () => {
                    await post(base + "/invitations/" + i.id + "/revoke");
                    await inv.reload();
                  }}
                >
                  Revoke invitation
                </ActionButton>
              )}
            </article>
          ))}
        </Panel>
      )}
    </>
  );
}
export function Contacts({ id, canWrite }: { id: string; canWrite: boolean }) {
  const base = "/organizations/" + segment(id) + "/contacts",
    r = useResource<{ contacts: Entity[] }>(base + "?limit=100");
  const fields: Field[] = [
    choose("kind", "Contact type", ["REPRESENTATIVE", "DPO", "OTHER"]),
    field("name", "Name"),
    field("position", "Position", "text", false),
    field("email", "Email", "email", false),
    field("phone", "Phone", "tel", false),
    { ...field("active", "Active", "checkbox", false), defaultValue: true },
  ];
  return (
    <>
      <h1>Organization contacts</h1>
      {r.error ? (
        <ErrorPanel error={r.error} onRetry={r.reload} />
      ) : r.status === "loading" ? (
        <Loading />
      ) : (
        <Panel>
          <RecordTable
            rows={list(r.data?.contacts)}
            columns={[
              ["kind", "Type"],
              ["name", "Name"],
              ["email", "Email"],
              ["phone", "Phone"],
              ["active", "Active"],
            ]}
          />
        </Panel>
      )}
      {canWrite && (
        <>
          <Panel title="Add contact">
            <DataForm
              fields={fields}
              submitLabel="Add contact"
              onSubmit={async (v) => {
                await post(base, v);
                await r.reload();
              }}
            />
          </Panel>
          {r.data?.contacts.map((c) => (
            <Panel key={c.id} title={"Edit " + text(c.name)}>
              <DataForm
                key={c.updatedAt as string}
                fields={fields}
                initial={asValues(c)}
                onSubmit={async (v) => {
                  await patch(base + "/" + c.id, v);
                  await r.reload();
                }}
              />
            </Panel>
          ))}
        </>
      )}
    </>
  );
}
export function Publications({
  kind,
  organizationId,
}: {
  kind: "news" | "policies";
  organizationId?: string;
}) {
  const base =
      kind === "news"
        ? "/staff/news"
        : "/organizations/" +
          segment(organizationId ?? "") +
          "/privacy-policies",
    r = useResource<Record<string, unknown>>(base + "?limit=100");
  const fields: Field[] =
    kind === "news"
      ? [
          field("slug", "URL slug (lowercase words separated by hyphens)"),
          field("title", "Title"),
          field("category", "Category"),
          { ...field("excerpt", "Excerpt", "textarea"), minLength: 10 },
          { ...field("body", "Article", "textarea"), minLength: 20 },
        ]
      : [
          field("title", "Title"),
          field("version", "Version"),
          { ...field("body", "Policy text", "textarea"), minLength: 20 },
        ];
  const actionRoot = (id: string) =>
    kind === "news" ? "/staff/news/" + id : "/privacy-policies/" + id;
  return (
    <>
      <h1>
        {kind === "news" ? "News publication" : "Privacy policy publication"}
      </h1>
      <Panel title="Create draft">
        <DataForm
          fields={fields}
          submitLabel="Create draft"
          onSubmit={async (v) => {
            await post(base, v);
            await r.reload();
          }}
        />
      </Panel>
      {r.error ? (
        <ErrorPanel error={r.error} onRetry={r.reload} />
      ) : r.status === "loading" ? (
        <Loading />
      ) : (
        list(r.data?.[kind === "news" ? "articles" : "policies"]).map((row) => (
          <Panel key={row.id + ":" + row.revision} title={text(row.title)}>
            <Details
              data={row}
              fields={[
                ["status", "Status"],
                ["version", "Version"],
                ["publishedAt", "Published"],
              ]}
            />
            {row.status === "DRAFT" ? (
              <>
                <DataForm
                  fields={fields}
                  initial={asValues(row)}
                  onSubmit={async (v) => {
                    await patch(actionRoot(row.id), {
                      ...v,
                      expectedRevision: row.revision,
                    });
                    await r.reload();
                  }}
                />
                <ActionButton
                  action={async () => {
                    await post(actionRoot(row.id) + "/publish", {
                      expectedRevision: row.revision,
                    });
                    await r.reload();
                  }}
                >
                  Publish
                </ActionButton>
              </>
            ) : row.status === "PUBLISHED" ? (
              <DataForm
                fields={[reason]}
                submitLabel="Archive publication"
                onSubmit={async (v) => {
                  await post(actionRoot(row.id) + "/archive", {
                    expectedRevision: row.revision,
                  });
                  await r.reload();
                }}
              />
            ) : null}
          </Panel>
        ))
      )}
    </>
  );
}
