"use client";
import { useState } from "react";
import Link from "next/link";
import { useResource } from "@/services/api/resource";
import { post, segment, query } from "@/services/api/client";
import { backend } from "@/services/api/backend";
import {
  list,
  text,
  type Entity,
  type Certificate,
} from "@/services/api/types";
import {
  Panel,
  DataForm,
  Loading,
  ErrorPanel,
  Empty,
  Details,
  Badge,
  Pagination,
  s,
} from "./ui";
export function PublicFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className={s.root}>
      <header className={s.header}>
        <Link className={s.brand} href="/">
          <span className={s.seal}>DPA</span>
          <span>
            Data Protection Authority
            <small>Data Protection Management System</small>
          </span>
        </Link>
        <nav className={s.publicNav} aria-label="Public navigation">
          <Link href="/news">News</Link>
          <Link href="/citizens/organizations">Registered organizations</Link>
          <Link href="/verify-certificate">Verify certificate</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/citizens/login">Citizen portal</Link>
          <Link href="/organizations/login">Organization portal</Link>
          <Link href="/admin/login">Staff</Link>
        </nav>
      </header>
      <main className={s.publicMain}>{children}</main>
      <footer className={s.footer}>Data Protection Authority · DPMS</footer>
    </div>
  );
}
export function PublicScreen({ view, id }: { view: string; id?: string }) {
  return (
    <PublicFrame>
      {view === "home" ? (
        <>
          <section className={s.hero}>
            <p className={s.muted}>Protecting personal information</p>
            <h1>Your privacy. Your rights. Our responsibility.</h1>
            <p>
              Access data protection services, manage your organization’s
              registration, or raise a concern about the handling of your
              personal information.
            </p>
            <div className={s.actions}>
              <Link className={s.button} href="/citizens/dashboard">
                Citizen services
              </Link>
              <Link
                className={s.button + " " + s.secondary}
                href="/organizations/dashboard"
              >
                Organization services
              </Link>
            </div>
          </section>
          <PublishedList kind="news" />
        </>
      ) : view === "contact" ? (
        <ContactForm />
      ) : view === "verify-certificate" ? (
        <VerifyCertificate reference={id} />
      ) : view === "organizations" ? (
        <Directory id={id} />
      ) : (
        <PublishedList
          kind={view === "privacy-policies" ? "privacy-policies" : "news"}
          id={id}
        />
      )}
    </PublicFrame>
  );
}
export function VerifyCertificate({ reference }: { reference?: string }) {
  const [result, setResult] = useState<Certificate | null>(null);
  const initial = useResource<Certificate>(
    reference ? "/public/certificates/" + segment(reference) : null,
  );
  const verified = result ?? initial.data;
  return (
    <>
      <h1>Verify a certificate</h1>
      <p>Enter the full certificate number or verification reference.</p>
      <Panel>
        <DataForm
          initial={{ reference: reference ?? "" }}
          fields={[
            {
              name: "reference",
              label: "Certificate number or reference",
              required: true,
              maxLength: 200,
            },
          ]}
          submitLabel="Verify certificate"
          onSubmit={async (v) => {
            setResult(null);
            setResult(await backend.publicCertificate(text(v.reference)));
          }}
        />
      </Panel>
      {reference && initial.status === "loading" && <Loading />}
      {initial.error && (
        <ErrorPanel error={initial.error} onRetry={initial.reload} />
      )}
      {verified && (
        <Panel title="Verification result">
          <Badge value={verified.status} />
          <Details
            data={verified}
            fields={[
              ["certificateNumber", "Certificate number"],
              ["organizationName", "Organization"],
              ["organizationRegistrationNumber", "Registration number"],
              ["issuedAt", "Issued"],
              ["expiresAt", "Expires"],
            ]}
          />
        </Panel>
      )}
    </>
  );
}
export function ContactForm({
  authenticated = false,
  onSaved,
}: {
  authenticated?: boolean;
  onSaved?: () => void;
}) {
  const [reference, setReference] = useState("");
  return (
    <Panel title="Contact and support">
      {reference ? (
        <p role="status">
          Your enquiry has been received. Reference:{" "}
          <strong>{reference}</strong>.
        </p>
      ) : (
        <DataForm
          fields={[
            ...(!authenticated
              ? [
                  {
                    name: "name",
                    label: "Your name",
                    required: true,
                    minLength: 2,
                  },
                  {
                    name: "email",
                    label: "Email",
                    type: "email" as const,
                    required: true,
                  },
                ]
              : []),
            { name: "phone", label: "Phone", type: "tel" },
            {
              name: "subject",
              label: "Subject",
              required: true,
              minLength: 3,
              maxLength: 250,
            },
            {
              name: "message",
              label: "Message",
              type: "textarea",
              required: true,
              minLength: 10,
              maxLength: 10000,
            },
          ]}
          submitLabel="Send enquiry"
          onSubmit={async (v) => {
            const r = await post<Entity>(
              authenticated
                ? "/contact-enquiries"
                : "/public/contact-enquiries",
              v,
            );
            setReference(text(r.reference));
            onSaved?.();
          }}
        />
      )}
    </Panel>
  );
}
export function PublishedList({
  kind,
  id,
}: {
  kind: "news" | "privacy-policies";
  id?: string;
}) {
  const [page, setPage] = useState(1),
    r = useResource<Record<string, unknown>>(
      id
        ? "/public/" + kind + "/" + segment(id)
        : query("/public/" + kind, { page, limit: 20 }),
    );
  if (r.status === "loading") return <Loading />;
  if (r.error) return <ErrorPanel error={r.error} onRetry={r.reload} />;
  const rows = id
    ? [r.data as Entity]
    : list(r.data?.[kind === "news" ? "articles" : "policies"]);
  return (
    <>
      <h1>{kind === "news" ? "News and updates" : "Privacy policy library"}</h1>
      {!rows.length && (
        <Empty>
          No published {kind === "news" ? "articles" : "policies"} are
          available.
        </Empty>
      )}
      {rows.map((row) => (
        <Panel key={row.id} title={text(row.title)}>
          <p className={s.muted}>
            {text(row.category)} {text(row.publishedAt)}
          </p>
          <p style={{ whiteSpace: "pre-wrap" }}>
            {text(id ? row.body : (row.excerpt ?? row.body))}
          </p>
          {!id && (
            <Link
              className={s.link}
              href={
                kind === "news"
                  ? "/news/" + segment(text(row.slug))
                  : "/citizens/privacy-policies/" + segment(row.id)
              }
            >
              Read more
            </Link>
          )}
        </Panel>
      ))}
      {!id && <Pagination page={page} count={rows.length} onPage={setPage} />}
    </>
  );
}
export function Directory({ id }: { id?: string }) {
  const [search, setSearch] = useState(""),
    [page, setPage] = useState(1),
    r = useResource<Record<string, unknown>>(
      id
        ? "/public/organizations/" + segment(id)
        : query("/public/organizations", {
            q: search || undefined,
            page,
            limit: 20,
          }),
    );
  const rows = id
    ? Array.isArray(r.data)
      ? list(r.data)
      : r.data
        ? [r.data as Entity]
        : []
    : list(r.data?.organizations);
  return (
    <>
      <h1>Registered organizations</h1>
      <p className={s.lead}>
        The directory shows organizations with an active certificate.
      </p>
      {!id && (
        <Panel>
          <DataForm
            fields={[
              {
                name: "search",
                label: "Organization name",
                maxLength: 100,
                minLength: 2,
              },
            ]}
            submitLabel="Search"
            onSubmit={async (v) => {
              setSearch(text(v.search));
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
        <>
          {!rows.length && <Empty>No matching organizations.</Empty>}
          {rows.map((row) => (
            <Panel key={row.id} title={text(row.name)}>
              <Details
                data={row}
                fields={[
                  ["registrationNumber", "Registration number"],
                  ["sector", "Sector"],
                  ["website", "Website"],
                ]}
              />
              {!id && (
                <Link
                  className={s.link}
                  href={"/citizens/organizations/" + segment(row.id)}
                >
                  View public profile
                </Link>
              )}
              {id && (
                <Link className={s.link} href="/citizens/privacy-policies">
                  Browse published privacy policies
                </Link>
              )}
            </Panel>
          ))}
          {!id && (
            <Pagination page={page} count={rows.length} onPage={setPage} />
          )}
        </>
      )}
    </>
  );
}
