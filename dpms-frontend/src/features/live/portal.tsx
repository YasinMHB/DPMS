"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut, sessionChanged } from "@/services/api/session";
import { useResource } from "@/services/api/resource";
import { post, segment } from "@/services/api/client";
import { backend } from "@/services/api/backend";
import {
  text,
  list,
  type Portal,
  type Me,
  type Membership,
  type Access,
  type Entity,
} from "@/services/api/types";
import { AuthScreen, SecurityScreen } from "./auth";
import { PublicFrame, Directory, PublishedList, ContactForm } from "./public";
import {
  Panel,
  Loading,
  ErrorPanel,
  Notice,
  ActionButton,
  DataForm,
  Details,
  s,
} from "./ui";
import { Collection } from "./records";
import { Workflow } from "./workflow";
import {
  Setup,
  OrganizationProfile,
  Team,
  Contacts,
  Publications,
} from "./organization";
import {
  Dashboard,
  Notifications,
  CertificateView,
  CertificateDecision,
  InvoiceView,
  Reports,
  Audit,
} from "./support";
import {
  Users,
  RolePermissions,
  Questionnaires,
  Amendments,
  Enquiry,
} from "./staff";
import { field } from "./forms";
import { liveRoute } from "./routes";
type Query = Record<string, string | undefined>;
type Nav = Array<[string, string, string?]>;
const navs: Record<Portal, Nav> = {
  citizens: [
    ["dashboard", "Dashboard"],
    ["organizations", "Find organizations"],
    ["privacy-policies", "Privacy policies"],
    ["complaints", "My complaints"],
    ["notifications", "Notifications"],
    ["settings/notifications", "Communication preferences"],
    ["profile", "My profile"],
    ["settings", "Account security"],
    ["support", "Contact and support"],
  ],
  organizations: [
    ["dashboard", "Dashboard"],
    ["profile", "Organization profile", "organizations.read"],
    ["applications", "Registration applications", "organizations.read"],
    ["certificates", "Certificates", "certificates.read"],
    ["compliance", "Compliance", "compliance.submit"],
    ["corrective-actions", "Corrective actions", "compliance.submit"],
    ["breaches", "Data breaches", "breaches.submit"],
    ["complaints", "Complaints and replies", "complaints.respond"],
    ["contacts", "Contacts", "organizations.read"],
    ["team", "Team and access", "memberships.manage"],
    ["privacy-policies", "Privacy policies", "organizations.manage"],
    ["invoices", "Invoices", "invoices.read"],
    ["notifications", "Notifications"],
    ["settings/notifications", "Communication preferences"],
    ["settings", "Account security"],
    ["setup", "Organization setup"],
  ],
  admin: [
    ["dashboard", "Dashboard"],
    ["organizations", "Organizations", "organizations.read"],
    ["organizations/amendments", "Amendments", "registrations.review"],
    ["applications", "Application review", "registrations.review"],
    ["certificates", "Certificates", "certificates.read"],
    ["complaints", "Complaints", "complaints.review"],
    ["questionnaires", "Questionnaire builder", "compliance.review"],
    ["compliance", "Compliance review", "compliance.review"],
    ["corrective-actions", "Corrective actions", "compliance.review"],
    ["breaches", "Breach assessments", "breaches.review"],
    ["invoices", "Finance and invoices", "payments.manage"],
    ["news", "News publication", "news.manage"],
    ["support", "Contact enquiries", "contact.manage"],
    ["reports", "Reports", "reports.read"],
    ["users", "Users and roles", "users.manage"],
    ["permissions", "Role permissions", "access.manage"],
    ["audit", "Audit history", "audit.read"],
    ["notifications", "Notifications"],
    ["settings", "Account security"],
  ],
};
export function LivePortal({
  portal,
  path = [],
  search = {},
}: {
  portal: Portal;
  path?: string[];
  search?: Query;
}) {
  const route = liveRoute(portal, path);
  const auth: Record<
    string,
    | "login"
    | "register"
    | "verify"
    | "forgot-password"
    | "reset-password"
    | "two-factor"
  > = {
    login: "login",
    welcome: "login",
    register: "register",
    "create-account": "register",
    verify: "verify",
    "verify-account": "verify",
    "forgot-password": "forgot-password",
    recovery: "forgot-password",
    "reset-password": "reset-password",
    "two-factor": "two-factor",
  };
  if (auth[route])
    return (
      <PublicFrame>
        <AuthScreen portal={portal} mode={auth[route]} token={search.token} />
      </PublicFrame>
    );
  if (
    portal === "citizens" &&
    (path[0] === "organizations" || path[0] === "privacy-policies")
  )
    return (
      <PublicFrame>
        {path[0] === "organizations" ? (
          <Directory id={path[1]} />
        ) : (
          <PublishedList kind="privacy-policies" id={path[1]} />
        )}
      </PublicFrame>
    );
  return <Authenticated portal={portal} route={route} search={search} />;
}
function Authenticated({
  portal,
  route,
  search,
}: {
  portal: Portal;
  route: string;
  search: Query;
}) {
  const session = useSession();
  if (session.status === "loading")
    return (
      <PublicFrame>
        <Loading />
      </PublicFrame>
    );
  if (session.status === "error")
    return (
      <PublicFrame>
        <ErrorPanel error={session.error} onRetry={session.refresh} />
      </PublicFrame>
    );
  if (!session.me)
    return (
      <PublicFrame>
        <Notice>
          Sign in to access your{" "}
          {portal === "admin"
            ? "staff"
            : portal === "organizations"
              ? "organization"
              : "citizen"}{" "}
          portal.
        </Notice>
        <AuthScreen portal={portal} mode="login" />
      </PublicFrame>
    );
  const me = session.me;
  if (me.mfaEnrollmentRequired)
    return (
      <PublicFrame>
        <Notice>Staff access requires a verified authenticator.</Notice>
        <SecurityScreen portal={portal} staff />
      </PublicFrame>
    );
  if (me.mfaChallengeRequired)
    return (
      <PublicFrame>
        <AuthScreen portal={portal} mode="two-factor" />
      </PublicFrame>
    );
  if (portal === "admin" && me.roles.every((role) => role === "Citizen"))
    return (
      <PublicFrame>
        <Notice>
          Your account has no staff role. Contact an authorized administrator.
        </Notice>
      </PublicFrame>
    );
  return portal === "organizations" ? (
    <OrganizationSession
      key={me.user.id + JSON.stringify(me.memberships)}
      me={me}
      route={route}
      search={search}
    />
  ) : (
    <Shell portal={portal} me={me} route={route} permissions={me.permissions}>
      <Content
        portal={portal}
        route={route}
        search={search}
        me={me}
        permissions={me.permissions}
      />
    </Shell>
  );
}
function OrganizationSession({
  me,
  route,
  search,
}: {
  me: Me;
  route: string;
  search: Query;
}) {
  const r = useResource<{ memberships: Membership[] }>(
    "/organizations?limit=100",
  );
  if (r.status === "loading")
    return (
      <PublicFrame>
        <Loading />
      </PublicFrame>
    );
  if (r.error)
    return (
      <PublicFrame>
        <ErrorPanel error={r.error} onRetry={r.reload} />
      </PublicFrame>
    );
  const active = r.data?.memberships.filter((m) => m.status === "ACTIVE") ?? [],
    selected = search.organization ?? active[0]?.organization.id;
  if (route === "setup" || route === "invitations/accept" || !selected)
    return (
      <Shell portal="organizations" me={me} route={route} permissions={[]}>
        <Setup token={search.token} />
        {r.data?.memberships.some((m) => m.status !== "ACTIVE") && (
          <Notice>Your membership is pending approval or suspended.</Notice>
        )}
      </Shell>
    );
  if (!active.some((m) => m.organization.id === selected))
    return (
      <PublicFrame>
        <Notice>
          You do not have an active membership for this organization.
        </Notice>
        <Link href="/organizations/dashboard">Choose an organization</Link>
      </PublicFrame>
    );
  return (
    <ScopedOrganization
      key={selected}
      me={me}
      route={route}
      search={search}
      id={selected}
      memberships={active}
    />
  );
}
function ScopedOrganization({
  me,
  route,
  search,
  id,
  memberships,
}: {
  me: Me;
  route: string;
  search: Query;
  id: string;
  memberships: Membership[];
}) {
  const r = useResource<Access>("/organizations/" + id + "/access"),
    router = useRouter();
  if (r.status === "loading")
    return (
      <PublicFrame>
        <Loading />
      </PublicFrame>
    );
  if (r.error)
    return (
      <PublicFrame>
        <ErrorPanel error={r.error} onRetry={r.reload} />
      </PublicFrame>
    );
  const permissions = r.data?.permissions ?? [];
  return (
    <Shell
      portal="organizations"
      me={me}
      route={route}
      permissions={permissions}
      organizationId={id}
    >
      <label className={s.field}>
        Current organization
        <select
          value={id}
          onChange={(e) =>
            router.push(
              "/organizations/dashboard?organization=" + e.target.value,
            )
          }
        >
          {memberships.map((m) => (
            <option key={m.id} value={m.organization.id}>
              {m.organization.name} · {m.role.name}
            </option>
          ))}
        </select>
      </label>
      <Content
        key={id + ":" + route + ":" + search.id}
        portal="organizations"
        me={me}
        route={route}
        search={search}
        permissions={permissions}
        organizationId={id}
      />
    </Shell>
  );
}
function Shell({
  portal,
  me,
  route,
  permissions,
  organizationId,
  children,
}: {
  portal: Portal;
  me: Me;
  route: string;
  permissions: string[];
  organizationId?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={s.root}>
      <header className={s.header}>
        <Link className={s.brand} href="/">
          <span className={s.seal}>DPA</span>
          <span>
            Data Protection Authority
            <small>
              {portal === "admin"
                ? "Staff workspace"
                : portal === "organizations"
                  ? "Organization portal"
                  : "Citizen portal"}
            </small>
          </span>
        </Link>
        <div className={s.actions}>
          <span>{me.user.name}</span>
          <ActionButton action={signOut}>Sign out</ActionButton>
        </div>
      </header>
      <div className={s.layout}>
        <nav className={s.nav} aria-label="Portal navigation">
          {navs[portal]
            .filter(
              ([, , permission]) =>
                !permission || permissions.includes(permission),
            )
            .map(([url, name]) => (
              <Link
                key={url}
                href={
                  "/" +
                  portal +
                  "/" +
                  url +
                  (organizationId ? "?organization=" + organizationId : "")
                }
                aria-current={route === url ? "page" : undefined}
              >
                {name}
              </Link>
            ))}
        </nav>
        <main className={s.main}>{children}</main>
      </div>
    </div>
  );
}
function Content({
  portal,
  route,
  search,
  me,
  permissions,
  organizationId,
}: {
  portal: Portal;
  route: string;
  search: Query;
  me: Me;
  permissions: string[];
  organizationId?: string;
}) {
  const router = useRouter(),
    staff = portal === "admin",
    org = portal === "organizations",
    base = staff ? "/staff" : org ? "/organizations/" + organizationId : "",
    parts = route.split("/"),
    section = parts[0],
    candidate = search.id ?? parts[1],
    id =
      candidate && /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(candidate)
        ? candidate
        : undefined;
  const url = (area: string, record?: string) =>
    "/" +
    portal +
    "/" +
    area +
    "?" +
    (record ? "id=" + segment(record) + "&" : "") +
    (organizationId ? "organization=" + organizationId : "");
  const need =
    navs[portal].find(([area]) => area === route)?.[2] ??
    navs[portal].find(([area]) => area === section)?.[2];
  if (need && !permissions.includes(need))
    return <Notice>Your current role does not permit this workflow.</Notice>;
  const workflow = (
    kind:
      | "registrations"
      | "complaints"
      | "breaches"
      | "compliance-submissions"
      | "corrective-actions",
  ) => (
    <Workflow
      kind={kind}
      id={id!}
      portal={portal}
      canWrite={
        staff
          ? permissions.includes(
              kind === "registrations"
                ? "registrations.review"
                : kind === "complaints"
                  ? "complaints.review"
                  : kind === "breaches"
                    ? "breaches.review"
                    : "compliance.review",
            )
          : org
            ? permissions.includes(
                kind === "registrations"
                  ? "registrations.submit"
                  : kind === "complaints"
                    ? "complaints.respond"
                    : kind === "breaches"
                      ? "breaches.submit"
                      : "compliance.submit",
              )
            : permissions.includes("complaints.submit")
      }
    />
  );
  if (section === "dashboard")
    return <Dashboard portal={portal} organizationId={organizationId} />;
  if (section === "notifications") return <Notifications portal={portal} />;
  if (route === "settings/notifications")
    return <Notifications portal={portal} preferences />;
  if (section === "settings")
    return <SecurityScreen portal={portal} staff={staff} />;
  if (section === "permissions" && staff) return <RolePermissions />;
  if (section === "users" && staff) return <Users me={me} />;
  if (section === "audit" && staff) return <Audit />;
  if (section === "reports" && staff) return <Reports />;
  if (section === "questionnaires" && staff)
    return <Questionnaires versionId={search.version} />;
  if (section === "news" && staff) return <Publications kind="news" />;
  if (section === "privacy-policies" && org)
    return <Publications kind="policies" organizationId={organizationId} />;
  if (section === "team" && org) return <Team id={organizationId!} />;
  if (section === "contacts" && org)
    return (
      <Contacts
        id={organizationId!}
        canWrite={permissions.includes("organizations.manage")}
      />
    );
  if (section === "profile")
    return org ? (
      <OrganizationProfile
        id={organizationId!}
        canWrite={permissions.includes("organizations.manage")}
      />
    ) : (
      <Panel title="My profile">
        <Details
          data={me.user}
          fields={[
            ["name", "Name"],
            ["email", "Email"],
            ["emailVerified", "Email verified"],
            ["twoFactorEnabled", "Authenticator enabled"],
          ]}
        />
      </Panel>
    );
  if (section === "organizations" && staff)
    return route === "organizations/amendments" ? (
      <Amendments />
    ) : id ? (
      <OrganizationProfile id={id} staff />
    ) : (
      <Collection
        path="/staff/organizations"
        property="organizations"
        title="Organizations"
        search
        columns={[
          ["name", "Name"],
          ["registrationNumber", "Registration number"],
          ["status", "Status"],
        ]}
        href={(r) => url("organizations", r.id)}
      />
    );
  if (section === "applications" || section === "registration")
    return id ? (
      workflow("registrations")
    ) : (
      <Collection
        path={base + "/registrations"}
        property="applications"
        title="Registration applications"
        href={(r) => url("applications", r.id)}
      >
        {org && permissions.includes("registrations.submit") && (
          <ActionButton
            action={async () => {
              const r = await backend.createRegistration(organizationId!);
              router.push(url("applications", r.id));
            }}
          >
            Start registration application
          </ActionButton>
        )}
      </Collection>
    );
  if (section === "complaints")
    return id ? (
      workflow("complaints")
    ) : (
      <Collection
        path={base + "/complaints"}
        property="complaints"
        title={
          staff
            ? "Complaint review"
            : org
              ? "Shared complaints"
              : "My complaints"
        }
        href={(r) => url("complaints", r.id)}
      >
        {!org && !staff && (
          <ActionButton
            action={async () => {
              const r = await backend.createComplaint();
              router.push(url("complaints", r.id));
            }}
          >
            Start a complaint
          </ActionButton>
        )}
      </Collection>
    );
  if (section === "compliance")
    return id ? (
      workflow("compliance-submissions")
    ) : (
      <Collection
        path={base + "/compliance-submissions"}
        property="submissions"
        title="Compliance submissions"
        href={(r) => url("compliance", r.id)}
      >
        {org && (
          <NewCompliance
            id={organizationId!}
            onCreated={(r) => router.push(url("compliance", r.id))}
          />
        )}
      </Collection>
    );
  if (section === "corrective-actions")
    return id ? (
      workflow("corrective-actions")
    ) : (
      <Collection
        path={base + "/corrective-actions"}
        property="actions"
        title="Corrective actions"
        columns={[
          ["reference", "Reference"],
          ["title", "Title"],
          ["status", "Status"],
          ["dueAt", "Due"],
        ]}
        href={(r) => url("corrective-actions", r.id)}
      />
    );
  if (section === "breaches")
    return id ? (
      workflow("breaches")
    ) : (
      <Collection
        path={base + "/breaches"}
        property="breaches"
        title="Data breach reports"
        href={(r) => url("breaches", r.id)}
      >
        {org && (
          <ActionButton
            action={async () => {
              const r = await backend.createBreach(organizationId!);
              router.push(url("breaches", r.id));
            }}
          >
            Report a breach
          </ActionButton>
        )}
      </Collection>
    );
  if (section === "certificates")
    return staff && route === "certificates/decision" && id ? (
      <CertificateDecision id={id} />
    ) : id ? (
      <CertificateView
        id={id}
        staff={staff}
        canIssue={permissions.includes("certificates.issue")}
        canRenew={org && permissions.includes("registrations.submit")}
      />
    ) : (
      <Collection
        path={base + "/certificates"}
        property="certificates"
        title="Certificates"
        columns={[
          ["certificateNumber", "Certificate number"],
          ["organizationName", "Organization"],
          ["status", "Status"],
          ["expiresAt", "Expires"],
        ]}
        href={(r) => url("certificates", r.id)}
      />
    );
  if (section === "invoices" || section === "finance" || section === "payments")
    return id ? (
      <InvoiceView id={id} staff={staff} />
    ) : (
      <Collection
        path={base + "/invoices"}
        property="invoices"
        title="Invoices"
        columns={[
          ["reference", "Reference"],
          ["status", "Status"],
          ["total", "Total"],
          ["currency", "Currency"],
        ]}
        href={(r) => url("invoices", r.id)}
      >
        <Notice>
          Payments are disabled until the provider and approved fees are
          confirmed.
        </Notice>
      </Collection>
    );
  if (section === "support" || section === "contact")
    return id ? (
      <Enquiry id={id} staff={staff} />
    ) : (
      <Collection
        path={staff ? "/staff/contact-enquiries" : "/contact-enquiries"}
        property="enquiries"
        title="Contact enquiries"
        columns={[
          ["reference", "Reference"],
          ["subject", "Subject"],
          ["status", "Status"],
        ]}
        href={(r) => url("support", r.id)}
      >
        {!staff && <ContactForm authenticated />}
      </Collection>
    );
  if (section === "requests")
    return (
      <Panel title="DPA information requests">
        <p>Open a record to review its requests, replies and attachments.</p>
        {[
          "applications",
          "complaints",
          "compliance",
          "corrective-actions",
          "breaches",
        ].map((area) => (
          <p key={area}>
            <Link className={s.link} href={url(area)}>
              {area.replaceAll("-", " ")}
            </Link>
          </p>
        ))}
      </Panel>
    );
  return (
    <Panel title="Page unavailable">
      <p>Choose a workflow from the portal navigation.</p>
      <Link className={s.link} href={url("dashboard")}>
        Return to dashboard
      </Link>
    </Panel>
  );
}
function NewCompliance({
  id,
  onCreated,
}: {
  id: string;
  onCreated: (r: Entity) => void;
}) {
  const r = useResource<{ versions: Entity[] }>(
    "/organizations/" + id + "/questionnaire-versions?limit=100",
  );
  return (
    <Panel title="Start compliance submission">
      {r.error ? (
        <ErrorPanel error={r.error} onRetry={r.reload} />
      ) : (
        <DataForm
          fields={[
            {
              name: "versionId",
              label: "Published questionnaire",
              type: "select",
              required: true,
              options: r.data?.versions.map((v) => ({
                value: v.id,
                label: text(v.title) + " · version " + text(v.version),
              })),
            },
            field("period", "Reporting period"),
          ]}
          submitLabel="Start submission"
          onSubmit={async (v) =>
            onCreated(
              await backend.createCompliance(
                id,
                text(v.versionId),
                text(v.period),
              ),
            )
          }
        />
      )}
    </Panel>
  );
}
