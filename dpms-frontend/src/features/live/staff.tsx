"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useResource } from "@/services/api/resource";
import { post, patch, remove, put } from "@/services/api/client";
import {
  list,
  object,
  text,
  type Entity,
  type Values,
  type Me,
} from "@/services/api/types";
import {
  Panel,
  DataForm,
  Loading,
  ErrorPanel,
  Details,
  ActionButton,
  Notice,
  asValues,
  s,
  RecordTable,
  type Field,
} from "./ui";
import { field, choose, reason } from "./forms";
import { Collection } from "./records";
export function Users({ me }: { me: Me }) {
  const users = useResource<{ users: Entity[] }>("/staff/users?limit=100"),
    roles = useResource<{ roles: Entity[] }>(
      me.permissions.includes("access.manage") ? "/access/roles" : null,
    );
  return (
    <>
      <h1>Users and roles</h1>
      <Notice>
        New staff members create and verify an account first. An authorized
        administrator then grants a staff role. Role changes end existing
        sessions; staff must set up MFA.
      </Notice>
      {users.error ? (
        <ErrorPanel error={users.error} onRetry={users.reload} />
      ) : users.status === "loading" ? (
        <Loading />
      ) : (
        users.data?.users.map((user) => (
          <Panel key={user.id} title={text(user.name)}>
            <Details
              data={user}
              fields={[
                ["email", "Email"],
                ["status", "Status"],
                ["emailVerified", "Email verified"],
                ["twoFactorEnabled", "Authenticator enabled"],
              ]}
            />
            <p>
              Roles:{" "}
              {list(user.roles)
                .map((x) => text(x.name))
                .join(", ") || "None"}
            </p>
            {user.id !== me.user.id && (
              <>
                {me.permissions.includes("users.manage") && (
                  <DataForm
                    fields={[
                      choose("status", "Account status", [
                        "ACTIVE",
                        "LOCKED",
                        "DISABLED",
                      ]),
                    ]}
                    initial={{ status: text(user.status) }}
                    submitLabel="Update status"
                    onSubmit={async (v) => {
                      await patch("/access/users/" + user.id + "/status", v);
                      await users.reload();
                    }}
                  />
                )}
                {me.permissions.includes("access.manage") && (
                  <>
                    {roles.error ? (
                      <ErrorPanel error={roles.error} onRetry={roles.reload} />
                    ) : (
                      <DataForm
                        fields={[
                          {
                            name: "roleId",
                            label: "Grant global role",
                            type: "select",
                            required: true,
                            options: roles.data?.roles
                              .filter((r) => r.scope === "GLOBAL")
                              .map((r) => ({
                                value: r.id,
                                label: text(r.name),
                              })),
                          },
                        ]}
                        submitLabel="Grant role"
                        onSubmit={async (v) => {
                          await post("/access/users/" + user.id + "/roles", v);
                          await users.reload();
                        }}
                      />
                    )}
                    {list(user.roles).map((role) => (
                      <ActionButton
                        key={role.id}
                        danger
                        action={async () => {
                          await remove(
                            "/access/users/" + user.id + "/roles/" + role.id,
                          );
                          await users.reload();
                        }}
                      >
                        Remove {text(role.name)}
                      </ActionButton>
                    ))}
                  </>
                )}
              </>
            )}
          </Panel>
        ))
      )}
    </>
  );
}
export function RolePermissions() {
  const r = useResource<{ roles: Entity[] }>("/access/roles");
  return (
    <>
      <h1>Role permissions</h1>
      <Notice>
        The server enforces the approved baseline. Permissions can be reduced or
        restored within that baseline; changing your own role is blocked.
      </Notice>
      {r.error ? (
        <ErrorPanel error={r.error} onRetry={r.reload} />
      ) : r.status === "loading" ? (
        <Loading />
      ) : (
        r.data?.roles.map((role) => (
          <Panel key={role.id} title={text(role.name)}>
            <p>{text(role.scope)}</p>
            <DataForm
              fields={[
                {
                  name: "permissions",
                  label: "Permission codes",
                  type: "list",
                  help: "Comma-separated codes. The server rejects grants outside this role’s policy.",
                },
              ]}
              initial={{ permissions: role.permissions as string[] }}
              onSubmit={async (v) => {
                await put("/access/roles/" + role.id + "/permissions", {
                  permissions: v.permissions ?? [],
                });
                await r.reload();
              }}
            />
          </Panel>
        ))
      )}
    </>
  );
}
export function Questionnaires({ versionId }: { versionId?: string }) {
  const router = useRouter();
  if (versionId) return <QuestionnaireEditor id={versionId} />;
  return (
    <Collection
      path="/staff/questionnaires"
      property="questionnaires"
      title="Questionnaires"
      columns={[
        ["code", "Code"],
        ["title", "Title"],
      ]}
    >
      <Panel title="Create questionnaire">
        <DataForm
          fields={[
            field("code", "Code (uppercase letters, numbers, hyphens)"),
            field("title", "Title"),
            field("description", "Description", "textarea", false),
          ]}
          submitLabel="Create questionnaire"
          onSubmit={async (v) => {
            const q = await post<Entity>("/staff/questionnaires", v);
            router.push("/admin/questionnaires?version=" + text(q.versionId));
          }}
        />
      </Panel>
      <QuestionnaireVersions />
    </Collection>
  );
}
function QuestionnaireVersions() {
  const r = useResource<{ questionnaires: Entity[] }>(
      "/staff/questionnaires?limit=100",
    ),
    router = useRouter();
  if (r.error) return <ErrorPanel error={r.error} onRetry={r.reload} />;
  return (
    <>
      {r.data?.questionnaires.map((q) => (
        <Panel key={q.id} title={text(q.title)}>
          {list(q.questionnaireVersion_questionnaire).map((v) => (
            <p key={v.id}>
              <Link
                className={s.link}
                href={"/admin/questionnaires?version=" + v.id}
              >
                Version {text(v.version)} · {text(v.status)}
              </Link>
            </p>
          ))}
          <ActionButton
            action={async () => {
              const v = await post<Entity>(
                "/staff/questionnaires/" + q.id + "/versions",
                {
                  cloneFromId: list(q.questionnaireVersion_questionnaire)[0]
                    ?.id,
                },
              );
              router.push("/admin/questionnaires?version=" + v.id);
            }}
          >
            Create next version
          </ActionButton>
        </Panel>
      ))}
    </>
  );
}
function QuestionnaireEditor({ id }: { id: string }) {
  const r = useResource<Entity>("/staff/questionnaire-versions/" + id);
  if (r.status === "loading") return <Loading />;
  if (r.error) return <ErrorPanel error={r.error} onRetry={r.reload} />;
  if (!r.data) return null;
  return (
    <Definition
      key={id + ":" + r.data.revision}
      record={r.data}
      reload={r.reload}
    />
  );
}
function Definition({
  record: r,
  reload,
}: {
  record: Entity;
  reload: () => Promise<void>;
}) {
  const [questions, setQuestions] = useState<Values[]>(() =>
      list(r.question_version).map((q) => ({
        code: text(q.code),
        text: text(q.text),
        type: text(q.type),
        required: q.required === true,
        evidenceRequired: q.evidenceRequired === true,
        helpText: text(q.helpText) || null,
        format: text(q.format) || null,
        options: list(q.questionOption_question).map((o) => ({
          value: text(o.value),
          label: text(o.label),
        })),
      })),
    ),
    [edit, setEdit] = useState<number | null>(null);
  const fields: Field[] = [
    field("code", "Question code (uppercase, underscores allowed)"),
    field("text", "Question", "textarea"),
    choose("type", "Answer type", [
      "YES_NO",
      "SINGLE_CHOICE",
      "MULTIPLE_CHOICE",
      "SHORT_TEXT",
      "NUMBER",
      "LONG_TEXT",
      "FILE",
    ]),
    field("required", "Required answer", "checkbox", false),
    field("evidenceRequired", "Evidence required", "checkbox", false),
    field("helpText", "Help text", "textarea", false),
    {
      ...choose("format", "Short text format", ["DATE"], false),
      nullable: true,
    },
    {
      ...field("choices", "Choice labels, one per line", "textarea", false),
      help: "For single or multiple choice only. Labels become stored option values.",
    },
  ];
  return (
    <>
      <h1>
        {text(r.title)} · version {text(r.version)}
      </h1>
      <Panel>
        <RecordTable
          rows={questions.map((q, i) => ({ ...q, id: String(i) }))}
          columns={[
            ["code", "Code"],
            ["text", "Question"],
            ["type", "Answer type"],
            ["required", "Required"],
          ]}
        />
        {r.status === "DRAFT" &&
          questions.map((q, i) => (
            <div className={s.actions} key={text(q.code)}>
              <button
                className={s.button + " " + s.secondary}
                onClick={() => setEdit(i)}
              >
                Edit {text(q.code)}
              </button>
              <button
                className={s.button + " " + s.secondary}
                onClick={() =>
                  setQuestions((old) => old.filter((_, n) => n !== i))
                }
              >
                Remove
              </button>
            </div>
          ))}
      </Panel>
      {r.status === "DRAFT" ? (
        <>
          <Panel title={edit === null ? "Add question" : "Edit question"}>
            <DataForm
              key={String(edit)}
              fields={fields}
              initial={
                edit === null
                  ? {}
                  : {
                      ...questions[edit],
                      choices: ((questions[edit].options as Values[]) ?? [])
                        .map((o) => text(o.label))
                        .join("\n"),
                    }
              }
              submitLabel={edit === null ? "Add question" : "Update question"}
              onSubmit={async (v) => {
                const { choices, ...q } = v;
                const options = text(choices)
                  .split("\n")
                  .map((x) => x.trim())
                  .filter(Boolean)
                  .map((x) => ({ value: x, label: x }));
                const next = { ...q, options };
                setQuestions((old) =>
                  edit === null
                    ? [...old, next]
                    : old.map((x, i) => (i === edit ? next : x)),
                );
                setEdit(null);
              }}
            />
          </Panel>
          <Panel title="Save definition">
            <Notice>
              Save the complete definition before publishing. Published versions
              remain immutable.
            </Notice>
            <DataForm
              fields={[
                field("title", "Title"),
                {
                  ...field("description", "Description", "textarea", false),
                  nullable: true,
                },
                {
                  ...field("dueAt", "Due date", "datetime-local", false),
                  nullable: true,
                },
              ]}
              initial={asValues(r)}
              submitLabel="Save definition"
              onSubmit={async (v) => {
                await patch("/staff/questionnaire-versions/" + r.id, {
                  ...v,
                  questions,
                  expectedRevision: r.revision,
                });
                await reload();
              }}
            />
            <ActionButton
              action={async () => {
                await post(
                  "/staff/questionnaire-versions/" + r.id + "/publish",
                  { expectedRevision: r.revision },
                );
                await reload();
              }}
            >
              Publish saved version
            </ActionButton>
          </Panel>
        </>
      ) : r.status === "PUBLISHED" ? (
        <Panel title="Archive version">
          <DataForm
            fields={[]}
            submitLabel="Archive version"
            onSubmit={async (v) => {
              await post("/staff/questionnaire-versions/" + r.id + "/archive", {
                ...v,
                expectedRevision: r.revision,
              });
              await reload();
            }}
          />
        </Panel>
      ) : null}
    </>
  );
}
export function Amendments() {
  const r = useResource<{ amendments: Entity[] }>(
    "/staff/organization-amendments?limit=100",
  );
  return (
    <>
      <h1>Organization amendments</h1>
      {r.error ? (
        <ErrorPanel error={r.error} onRetry={r.reload} />
      ) : r.status === "loading" ? (
        <Loading />
      ) : (
        r.data?.amendments.map((a) => (
          <Panel key={a.id} title={a.id}>
            <Details
              data={a}
              fields={[
                ["reason", "Reason"],
                ["status", "Status"],
              ]}
            />
            <Details
              data={object(a.changes)}
              fields={Object.keys(object(a.changes)).map((k) => [
                k,
                k.replace(/([A-Z])/g, " $1"),
              ])}
            />
            {a.status === "SUBMITTED" && (
              <DataForm
                fields={[
                  choose("decision", "Decision", ["APPROVED", "REJECTED"]),
                  field("notes", "Decision notes", "textarea"),
                ]}
                submitLabel="Record decision"
                onSubmit={async (v) => {
                  await post(
                    "/staff/organization-amendments/" + a.id + "/decision",
                    v,
                  );
                  await r.reload();
                }}
              />
            )}
          </Panel>
        ))
      )}
    </>
  );
}
export function Enquiry({ id, staff }: { id: string; staff: boolean }) {
  const r = useResource<Entity>("/contact-enquiries/" + id),
    people = useResource<{ reviewers: Entity[] }>(
      staff ? "/staff/reviewers?permission=contact.manage" : null,
    );
  if (r.status === "loading") return <Loading />;
  if (r.error) return <ErrorPanel error={r.error} onRetry={r.reload} />;
  const e = r.data;
  if (!e) return null;
  return (
    <>
      <h1>Enquiry {text(e.reference)}</h1>
      <Panel>
        <Details
          data={e}
          fields={[
            ["name", "Name"],
            ["subject", "Subject"],
            ["message", "Message"],
            ["status", "Status"],
          ]}
        />
        {list(e.replies).map((reply) => (
          <p key={reply.id}>{text(reply.body)}</p>
        ))}
      </Panel>
      {staff && (
        <>
          <Panel title="Assign enquiry">
            {people.error ? (
              <ErrorPanel error={people.error} onRetry={people.reload} />
            ) : (
              <DataForm
                fields={[
                  {
                    name: "assignedToId",
                    label: "Handler",
                    type: "select",
                    required: true,
                    options: people.data?.reviewers.map((p) => ({
                      value: p.id,
                      label: text(p.name),
                    })),
                  },
                ]}
                submitLabel="Assign"
                onSubmit={async (v) => {
                  await post("/staff/contact-enquiries/" + id + "/assign", {
                    ...v,
                    expectedRevision: e.revision,
                  });
                  await r.reload();
                }}
              />
            )}
          </Panel>
          <Panel title="Respond">
            <DataForm
              fields={[field("body", "Response", "textarea")]}
              submitLabel="Send response"
              onSubmit={async (v) => {
                await post("/staff/contact-enquiries/" + id + "/responses", {
                  ...v,
                  expectedRevision: e.revision,
                });
                await r.reload();
              }}
            />
          </Panel>
          <Panel title="Close enquiry">
            <DataForm
              fields={[reason]}
              submitLabel="Close enquiry"
              onSubmit={async (v) => {
                await post("/staff/contact-enquiries/" + id + "/close", {
                  ...v,
                  expectedRevision: e.revision,
                });
                await r.reload();
              }}
            />
          </Panel>
        </>
      )}
    </>
  );
}
