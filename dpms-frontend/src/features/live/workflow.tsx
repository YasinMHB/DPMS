"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useResource } from "@/services/api/resource";
import { post, patch, segment, query } from "@/services/api/client";
import { backend } from "@/services/api/backend";
import {
  list,
  object,
  text,
  type Entity,
  type Values,
  type InfoRequest,
  type Portal,
} from "@/services/api/types";
import {
  Panel,
  Loading,
  ErrorPanel,
  Details,
  History,
  DataForm,
  ActionButton,
  Badge,
  Notice,
  asValues,
  mergeDraft,
  s,
  type Field,
} from "./ui";
import { Files } from "./files";
import {
  registrationSteps,
  complaintSteps,
  breachFields,
  field,
  choose,
  reason,
  ack,
} from "./forms";
type Kind =
  | "registrations"
  | "complaints"
  | "breaches"
  | "compliance-submissions"
  | "corrective-actions";
const permissions: Record<Kind, string> = {
  registrations: "registrations.review",
  complaints: "complaints.review",
  breaches: "breaches.review",
  "compliance-submissions": "compliance.review",
  "corrective-actions": "compliance.review",
};
export function Workflow({
  kind,
  id,
  portal,
  canWrite = true,
}: {
  kind: Kind;
  id: string;
  portal: Portal;
  canWrite?: boolean;
}) {
  const r = useResource<Entity>("/" + kind + "/" + segment(id));
  if (r.status === "loading") return <Loading />;
  if (r.error) return <ErrorPanel error={r.error} onRetry={r.reload} />;
  if (!r.data) return null;
  return (
    <WorkflowRecord
      key={id + ":" + r.data.revision}
      record={r.data}
      kind={kind}
      portal={portal}
      reload={r.reload}
      canWrite={canWrite}
    />
  );
}
function WorkflowRecord({
  record: r,
  kind,
  portal,
  reload,
  canWrite,
}: {
  record: Entity;
  kind: Kind;
  portal: Portal;
  reload: () => Promise<void>;
  canWrite: boolean;
}) {
  const staff = portal === "admin",
    [step, setStep] = useState(0),
    draft = asValues(r.draft),
    [docs, setDocs] = useState<string[]>(
      Array.isArray(draft.documentIds) ? (draft.documentIds as string[]) : [],
    ),
    [working, setWorking] = useState<Values>(draft),
    [revision, setRevision] = useState(Number(r.revision));
  const editable =
    canWrite &&
    !staff &&
    (kind === "registrations"
      ? ["DRAFT", "RETURNED", "MORE_INFO_REQUIRED"].includes(text(r.status))
      : r.status === "DRAFT");
  const steps = kind === "registrations" ? registrationSteps : complaintSteps;
  const filePath =
    kind === "registrations" || kind === "complaints"
      ? "/" + kind + "/" + r.id + "/documents"
      : "/regulatory/" +
        (kind === "compliance-submissions" ? "compliance" : kind) +
        "/" +
        r.id +
        "/documents";
  const purposes =
    kind === "registrations"
      ? ["REGISTRATION_CERTIFICATE", "OPERATING_LICENSE", "OTHER"]
      : kind === "complaints"
        ? [
            staff
              ? "INVESTIGATION"
              : r.status === "DRAFT"
                ? "COMPLAINT_EVIDENCE"
                : "COMPLAINT_RESPONSE",
          ]
        : [
            kind === "corrective-actions"
              ? "CORRECTIVE_EVIDENCE"
              : r.status !== "DRAFT"
                ? "REGULATORY_RESPONSE"
                : kind === "breaches"
                  ? "BREACH_EVIDENCE"
                  : "COMPLIANCE_EVIDENCE",
          ];
  async function save(v: Values, fields: Field[]) {
    const data = { ...mergeDraft(working, v, fields), documentIds: docs };
    const result = await patch<Entity>("/" + kind + "/" + r.id + "/draft", {
      expectedRevision: revision,
      ...(kind === "registrations"
        ? { data, replace: true }
        : { draft: data, ...(kind === "complaints" ? { replace: true } : {}) }),
    });
    setWorking(data);
    setRevision(Number(result.revision));
    return Number(result.revision);
  }
  async function submit() {
    const savedRevision = await save({}, []);
    await post("/" + kind + "/" + r.id + "/submit", {
      expectedRevision: savedRevision,
    });
    await reload();
  }
  const snapshot =
    kind === "registrations"
      ? object(list(r.versions).at(-1) ?? r.draft)
      : object(r.case ?? r.report ?? r.draft);
  return (
    <>
      <div className={s.toolbar}>
        <div>
          <h1>{text(r.reference) || "Record details"}</h1>
          <Badge value={r.status} />
        </div>
        <ActionButton action={reload}>Reload record</ActionButton>
      </div>
      <Panel title="Overview">
        <Details
          data={r}
          fields={[
            ["kind", "Application type"],
            ["period", "Reporting period"],
            ["attempt", "Attempt"],
            ["submittedAt", "Submitted"],
            ["dueAt", "Due"],
            ["organizationSummary", "Shared summary"],
            ["closureSummary", "Closure summary"],
          ]}
        />
      </Panel>
      {editable && (kind === "registrations" || kind === "complaints") ? (
        <>
          <nav className={s.stepNav} aria-label="Form steps">
            {steps.map((item, i) => (
              <button
                key={item.title}
                className={s.button + " " + s.secondary}
                aria-current={step === i ? "step" : undefined}
                onClick={() => setStep(i)}
              >
                {i + 1}. {item.title}
              </button>
            ))}
          </nav>
          <Notice>
            Save this step before switching steps. Drafts are stored on the
            server. Submission checks the whole form.
          </Notice>
          <Panel title={steps[step].title}>
            {steps[step].fields.length > 0 ||
            (kind === "complaints" && step === 1) ? (
              <ComplaintAwareForm
                kind={kind}
                step={step}
                initial={working}
                fields={steps[step].fields}
                onSave={async (v, fields, intent) => {
                  await save(v, fields);
                  if (intent === "save")
                    setStep(Math.min(step + 1, steps.length - 1));
                }}
              />
            ) : step === steps.length - 1 ? (
              <>
                <Details
                  data={working}
                  fields={steps.flatMap((x) =>
                    x.fields.map((f) => [f.name, f.label] as [string, string]),
                  )}
                />
                <p>{docs.length} documents selected.</p>
                <div className={s.actions}>
                  <ActionButton action={submit}>Submit for review</ActionButton>
                </div>
              </>
            ) : (
              <p>
                Upload the required files below, select the files to include,
                then save your document selection.
              </p>
            )}
            {!steps[step].fields.length && step !== steps.length - 1 && (
              <ActionButton
                action={async () => {
                  await save({}, []);
                  setStep(step + 1);
                }}
              >
                Save and continue
              </ActionButton>
            )}
          </Panel>
        </>
      ) : !editable && kind !== "compliance-submissions" ? (
        <Panel
          title={
            kind === "complaints" && portal === "organizations"
              ? "Information shared by DPA"
              : "Submitted information"
          }
        >
          <Details
            data={snapshot}
            fields={(kind === "registrations"
              ? registrationSteps.flatMap((x) => x.fields)
              : kind === "complaints"
                ? complaintSteps.flatMap((x) => x.fields)
                : breachFields
            ).map((f) => [f.name, f.label])}
          />
        </Panel>
      ) : null}
      {kind === "breaches" && editable && (
        <Panel title="Breach report">
          <DataForm
            fields={breachFields}
            initial={working}
            draftLabel="Save draft"
            submitLabel="Save and submit"
            onSubmit={async (v, intent) => {
              await save(v, breachFields);
              if (intent === "save") {
                const result = await backend.breach(r.id);
                await post("/breaches/" + r.id + "/submit", {
                  expectedRevision: result.revision,
                });
                await reload();
              }
            }}
          />
        </Panel>
      )}
      {kind === "compliance-submissions" && (
        <ComplianceAnswers
          record={r}
          editable={editable}
          canRevise={!staff && canWrite}
          reload={reload}
        />
      )}
      {kind === "corrective-actions" && (
        <Corrective
          record={r}
          staff={staff}
          reload={reload}
          canWrite={canWrite}
        />
      )}
      {kind !== "corrective-actions" && (
        <Files
          path={filePath}
          purposes={purposes}
          editable={
            editable ||
            (canWrite &&
              !staff &&
              list(r.requests).some((x) => x.status === "SENT")) ||
            (canWrite &&
              staff &&
              kind === "complaints" &&
              [
                "UNDER_REVIEW",
                "INVESTIGATING",
                "AWAITING_INFORMATION",
              ].includes(text(r.status)))
          }
          registration={kind === "registrations"}
          selected={docs}
          onSelect={canWrite ? setDocs : undefined}
          staff={staff}
        />
      )}
      {kind === "registrations" &&
        !editable &&
        list(r.versions).map((version) => (
          <Panel
            key={version.id}
            title={"Submitted version " + text(version.version)}
          >
            <Details
              data={version}
              fields={registrationSteps.flatMap((step) =>
                step.fields.map((f) => [f.name, f.label] as [string, string]),
              )}
            />
            <ReviewHistory
              rows={list(version.applicationReview_version)}
              title="Review decisions"
            />
          </Panel>
        ))}
      <Requests
        rows={list(r.requests) as InfoRequest[]}
        kind={kind}
        revision={revision}
        docs={docs}
        staff={staff}
        canWrite={canWrite}
        reload={reload}
      />
      {staff && canWrite && (
        <StaffReview kind={kind} record={r} docs={docs} reload={reload} />
      )}
      {kind === "compliance-submissions" && (
        <ReviewHistory rows={list(r.reviews)} title="Reviews" />
      )}
      {kind === "breaches" && (
        <ReviewHistory rows={list(r.assessments)} title="Assessments" />
      )}
      {kind === "complaints" && (
        <>
          <ReviewHistory rows={list(r.decisions)} title="Decisions" />
          {staff && (
            <ReviewHistory
              rows={list(r.notes)}
              title="Private investigation notes"
            />
          )}
        </>
      )}
      <History rows={list(r.history)} />
    </>
  );
}
function ComplaintAwareForm({
  kind,
  step,
  fields: baseFields,
  initial,
  onSave,
}: {
  kind: Kind;
  step: number;
  fields: Field[];
  initial: Values;
  onSave: (
    v: Values,
    fields: Field[],
    intent: "save" | "draft",
  ) => Promise<void>;
}) {
  const categories = useResource<{ categories: Entity[] }>(
      kind === "complaints" && step === 1 ? "/complaint-categories" : null,
    ),
    directory = useResource<{ organizations: Entity[] }>(
      kind === "complaints" && step === 1
        ? "/public/organizations?limit=100"
        : null,
    );
  let fields = baseFields;
  if (kind === "complaints" && step === 1) {
    if (categories.error)
      return (
        <ErrorPanel error={categories.error} onRetry={categories.reload} />
      );
    if (categories.status === "loading") return <Loading />;
    fields = [
      {
        name: "categoryId",
        label: "Complaint category",
        type: "select",
        required: true,
        options: categories.data?.categories.map((c) => ({
          value: c.id,
          label: text(c.name),
        })),
      },
      {
        name: "organizationId",
        label: "Registered organization (optional)",
        type: "select",
        nullable: true,
        options: directory.data?.organizations.map((o) => ({
          value: o.id,
          label: text(o.name),
        })),
        help: "If unavailable, leave this blank and enter the organization’s name.",
      },
      ...fields,
    ];
  }
  return (
    <DataForm
      key={kind + ":" + step}
      fields={fields}
      initial={initial}
      draftLabel="Save draft"
      submitLabel="Save and continue"
      onSubmit={(v, intent) => onSave(v, fields, intent)}
    />
  );
}
export function Requests({
  rows,
  kind,
  revision,
  docs,
  staff,
  canWrite,
  reload,
}: {
  rows: InfoRequest[];
  kind: Kind;
  revision: number;
  docs: string[];
  staff: boolean;
  canWrite: boolean;
  reload: () => Promise<void>;
}) {
  return (
    <>
      {rows.map((q) => (
        <Panel key={q.id} title={q.subject}>
          <Badge value={q.status} />
          <p style={{ whiteSpace: "pre-wrap" }}>{q.body}</p>
          <p className={s.muted}>Due: {q.dueAt ?? "Not specified"}</p>
          <ReviewHistory
            rows={list(q.responses ?? q.dpaRequestResponse_request)}
            title="Replies"
          />
          {canWrite && !staff && q.status === "SENT" && (
            <DataForm
              fields={[field("body", "Your response", "textarea")]}
              submitLabel="Send response"
              onSubmit={async (v) => {
                await post(
                  (kind === "registrations"
                    ? "/registration-requests/"
                    : kind === "complaints"
                      ? "/complaint-requests/"
                      : "/regulatory-requests/") +
                    q.id +
                    "/responses",
                  {
                    ...v,
                    documentIds: docs,
                    ...(kind === "registrations"
                      ? {}
                      : { expectedRevision: revision }),
                  },
                );
                await reload();
              }}
            />
          )}
          {staff &&
            canWrite &&
            q.status === "SENT" &&
            kind !== "registrations" && (
              <DataForm
                fields={[reason]}
                submitLabel="Cancel request"
                onSubmit={async (v) => {
                  await post(
                    "/staff/" +
                      (kind === "complaints" ? "complaint" : "regulatory") +
                      "-requests/" +
                      q.id +
                      "/cancel",
                    { ...v, expectedRevision: revision },
                  );
                  await reload();
                }}
              />
            )}
        </Panel>
      ))}
    </>
  );
}
export function ReviewHistory({
  rows,
  title,
}: {
  rows: Entity[];
  title: string;
}) {
  if (!rows.length) return null;
  return (
    <Panel title={title}>
      {rows.map((row, i) => (
        <article key={row.id ?? i}>
          <Details
            data={row}
            fields={[
              ["version", "Version"],
              ["decision", "Decision"],
              ["severity", "Severity"],
              ["findings", "Findings"],
              ["notes", "Notes"],
              ["score", "Score"],
              ["body", "Response / note"],
              ["outcome", "Outcome"],
              ["reason", "Reason"],
              ["remedies", "Remedies"],
              ["organizationSummary", "Shared summary"],
              ["recommendations", "Recommendations"],
              ["reviewedAt", "Reviewed"],
              ["createdAt", "Created"],
            ]}
          />
        </article>
      ))}
    </Panel>
  );
}
function StaffReview({
  kind,
  record: r,
  docs,
  reload,
}: {
  kind: Kind;
  record: Entity;
  docs: string[];
  reload: () => Promise<void>;
}) {
  const people = useResource<{ reviewers: Entity[] }>(
    query("/staff/reviewers", {
      permission: permissions[kind],
      organizationId: text(r.organizationId) || undefined,
    }),
  );
  const root = "/staff/" + kind + "/" + r.id;
  const submit = (path: string) => (v: Values) =>
    post(path, { ...v, expectedRevision: r.revision }).then(() => reload());
  return (
    <>
      <Panel title="Assign reviewer">
        {people.error ? (
          <ErrorPanel error={people.error} onRetry={people.reload} />
        ) : (
          <DataForm
            fields={[
              {
                name: kind === "complaints" ? "officerId" : "reviewerId",
                label: "Independent reviewer",
                type: "select",
                required: true,
                options: people.data?.reviewers.map((p) => ({
                  value: p.id,
                  label: text(p.name),
                })),
              },
              ...(kind === "registrations" ? [] : [reason]),
            ]}
            onSubmit={submit(root + "/assign")}
            submitLabel="Assign reviewer"
          />
        )}
      </Panel>
      {kind !== "corrective-actions" && (
        <Panel title="Request further information">
          <DataForm
            fields={[
              field("subject", "Subject"),
              field("body", "Information required", "textarea"),
              field(
                "dueAt",
                "Response deadline",
                "datetime-local",
                kind !== "registrations",
              ),
              ...(kind === "complaints"
                ? [
                    choose("target", "Request recipient", [
                      "CITIZEN",
                      "ORGANIZATION",
                    ]),
                  ]
                : []),
            ]}
            submitLabel="Send request"
            onSubmit={submit(
              kind === "registrations" || kind === "complaints"
                ? root + "/information-requests"
                : "/staff/regulatory/" +
                    (kind === "compliance-submissions" ? "compliance" : kind) +
                    "/" +
                    r.id +
                    "/information-requests",
            )}
          />
        </Panel>
      )}
      {kind === "registrations" && (
        <Panel title="Application decision">
          <DataForm
            fields={[
              choose("decision", "Decision", [
                "APPROVED",
                "REJECTED",
                "RETURNED",
              ]),
              field("notes", "Decision notes", "textarea"),
              field(
                "documentsComplete",
                "The required documents are complete",
                "checkbox",
                false,
              ),
              ack,
            ]}
            submitLabel="Record decision"
            onSubmit={submit(root + "/decision")}
          />
          <Link
            className={s.link}
            href={"/admin/certificates/decision?id=" + r.id}
          >
            Check certificate eligibility
          </Link>
        </Panel>
      )}
      {kind === "complaints" && (
        <>
          <Panel title="Investigation action">
            <DataForm
              fields={[
                choose("action", "Action", [
                  "INVESTIGATE",
                  "COMMUNICATE",
                  "CLOSE",
                ]),
                reason,
              ]}
              submitLabel="Record action"
              onSubmit={submit(root + "/actions")}
            />
          </Panel>
          <Panel title="Private investigation note">
            <DataForm
              fields={[
                field("body", "Note", "textarea"),
                field("occurredAt", "Occurred at", "datetime-local"),
              ]}
              submitLabel="Save private note"
              onSubmit={(v) =>
                submit(root + "/notes")({ ...v, documentIds: docs })
              }
            />
          </Panel>
          <Panel title="Share summary with organization">
            <p>Sharing requires the citizen’s recorded consent.</p>
            <DataForm
              fields={[
                field("summary", "Summary for organization", "textarea"),
              ]}
              submitLabel="Share summary"
              onSubmit={submit(root + "/disclosure")}
            />
          </Panel>
          <Panel title="Complaint decision">
            <DataForm
              fields={[
                choose("decision", "Decision", ["RESOLVED", "REJECTED"]),
                field("outcome", "Outcome", "textarea"),
                reason,
                field("remedies", "Remedies", "textarea", false),
              ]}
              submitLabel="Record decision"
              onSubmit={submit(root + "/decision")}
            />
          </Panel>
        </>
      )}
      {kind === "compliance-submissions" && (
        <>
          <Panel title="Compliance assessment">
            <DataForm
              fields={[
                field("findings", "Assessment findings", "textarea"),
                {
                  ...field("score", "Score (0–100)", "number", false),
                  decimal: true,
                  min: 0,
                  max: 100,
                  step: "0.01",
                },
                ack,
              ]}
              submitLabel="Record assessment"
              onSubmit={submit(root + "/assessments")}
            />
          </Panel>
          <Panel title="Compliance review decision">
            <DataForm
              fields={[
                choose("decision", "Decision", [
                  "APPROVED",
                  "CHANGES_REQUIRED",
                ]),
                field("findings", "Findings", "textarea"),
                {
                  ...field("score", "Score (0–100)", "number", false),
                  decimal: true,
                  min: 0,
                  max: 100,
                  step: "0.01",
                },
                ack,
              ]}
              submitLabel="Record review"
              onSubmit={submit(root + "/reviews")}
            />
          </Panel>
          {list(r.reviews)
            .filter(
              (x) =>
                x.decision === "CHANGES_REQUIRED" ||
                x.decision === "UNDER_REVIEW",
            )
            .map((review) => (
              <Panel
                key={review.id}
                title={
                  "Create corrective action · review " + text(review.version)
                }
              >
                <DataForm
                  fields={[
                    field("title", "Title"),
                    field("description", "Required correction", "textarea"),
                    field("dueAt", "Due date", "datetime-local"),
                  ]}
                  submitLabel="Create action"
                  onSubmit={async (v) => {
                    await post(
                      "/staff/compliance-reviews/" +
                        review.id +
                        "/corrective-actions",
                      v,
                    );
                    await reload();
                  }}
                />
              </Panel>
            ))}
        </>
      )}
      {kind === "breaches" && (
        <>
          <Panel title="Breach assessment">
            <DataForm
              fields={[
                choose("severity", "Severity", [
                  "LOW",
                  "MODERATE",
                  "HIGH",
                  "CRITICAL",
                ]),
                field("findings", "Private findings", "textarea"),
                field("recommendations", "Recommendations", "textarea", false),
                field(
                  "organizationSummary",
                  "Summary to share with organization",
                  "textarea",
                  false,
                ),
                ack,
              ]}
              submitLabel="Record assessment"
              onSubmit={submit(root + "/assessments")}
            />
          </Panel>
          <Panel title="Close breach">
            <DataForm
              fields={[
                reason,
                field(
                  "organizationSummary",
                  "Closure summary for organization",
                  "textarea",
                ),
                ack,
              ]}
              submitLabel="Close report"
              onSubmit={submit(root + "/close")}
            />
          </Panel>
        </>
      )}
    </>
  );
}
function ComplianceAnswers({
  record: r,
  editable,
  canRevise,
  reload,
}: {
  record: Entity;
  editable: boolean;
  canRevise: boolean;
  reload: () => Promise<void>;
}) {
  const router = useRouter();
  const questions = list(object(r.questionnaire).questions),
    initial = list(object(r.draft).answers ?? r.answers);
  const [answers, setAnswers] = useState<Record<string, Values>>(() =>
      Object.fromEntries(initial.map((a) => [text(a.questionId), asValues(a)])),
    ),
    [error, setError] = useState<unknown>(null),
    [busy, setBusy] = useState(false);
  const set = (id: string, v: Values) =>
    setAnswers((old) => ({
      ...old,
      [id]: { questionId: id, documentIds: [], ...old[id], ...v },
    }));
  async function save(submit: boolean) {
    setBusy(true);
    setError(null);
    try {
      const payload = Object.values(answers)
        .filter(
          (a) =>
            (a.booleanValue !== undefined && a.booleanValue !== null) ||
            !!text(a.textValue) ||
            !!text(a.numberValue) ||
            (Array.isArray(a.selectedValues) && a.selectedValues.length > 0) ||
            (Array.isArray(a.documentIds) && a.documentIds.length > 0),
        )
        .map((a) =>
          Object.fromEntries(
            Object.entries(a).filter(
              ([k, v]) =>
                [
                  "questionId",
                  "textValue",
                  "numberValue",
                  "booleanValue",
                  "selectedValues",
                  "documentIds",
                ].includes(k) &&
                v !== null &&
                v !== undefined &&
                v !== "",
            ),
          ),
        );
      const updated = await patch<Entity>(
        "/compliance-submissions/" + r.id + "/draft",
        { expectedRevision: r.revision, answers: payload },
      );
      if (submit)
        await post("/compliance-submissions/" + r.id + "/submit", {
          expectedRevision: updated.revision,
        });
      await reload();
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Panel title={text(object(r.questionnaire).title) || "Questionnaire"}>
      {questions.map((q) => {
        const id = q.id,
          a = answers[id] ?? {},
          options = list(q.options);
        return (
          <fieldset disabled={!editable || busy} key={id} className={s.panel}>
            <legend>
              {text(q.text)}
              {q.required ? " *" : ""}
            </legend>
            {text(q.helpText) && <p>{text(q.helpText)}</p>}
            {q.type === "YES_NO" ? (
              <select
                aria-label={text(q.text)}
                value={
                  a.booleanValue === undefined ? "" : String(a.booleanValue)
                }
                onChange={(e) => {
                  if (e.target.value === "") {
                    setAnswers((old) => {
                      const next = { ...old };
                      delete next[id];
                      return next;
                    });
                  } else set(id, { booleanValue: e.target.value === "true" });
                }}
              >
                <option value="">Select…</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            ) : q.type === "SINGLE_CHOICE" || q.type === "MULTIPLE_CHOICE" ? (
              <div>
                {options.map((o) => (
                  <label className={s.checkbox} key={text(o.value)}>
                    <input
                      type={q.type === "SINGLE_CHOICE" ? "radio" : "checkbox"}
                      name={id}
                      checked={
                        Array.isArray(a.selectedValues) &&
                        a.selectedValues.includes(text(o.value))
                      }
                      onChange={(e) =>
                        set(id, {
                          selectedValues:
                            q.type === "SINGLE_CHOICE"
                              ? [text(o.value)]
                              : e.target.checked
                                ? [
                                    ...((a.selectedValues as string[]) ?? []),
                                    text(o.value),
                                  ]
                                : ((a.selectedValues as string[]) ?? []).filter(
                                    (v) => v !== o.value,
                                  ),
                        })
                      }
                    />
                    {text(o.label)}
                  </label>
                ))}
              </div>
            ) : q.type !== "FILE" ? (
              <label className={s.field}>
                <span className={s.srOnly}>{text(q.text)}</span>
                {q.type === "LONG_TEXT" ? (
                  <textarea
                    value={text(a.textValue)}
                    onChange={(e) => set(id, { textValue: e.target.value })}
                  />
                ) : (
                  <input
                    type={
                      q.type === "NUMBER"
                        ? "number"
                        : q.format === "DATE"
                          ? "date"
                          : "text"
                    }
                    step={q.type === "NUMBER" ? "0.0001" : undefined}
                    value={text(
                      q.type === "NUMBER" ? a.numberValue : a.textValue,
                    )}
                    onChange={(e) =>
                      set(id, {
                        [q.type === "NUMBER" ? "numberValue" : "textValue"]:
                          e.target.value,
                      })
                    }
                  />
                )}
              </label>
            ) : null}
            {(q.type === "FILE" || q.evidenceRequired === true) && (
              <Files
                path={"/regulatory/compliance/" + r.id + "/documents"}
                purposes={["COMPLIANCE_EVIDENCE"]}
                editable={editable}
                selected={(a.documentIds as string[]) ?? []}
                onSelect={
                  editable ? (ids) => set(id, { documentIds: ids }) : undefined
                }
              />
            )}
          </fieldset>
        );
      })}
      {error !== null && <ErrorPanel error={error} />}{" "}
      {editable && (
        <div className={s.actions}>
          <button
            className={s.button + " " + s.secondary}
            disabled={busy}
            onClick={() => save(false)}
          >
            Save answers
          </button>
          <button
            className={s.button}
            disabled={busy}
            onClick={() => save(true)}
          >
            Save and submit
          </button>
        </div>
      )}
      {canRevise && r.status === "CHANGES_REQUIRED" && (
        <ActionButton
          action={async () => {
            const next = await post<Entity>(
              "/compliance-submissions/" + r.id + "/revisions",
              {
                expectedRevision: r.revision,
              },
            );
            router.push(
              "/organizations/compliance?id=" +
                next.id +
                "&organization=" +
                text(r.organizationId),
            );
          }}
        >
          Create revised attempt
        </ActionButton>
      )}
    </Panel>
  );
}
function Corrective({
  record: r,
  staff,
  reload,
  canWrite,
}: {
  record: Entity;
  staff: boolean;
  reload: () => Promise<void>;
  canWrite: boolean;
}) {
  const [docs, setDocs] = useState<string[]>([]);
  return (
    <>
      <Panel title={text(r.title)}>
        <p>{text(r.description)}</p>
        {canWrite && (
          <>
            <Files
              path={"/regulatory/corrective-actions/" + r.id + "/documents"}
              purposes={["CORRECTIVE_EVIDENCE"]}
              editable={
                !staff && ["OPEN", "IN_PROGRESS"].includes(text(r.status))
              }
              staff={staff}
              selected={docs}
              onSelect={!staff ? setDocs : undefined}
            />
            <DataForm
              fields={
                staff
                  ? [
                      choose("decision", "Decision", [
                        "ACCEPT",
                        "RETURN",
                        "CLOSE",
                      ]),
                      reason,
                      ack,
                    ]
                  : [
                      choose("action", "Action", ["START", "SUBMIT_EVIDENCE"]),
                      reason,
                    ]
              }
              submitLabel={staff ? "Record review" : "Submit evidence"}
              onSubmit={async (v) => {
                await post(
                  (staff ? "/staff" : "") +
                    "/corrective-actions/" +
                    r.id +
                    (staff ? "/review" : "/progress"),
                  {
                    ...v,
                    expectedRevision: r.revision,
                    ...(staff ? {} : { documentIds: docs }),
                  },
                );
                await reload();
              }}
            />
          </>
        )}
      </Panel>
      <ReviewHistory
        rows={list(r.progress ?? r.events)}
        title="Progress history"
      />
    </>
  );
}
