import {
  get,
  post,
  patch,
  remove,
  put,
  download,
  upload,
  ApiError,
} from "@/services/api/client";
import { backend } from "@/services/api/backend";
import { sessionChanged, refreshSession } from "@/services/api/session";
import {
  notice,
  words,
  text,
  object,
  list,
  readFields,
  scalarFields,
  normal,
  checks,
} from "./dom";
import { readDraft, readAnswers } from "./forms";
import {
  orgBase,
  kindOf,
  recordHref,
  documentPath,
  loadDocuments,
} from "./data";
import type { Context, DialogField } from "./types";
import type { Entity, Values, DocumentDto } from "@/services/api/types";
const reason: DialogField = {
  name: "reason",
  label: "Reason",
  type: "textarea",
  required: true,
};
export async function createInternalStaff(c: Context) {
  const result = await get<{ roles: Entity[] }>("/access/roles");
  const roles = result.roles.filter(r => r.scope === "GLOBAL" &&
    ["System Administrator", "Admin", "DPA Officer"].includes(text(r.name)));
  c.dialog({
    title: "Create staff account",
    fields: [
      { name: "name", label: "Full name", required: true },
      { name: "email", label: "Work email", type: "email", required: true },
      { name: "roleId", label: "Staff role", type: "select", required: true,
        options: roles.map(r => ({ value: r.id, label: text(r.name) })) },
      { name: "department", label: "Department", required: true },
    ],
    submit: "Create staff account",
    action: async values => {
      const account = await post<Entity & { invitationPrepared: boolean }>("/staff/users", values);
      await c.reload();
      notice(c.root, account.invitationPrepared
        ? "Staff account created. The user must verify their email, set a password and complete MFA."
        : "Staff account created. Email delivery needs attention.", !account.invitationPrepared);
    },
  });
}
const ack: DialogField = {
  name: "acknowledgeUnscanned",
  label:
    "I reviewed and acknowledge the development files marked LOCAL UNSCANNED.",
  type: "checkbox",
};
export async function saveDraft(c: Context) {
  if (!c.record) throw new ApiError(400, "SELECT_A_RECORD_FIRST");
  const kind = kindOf(c);
  if (kind === "compliance-submissions") {
    const saved = await patch<Entity>(
      "/compliance-submissions/" + c.record.id + "/draft",
      { expectedRevision: c.record.revision, answers: readAnswers(c.root) },
    );
    c.record = { ...c.record, ...saved };
  } else {
    const data = readDraft(c);
    const saved = await patch<Entity>(
      "/" + kind + "/" + c.record.id + "/draft",
      {
        expectedRevision: c.record.revision,
        ...(kind === "registrations"
          ? { data, replace: true }
          : { draft: data, replace: true }),
      },
    );
    c.record = { ...c.record, ...saved, draft: saved.draft ?? data };
  }
  notice(c.root, "Draft saved.");
}
export async function begin(c: Context, kind: string) {
  if (c.portal === "organizations" && !c.organization)
    throw new ApiError(403, "ORGANIZATION_MEMBERSHIP_REQUIRED");
  const result = await post<Entity>(
    kind === "complaints" ? "/complaints" : orgBase(c) + "/" + kind,
  );
  c.record = result;
  c.query.set("id", result.id);
  c.go(
    kind === "complaints"
      ? "/citizens/complaints/new/complainant"
      : kind === "registrations"
        ? "/organizations/registration/wizard/1"
        : "/organizations/breaches/report",
    { id: result.id },
  );
}
export async function submitComplaint(c: Context) {
  if (!c.record) throw new ApiError(400, "SELECT_A_RECORD_FIRST");
  const draft = object(c.record.draft);
  const missing: DialogField[] = [];
  if (draft.consentToProcess !== true)
    missing.push({
      name: "consentToProcess",
      label: "I consent to processing this complaint.",
      type: "checkbox",
      required: true,
    });
  if (draft.consentToShare === undefined)
    missing.push({
      name: "consentToShare",
      label:
        "I consent to sharing an appropriate summary with the organization (optional).",
      type: "checkbox",
    });
  if (draft.contactedOrganization && !draft.previousContactDetails)
    missing.push({
      name: "previousContactDetails",
      label: "When and how did you contact the organization?",
      type: "textarea",
      required: true,
    });
  const submit = async (v: Values) => {
    c.record = await patch<Entity>("/complaints/" + c.record!.id + "/draft", {
      expectedRevision: c.record!.revision,
      draft: { ...object(c.record!.draft), ...v, documentIds: c.selectedDocs },
      replace: true,
    });
    await post("/complaints/" + c.record.id + "/submit", {
      expectedRevision: c.record.revision,
    });
    c.go("/citizens/complaints/confirmation", { id: c.record.id });
  };
  if (missing.length)
    c.dialog({
      title: "Confirm complaint submission",
      fields: missing,
      submit: "Submit Complaint",
      action: submit,
    });
  else await submit({});
}
export async function formSubmit(c: Context, form: HTMLFormElement) {
  const fields = Array.from(
      form.querySelectorAll<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >("input,select,textarea"),
    ),
    scalar = fields.filter(
      (el) => !["checkbox", "radio", "file", "submit"].includes(el.type),
    ),
    values = () => scalar.map((el) => el.value.trim());
  if ((!c.portal && c.route === "contact") || c.route === "support") {
    const name = scalar
      .find((el) => el instanceof HTMLInputElement && el.type === "text")
      ?.value.trim();
    const email = scalar.find((el) => el.type === "email")?.value.trim();
    const phone = scalar.find((el) => el.type === "tel")?.value.trim();
    const subject =
      scalar.find((el) => el instanceof HTMLSelectElement)?.value ??
      scalar.find(
        (el) =>
          el instanceof HTMLInputElement && el.type === "text" && c.portal,
      )?.value;
    const message = scalar
      .find((el) => el instanceof HTMLTextAreaElement)
      ?.value.trim();
    const result = await post<Entity>(
      !c.portal ? "/public/contact-enquiries" : "/contact-enquiries",
      !c.portal
        ? { name, email, phone: phone || undefined, subject, message }
        : {
            subject: subject ?? name,
            message: message ?? email,
            phone: phone || undefined,
          },
    );
    notice(c.root, "Enquiry received. Reference: " + text(result.reference));
    return;
  }
  if (!c.portal && c.route === "verify-certificate") {
    const ref =
      c.root.querySelector<HTMLInputElement>("#cert-input")?.value ??
      values()[0];
    const result = await backend.publicCertificate(ref);
    c.go("/verify-certificate", { ref, state: result.status.toLowerCase() });
    return;
  }
  if (c.route.startsWith("setup")) {
    const v = values();
    if (
      /join/i.test(
        form.id + words(form.querySelector("button[type=submit]")),
      ) ||
      /join-existing/.test(c.query.get("state") ?? "")
    ) {
      await post("/organizations/join-requests", { registrationNumber: v[0] });
      notice(
        c.root,
        "Your membership request is pending administrator approval.",
      );
    } else {
      const org = await backend.createOrganization({
        name: v[0],
        registrationNumber: v[1],
        type: v[2],
      });
      await refreshSession();
      sessionChanged();
      c.go("/organizations/registration", { organization: org.id, id: "" });
    }
    return;
  }
  if (c.route === "breaches/report") {
    if (!c.record) {
      c.record = await backend.createBreach(c.organization!.id);
      c.query.set("id", c.record.id);
    }
    const [discoveredAt, count, summary, mitigationActions] = values();
    c.dialog({
      title: "Confirm breach data categories",
      fields: [
        {
          name: "dataCategories",
          label: "Categories of personal data affected (comma separated)",
          required: true,
        },
      ],
      submit: "Submit Breach Notification",
      action: async (v) => {
        const updated = await backend.saveBreach(
          c.record!.id,
          Number(c.record!.revision),
          {
            discoveredAt: new Date(discoveredAt).toISOString(),
            affectedIndividuals: count ? Number(count) : null,
            summary,
            mitigationActions,
            dataCategories: text(v.dataCategories)
              .split(",")
              .map((x) => x.trim())
              .filter(Boolean),
            documentIds: c.selectedDocs,
          },
        );
        await post("/breaches/" + updated.id + "/submit", {
          expectedRevision: updated.revision,
        });
        c.go("/organizations/breaches/report", {
          id: updated.id,
          state: "submitted",
        });
      },
    });
    return;
  }
  if (
    c.route === "settings/security" ||
    (c.route === "settings" && c.portal !== "admin")
  ) {
    const pass = fields.filter((el) => el.type === "password");
    if (pass.length >= 3) {
      if (pass[1].value !== pass[2].value)
        throw new ApiError(400, "PASSWORDS_DO_NOT_MATCH");
      await post("/auth/change-password", {
        currentPassword: pass[0].value,
        newPassword: pass[1].value,
        revokeOtherSessions: true,
      });
      notice(c.root, "Password updated.");
      return;
    }
  }
  if (c.route === "settings/profile" && c.organization) {
    const changes: Values = {};
    fields.forEach((el) => {
      if (el.name && el.value.trim()) changes[el.name] = el.value.trim();
    });
    const applications = await get<{ applications: Entity[] }>(
      orgBase(c) + "/registrations?limit=100",
    );
    if (
      c.organization.status === "REGISTERED" ||
      applications.applications.some((app) =>
        ["SUBMITTED", "UNDER_REVIEW", "APPROVED", "PENDING_FEE"].includes(
          text(app.status),
        ),
      )
    ) {
      c.dialog({
        title: "Request organization amendment",
        fields: [reason],
        submit: "Submit amendment",
        action: async (v) => {
          await post(orgBase(c) + "/amendments", {
            expectedRevision: c.organization!.revision,
            changes,
            reason: v.reason,
          });
          notice(c.root, "Amendment submitted for review.");
        },
      });
    } else {
      await patch(orgBase(c), {
        expectedRevision: c.organization.revision,
        changes,
      });
      notice(c.root, "Organization profile updated.");
    }
    return;
  }
  if (c.route === "settings/notifications" || form.id === "pref-form") {
    await preferences(c);
    return;
  }
  if (/respond|response/.test(c.route) || form.id === "resp-form") {
    await respond(
      c,
      scalar.find((el) => el instanceof HTMLTextAreaElement)?.value ??
        values()[0],
    );
    return;
  }
  if (c.portal === "admin" && c.route === "requests/new") {
    await staffRequest(c);
    return;
  }
  if (c.portal === "admin" && c.route === "users/new") {
    await createInternalStaff(c);
    return;
  }
  if (c.portal === "admin" && c.route === "compliance/builder") {
    await saveDefinition(c);
    return;
  }
  if (kindOf(c) === "compliance-submissions" && c.record) {
    await saveDraft(c);
    const fresh = await backend.compliance(c.record.id);
    await post("/compliance-submissions/" + fresh.id + "/submit", {
      expectedRevision: fresh.revision,
    });
    c.go("/organizations/compliance/questionnaire", {
      id: fresh.id,
      state: "submitted",
    });
    return;
  }
  throw new ApiError(400, "USE_THE_RELEVANT_WORKFLOW_ACTION");
}
export async function preferences(c: Context) {
  const previous = await backend.preferences();
  const inputs = Array.from(
    c.root.querySelectorAll<HTMLInputElement>("main input[type=checkbox]"),
  );
  const prefs = previous.preferences
    .filter((p) => p.channel === "EMAIL")
    .map((p, i) => ({
      ...p,
      enabled:
        inputs.find((el) => el.dataset.apiNoticeType === p.type)?.checked ??
        inputs[i]?.checked ??
        p.enabled,
    }));
  await backend.savePreferences(prefs);
  notice(
    c.root,
    "Communication preferences saved. SMS remains disabled until configured.",
  );
}
export async function respond(c: Context, body?: string) {
  if (!c.record) throw new ApiError(400, "SELECT_A_RECORD_FIRST");
  const requestId =
    c.query.get("request") ??
    list(c.record.requests).find((q) => q.status === "SENT")?.id;
  if (!requestId) throw new ApiError(409, "NO_OPEN_INFORMATION_REQUEST");
  const kind = c.query.get("kind") ?? kindOf(c);
  const send = async (v: Values) => {
    await post(
      (kind === "registrations"
        ? "/registration-requests/"
        : kind === "complaints"
          ? "/complaint-requests/"
          : "/regulatory-requests/") +
        requestId +
        "/responses",
      {
        body: v.body ?? body,
        documentIds: c.selectedDocs,
        ...(kind === "registrations"
          ? {}
          : { expectedRevision: c.record!.revision }),
      },
    );
    await c.reload();
  };
  if (!body)
    c.dialog({
      title: "Respond to information request",
      fields: [
        { name: "body", label: "Response", type: "textarea", required: true },
      ],
      submit: "Send response",
      action: send,
    });
  else await send({});
}
export async function uploadFile(c: Context, file: File, target?: HTMLElement) {
  const path = documentPath(c);
  if (!path) throw new ApiError(400, "SELECT_A_RECORD_FIRST");
  const kind = kindOf(c),
    label = words(
      target?.parentElement?.parentElement ?? target ?? null,
    ).toLowerCase(),
    question = target?.closest<HTMLElement>("[data-api-question]");
  const purpose =
    kind === "registrations"
      ? target &&
        Array.from(c.root.querySelectorAll<HTMLElement>("main button"))
          .filter((button) => /^Replace$/.test(words(button)))
          .indexOf(target) === 1
        ? "OPERATING_LICENSE"
        : "REGISTRATION_CERTIFICATE"
      : kind === "complaints"
        ? c.portal === "admin"
          ? "INVESTIGATION"
          : c.record?.status === "DRAFT"
            ? "COMPLAINT_EVIDENCE"
            : "COMPLAINT_RESPONSE"
        : kind === "compliance-submissions"
          ? c.record?.status === "DRAFT"
            ? "COMPLIANCE_EVIDENCE"
            : "REGULATORY_RESPONSE"
          : kind === "breaches"
            ? c.record?.status === "DRAFT"
              ? "BREACH_EVIDENCE"
              : "REGULATORY_RESPONSE"
            : "CORRECTIVE_EVIDENCE";
  const selectedBefore = [...c.selectedDocs];
  const doc = await upload(path, file, purpose);
  const old = target?.closest<HTMLElement>("[data-api-document]")?.dataset
    .apiDocument;
  if (old) c.selectedDocs = c.selectedDocs.filter((id) => id !== old);
  c.selectedDocs.push(doc.id);
  if (question) question.dataset.apiDocumentIds = JSON.stringify([doc.id]);
  await loadDocuments(c);
  c.selectedDocs = selectedBefore.filter((id) => id !== old);
  if (!c.selectedDocs.includes(doc.id)) c.selectedDocs.push(doc.id);
  notice(
    c.root,
    "Uploaded " +
      doc.fileName +
      " · " +
      doc.scanStatus +
      ". Save the draft or response to attach it.",
  );
  if (kind === "registrations" && c.record?.status === "DRAFT") {
    await saveDraft(c);
    notice(
      c.root,
      "Uploaded " + doc.fileName + " · " + doc.scanStatus + ". Draft saved.",
    );
  }
}
export async function downloadFile(c: Context, target: HTMLElement) {
  const id =
    target.closest<HTMLElement>("[data-api-document]")?.dataset.apiDocument ??
    target.dataset.apiDocument ??
    c.documents[0]?.id;
  const doc = c.documents.find((d) => d.id === id);
  if (!doc) throw new ApiError(404, "DOCUMENT_NOT_FOUND");
  await download(
    kindOf(c) === "registrations"
      ? "/documents/" + doc.id + "/content"
      : documentPath(c) + "/" + doc.id + "/content",
    doc.fileName,
  );
}
export async function staffAction(
  c: Context,
  label: string,
  target: HTMLElement,
) {
  if (c.route === "users/new" && /create staff account/i.test(label)) {
    await createInternalStaff(c);
    return true;
  }
  const kind = kindOf(c),
    record = c.record,
    id = record?.id,
    rev = record?.revision,
    root = "/staff/" + kind + "/" + id;
  if (
    kind === "registrations" &&
    record &&
    /^(verify|verified|flag|flagged)$/i.test(label)
  ) {
    const row = target.closest<HTMLElement>("[data-api-review-field]");
    const field =
      row?.dataset.apiReviewField ?? words(row?.querySelector("p") ?? null);
    if (!field) throw new ApiError(400, "SELECT_A_FIELD_FIRST");
    c.dialog({
      title: /flag/i.test(label) ? "Flag field" : "Verify field",
      fields: [
        {
          name: "notes",
          label: "Review reason",
          type: "textarea",
          required: true,
        },
      ],
      submit: "Save field review",
      action: async (values) => {
        await post(root + "/field-reviews", {
          expectedRevision: record.revision,
          field,
          status: /flag/i.test(label) ? "FLAGGED" : "VERIFIED",
          notes: values.notes,
        });
        await c.reload();
      },
    });
    return true;
  }
  if (
    c.route === "organizations/amendments" &&
    /approve|reject|decision/i.test(label)
  ) {
    const selected =
      target.closest<HTMLElement>("[data-api-id]")?.dataset.apiId ??
      c.query.get("id");
    if (!selected) throw new ApiError(400, "SELECT_AN_AMENDMENT_FIRST");
    c.dialog({
      title: "Organization amendment decision",
      fields: [
        {
          name: "notes",
          label: "Decision notes",
          type: "textarea",
          required: true,
        },
      ],
      submit: /reject/i.test(label) ? "Reject amendment" : "Approve amendment",
      action: async (v) => {
        await post("/staff/organization-amendments/" + selected + "/decision", {
          ...v,
          decision: /reject/i.test(label) ? "REJECTED" : "APPROVED",
        });
        await c.reload();
      },
    });
    return true;
  }
  if (
    kind === "compliance-submissions" &&
    record &&
    /create corrective/i.test(label)
  ) {
    const review = list(record.reviews)
      .filter(
        (r) =>
          r.decision === "CHANGES_REQUIRED" || r.decision === "UNDER_REVIEW",
      )
      .at(-1);
    if (!review)
      throw new ApiError(409, "RECORD_AN_ASSESSMENT_OR_REVIEW_FIRST");
    c.dialog({
      title: "Create corrective action",
      fields: [
        { name: "title", label: "Title", required: true },
        {
          name: "description",
          label: "Required correction",
          type: "textarea",
          required: true,
        },
        {
          name: "dueAt",
          label: "Deadline",
          type: "datetime-local",
          required: true,
        },
      ],
      submit: "Create corrective action",
      action: async (v) => {
        await post(
          "/staff/compliance-reviews/" + review.id + "/corrective-actions",
          v,
        );
        notice(c.root, "Corrective action created.");
      },
    });
    return true;
  }
  if (/assign|reassign/i.test(label) && record) {
    const permission =
      kind === "registrations"
        ? "registrations.review"
        : kind === "complaints"
          ? "complaints.review"
          : kind === "breaches"
            ? "breaches.review"
            : "compliance.review";
    const people = (
      await get<{ reviewers: Entity[] }>(
        "/staff/reviewers?permission=" +
          permission +
          "&organizationId=" +
          text(record.organizationId),
      )
    ).reviewers;
    c.dialog({
      title: "Assign reviewer",
      fields: [
        {
          name: kind === "complaints" ? "officerId" : "reviewerId",
          label: "Independent reviewer",
          type: "select",
          required: true,
          options: people.map((p) => ({ value: p.id, label: text(p.name) })),
        },
        ...(kind === "registrations" ? [] : [reason]),
      ],
      submit: "Assign",
      action: async (v) => {
        await post(root + "/assign", { ...v, expectedRevision: rev });
        await c.reload();
      },
    });
    return true;
  }
  if (/request.*(?:info|information)|send.*request/i.test(label) && record) {
    await staffRequest(c);
    return true;
  }
  if (
    kind === "registrations" &&
    record &&
    /approve|reject|return|proceed.*decision|confirm.*decision/i.test(label)
  ) {
    const decision = /reject/i.test(label)
      ? "REJECTED"
      : /return/i.test(label)
        ? "RETURNED"
        : "APPROVED";
    c.dialog({
      title:
        decision === "APPROVED"
          ? "Approve application"
          : decision === "REJECTED"
            ? "Reject application"
            : "Return application",
      fields: [
        ...(record.status === "SUBMITTED"
          ? [
              {
                name: "assignToMe",
                label: "Assign this application to me for independent review.",
                type: "checkbox" as const,
                required: true,
              },
            ]
          : []),
        {
          name: "notes",
          label: "Decision notes",
          type: "textarea",
          required: true,
        },
        {
          name: "documentsComplete",
          label: "I reviewed the required documents and they are complete.",
          type: "checkbox",
        },
        ack,
      ],
      submit: "Record decision",
      action: async (v) => {
        const { assignToMe, ...decisionData } = v;
        let currentRevision = rev;
        if (record.status === "SUBMITTED") {
          if (!assignToMe)
            throw new ApiError(409, "ASSIGNED_REVIEWER_REQUIRED");
          const assigned = await post<Entity>(root + "/assign", {
            expectedRevision: rev,
            reviewerId: c.me?.user.id,
          });
          currentRevision = assigned.revision;
        }
        const result = await post<Entity & { issuance?: { status: string; reason?: string } }>(root + "/decision", {
          expectedRevision: currentRevision,
          decision,
          ...decisionData,
        });
        if (result.issuance?.status === "PENDING") {
          notice(c.root, "Approval recorded. Certificate issuance is pending: " + (result.issuance.reason ?? "Review issuance requirements"), true);
          await c.reload();
          return;
        }
        c.go("/admin/applications/history", { id: id! });
      },
    });
    return true;
  }
  if (
    /certificate.*issuance|issue.*certificate|proceed to certificate/i.test(
      label,
    ) &&
    record
  ) {
    const appId =
      kind === "registrations" ? id : text(record.applicationId) || id;
    c.dialog({
      title: "Issue certificate",
      fields: [
        {
          name: "expiresAt",
          label: "Expiry date and time",
          type: "datetime-local",
          required: true,
        },
        reason,
      ],
      submit: "Issue certificate",
      action: async (v) => {
        const app = await backend.registration(appId!);
        const cert = await post<Entity>(
          "/staff/registrations/" + appId + "/issue-certificate",
          { ...v, expectedRevision: app.revision },
        );
        c.go("/admin/certificates/details", { id: cert.id });
      },
    });
    return true;
  }
  if (
    kind === "certificates" &&
    record &&
    /suspend|revoke|reinstate/i.test(label)
  ) {
    c.dialog({
      title: label,
      fields: [reason],
      submit: label,
      action: async (v) => {
        await post("/staff/certificates/" + id + "/status", {
          ...v,
          expectedRevision: rev,
          status: /revoke/i.test(label)
            ? "REVOKED"
            : /suspend/i.test(label)
              ? "SUSPENDED"
              : "ACTIVE",
        });
        await c.reload();
      },
    });
    return true;
  }
  if (kind === "complaints" && record) {
    if (/add.*note|save.*note/i.test(label)) {
      c.dialog({
        title: "Private investigation note",
        fields: [
          { name: "body", label: "Note", type: "textarea", required: true },
          {
            name: "occurredAt",
            label: "Occurred at",
            type: "datetime-local",
            required: true,
          },
        ],
        submit: "Save note",
        action: async (v) => {
          await post(root + "/notes", {
            ...v,
            documentIds: c.selectedDocs,
            expectedRevision: rev,
          });
          await c.reload();
        },
      });
      return true;
    }
    if (/resolve|reject|record.*decision/i.test(label)) {
      c.dialog({
        title: "Complaint decision",
        fields: [
          {
            name: "outcome",
            label: "Outcome",
            type: "textarea",
            required: true,
          },
          reason,
          { name: "remedies", label: "Remedies", type: "textarea" },
        ],
        submit: "Record decision",
        action: async (v) => {
          await post(root + "/decision", {
            ...v,
            expectedRevision: rev,
            decision: /reject/i.test(label) ? "REJECTED" : "RESOLVED",
          });
          await c.reload();
        },
      });
      return true;
    }
    if (/investigat|communicat|close.*case|close.*complaint/i.test(label)) {
      c.dialog({
        title: label,
        fields: [reason],
        submit: "Record action",
        action: async (v) => {
          await post(root + "/actions", {
            ...v,
            expectedRevision: rev,
            action: /investigat/i.test(label)
              ? "INVESTIGATE"
              : /communicat/i.test(label)
                ? "COMMUNICATE"
                : "CLOSE",
          });
          await c.reload();
        },
      });
      return true;
    }
    if (/share|disclos/i.test(label)) {
      c.dialog({
        title: "Share complaint summary",
        fields: [
          {
            name: "summary",
            label: "Summary for the organization",
            type: "textarea",
            required: true,
          },
        ],
        submit: "Share summary",
        action: async (v) => {
          await post(root + "/disclosure", { ...v, expectedRevision: rev });
          await c.reload();
        },
      });
      return true;
    }
  }
  if (
    kind === "compliance-submissions" &&
    record &&
    /approv|changes|review|assess/i.test(label)
  ) {
    c.dialog({
      title: "Compliance review",
      fields: [
        {
          name: "decision",
          label: "Decision",
          type: "select",
          required: true,
          options: [
            { value: "APPROVED", label: "Approved" },
            { value: "CHANGES_REQUIRED", label: "Changes required" },
          ],
        },
        {
          name: "findings",
          label: "Findings",
          type: "textarea",
          required: true,
        },
        ack,
      ],
      submit: "Record review",
      action: async (v) => {
        await post(root + "/reviews", { ...v, expectedRevision: rev });
        await c.reload();
      },
    });
    return true;
  }
  if (
    kind === "corrective-actions" &&
    record &&
    /verify|accept|return|close/i.test(label)
  ) {
    c.dialog({
      title: "Review corrective evidence",
      fields: [reason, ack],
      submit: "Record review",
      action: async (v) => {
        await post(root + "/review", {
          ...v,
          expectedRevision: rev,
          decision: /close/i.test(label)
            ? "CLOSE"
            : /return/i.test(label)
              ? "RETURN"
              : "ACCEPT",
        });
        await c.reload();
      },
    });
    return true;
  }
  if (kind === "breaches" && record && /assess|save|close/i.test(label)) {
    const closing = /close/i.test(label);
    c.dialog({
      title: closing ? "Close breach report" : "Record breach assessment",
      fields: closing
        ? [
            reason,
            {
              name: "organizationSummary",
              label: "Summary for organization",
              type: "textarea",
              required: true,
            },
            ack,
          ]
        : [
            {
              name: "severity",
              label: "Severity",
              type: "select",
              required: true,
              options: ["LOW", "MODERATE", "HIGH", "CRITICAL"].map((value) => ({
                value,
                label: value,
              })),
            },
            {
              name: "findings",
              label: "Private findings",
              type: "textarea",
              required: true,
            },
            {
              name: "organizationSummary",
              label: "Summary for organization",
              type: "textarea",
            },
            ack,
          ],
      submit: closing ? "Close report" : "Record assessment",
      action: async (v) => {
        await post(root + (closing ? "/close" : "/assessments"), {
          ...v,
          expectedRevision: rev,
        });
        await c.reload();
      },
    });
    return true;
  }
  if (
    c.route === "compliance/builder" &&
    /publish|save|new.*version|add.*question/i.test(label)
  ) {
    await builderAction(c, label);
    return true;
  }
  if (
    c.route.startsWith("users") &&
    /role|edit|manage|disable|lock|activ/i.test(label)
  ) {
    const userId =
      target.closest<HTMLElement>("[data-api-id]")?.dataset.apiId ??
      c.query.get("id");
    if (!userId) throw new ApiError(400, "SELECT_A_USER_FIRST");
    if (/disable|lock|activ/i.test(label)) {
      c.dialog({
        title: "Change account status",
        fields: [
          {
            name: "status",
            label: "Status",
            type: "select",
            required: true,
            options: ["ACTIVE", "LOCKED", "DISABLED"].map((value) => ({
              value,
              label: value,
            })),
          },
        ],
        submit: "Update status",
        action: async (v) => {
          await patch("/access/users/" + userId + "/status", v);
          await c.reload();
        },
      });
    } else {
      const roles = (
        await get<{ roles: Entity[] }>("/access/roles")
      ).roles.filter((r) => r.scope === "GLOBAL" && r.name !== "Citizen");
      c.dialog({
        title: "Grant staff role",
        fields: [
          {
            name: "roleId",
            label: "Global role",
            type: "select",
            required: true,
            options: roles.map((r) => ({ value: r.id, label: text(r.name) })),
          },
        ],
        submit: "Grant role",
        action: async (v) => {
          await post("/access/users/" + userId + "/roles", v);
          await c.reload();
        },
      });
    }
    return true;
  }
  if (c.route === "reports" && /export|download/i.test(label)) {
    c.dialog({
      title: "Export report",
      fields: [
        {
          name: "kind",
          label: "Report",
          type: "select",
          required: true,
          options: [
            "registrations",
            "certificates",
            "complaints",
            "compliance",
            "breaches",
            "finance",
            "organizations",
            "workload",
          ].map((value) => ({ value, label: value })),
        },
      ],
      submit: "Download CSV",
      action: async (v) =>
        download(
          "/staff/reports/" + text(v.kind) + "/exports",
          text(v.kind) + ".csv",
          {},
        ),
    });
    return true;
  }
  return false;
}
async function staffRequest(c: Context) {
  let record = c.record,
    kind = c.query.get("kind") ?? kindOf(c);
  const fields: DialogField[] = [
    { name: "subject", label: "Subject", required: true },
    {
      name: "body",
      label: "Information required",
      type: "textarea",
      required: true,
    },
    {
      name: "dueAt",
      label: "Response deadline",
      type: "datetime-local",
      required: true,
    },
  ];
  if (!record || !kind)
    throw new ApiError(400, "OPEN_THE_RELATED_CASE_BEFORE_SENDING_A_REQUEST");
  if (kind === "complaints")
    fields.push({
      name: "target",
      label: "Recipient",
      type: "select",
      required: true,
      options: [
        { value: "CITIZEN", label: "Citizen" },
        { value: "ORGANIZATION", label: "Organization" },
      ],
    });
  c.dialog({
    title: "Request further information",
    fields,
    submit: "Send request",
    action: async (v) => {
      const path =
        kind === "registrations" || kind === "complaints"
          ? "/staff/" + kind + "/" + record!.id + "/information-requests"
          : "/staff/regulatory/" +
            (kind === "compliance-submissions" ? "compliance" : kind) +
            "/" +
            record!.id +
            "/information-requests";
      await post(path, { ...v, expectedRevision: record!.revision });
      await c.reload();
    },
  });
}
export async function builderAction(c: Context, label: string) {
  if (!c.record) {
    c.dialog({
      title: "Create questionnaire",
      fields: [
        { name: "code", label: "Code", required: true },
        { name: "title", label: "Title", required: true },
      ],
      submit: "Create questionnaire",
      action: async (v) => {
        const result = await post<Entity>("/staff/questionnaires", v);
        c.go("/admin/compliance/builder", { version: text(result.versionId) });
      },
    });
    return;
  }
  if (/publish/i.test(label)) {
    await post("/staff/questionnaire-versions/" + c.record.id + "/publish", {
      expectedRevision: c.record.revision,
    });
    await c.reload();
    return;
  }
  if (/add.*question/i.test(label)) {
    c.dialog({
      title: "Add questionnaire question",
      fields: [
        { name: "code", label: "Question code", required: true },
        { name: "text", label: "Question", type: "textarea", required: true },
        {
          name: "type",
          label: "Answer type",
          type: "select",
          required: true,
          options: [
            "YES_NO",
            "SINGLE_CHOICE",
            "MULTIPLE_CHOICE",
            "SHORT_TEXT",
            "NUMBER",
            "LONG_TEXT",
            "FILE",
          ].map((value) => ({ value, label: value })),
        },
        {
          name: "options",
          label: "Choice labels (comma separated; choice questions only)",
        },
        { name: "required", label: "Required", type: "checkbox" },
      ],
      submit: "Save question",
      action: async (v) => {
        const questions = definitionQuestions(c);
        questions.push({
          code: v.code,
          text: v.text,
          type: v.type,
          required: v.required,
          evidenceRequired: false,
          options: text(v.options)
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean)
            .map((value) => ({ value, label: value })),
        });
        await patch("/staff/questionnaire-versions/" + c.record!.id, {
          expectedRevision: c.record!.revision,
          title: c.record!.title,
          description: c.record!.description,
          questions,
        });
        await c.reload();
      },
    });
    return;
  }
  await saveDefinition(c);
}
function definitionQuestions(c: Context): Values[] {
  return list(c.record?.question_version).map((q) => ({
    code: text(q.code),
    text: text(q.text),
    type: text(q.type),
    required: q.required === true,
    evidenceRequired: q.evidenceRequired === true,
    format: text(q.format) || null,
    helpText: text(q.helpText) || null,
    options: list(q.questionOption_question).map((o) => ({
      value: text(o.value),
      label: text(o.label),
    })),
  }));
}
async function saveDefinition(c: Context) {
  if (!c.record) {
    await builderAction(c, "create");
    return;
  }
  await patch("/staff/questionnaire-versions/" + c.record.id, {
    expectedRevision: c.record.revision,
    title:
      c.root.querySelector<HTMLInputElement>("main input[type=text]")?.value ||
      c.record.title,
    description: c.record.description,
    questions: definitionQuestions(c),
  });
  await c.reload();
}
