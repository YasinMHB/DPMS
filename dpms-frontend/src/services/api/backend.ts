import { get, post, patch, segment, query, upload, download } from "./client";
import type {
  Me,
  Membership,
  Access,
  Organization,
  Registration,
  Complaint,
  Certificate,
  Questionnaire,
  Compliance,
  CorrectiveAction,
  Breach,
  Invoice,
  Capabilities,
  Inbox,
  Preferences,
  Preference,
  Values,
  Answer,
  DocumentDto,
  Entity,
} from "./types";
const org = (id: string) => "/organizations/" + segment(id);
export const backend = {
  me: (signal?: AbortSignal) => get<Me>("/me", signal),
  memberships: () =>
    get<{ memberships: Membership[] }>("/organizations?limit=100"),
  access: (id: string) => get<Access>(org(id) + "/access"),
  organization: (id: string) => get<Organization>(org(id)),
  createOrganization: (data: Values) =>
    post<Organization>("/organizations", data),
  registration: (id: string) =>
    get<Registration>("/registrations/" + segment(id)),
  createRegistration: (id: string) =>
    post<Registration>(org(id) + "/registrations"),
  saveRegistration: (id: string, expectedRevision: number, data: Values) =>
    patch<Registration>("/registrations/" + segment(id) + "/draft", {
      expectedRevision,
      data,
      replace: true,
    }),
  submitRegistration: (id: string, expectedRevision: number) =>
    post<Registration>("/registrations/" + segment(id) + "/submit", {
      expectedRevision,
    }),
  complaint: (id: string) => get<Complaint>("/complaints/" + segment(id)),
  createComplaint: () => post<Complaint>("/complaints"),
  saveComplaint: (id: string, expectedRevision: number, draft: Values) =>
    patch<Complaint>("/complaints/" + segment(id) + "/draft", {
      expectedRevision,
      draft,
      replace: true,
    }),
  submitComplaint: (id: string, expectedRevision: number) =>
    post<Complaint>("/complaints/" + segment(id) + "/submit", {
      expectedRevision,
    }),
  certificate: (id: string) => get<Certificate>("/certificates/" + segment(id)),
  publicCertificate: (reference: string) =>
    get<Certificate>("/public/certificates/" + segment(reference.trim())),
  compliance: (id: string) =>
    get<Compliance>("/compliance-submissions/" + segment(id)),
  saveCompliance: (id: string, expectedRevision: number, answers: Answer[]) =>
    patch<Compliance>("/compliance-submissions/" + segment(id) + "/draft", {
      expectedRevision,
      answers,
    }),
  breach: (id: string) => get<Breach>("/breaches/" + segment(id)),
  saveBreach: (id: string, expectedRevision: number, draft: Values) =>
    patch<Breach>("/breaches/" + segment(id) + "/draft", {
      expectedRevision,
      draft,
      replace: true,
    }),
  corrective: (id: string) =>
    get<CorrectiveAction>("/corrective-actions/" + segment(id)),
  invoice: (id: string) => get<Invoice>("/invoices/" + segment(id)),
  capabilities: () => get<Capabilities>("/finance/capabilities"),
  notifications: (cursor?: { before: string; beforeId: string }) =>
    get<Inbox>(query("/notifications", { limit: 20, ...cursor })),
  preferences: () => get<Preferences>("/notification-preferences"),
  savePreferences: (preferences: Preference[]) =>
    patch<Preferences>("/notification-preferences", { preferences }),
  upload: (path: string, file: File, purpose: string) =>
    upload(path, file, purpose),
  download: (path: string, name: string) => download(path, name),
  createCompliance: (
    organizationId: string,
    versionId: string,
    period: string,
  ) =>
    post<Compliance>(org(organizationId) + "/compliance-submissions", {
      versionId,
      period,
    }),
  createBreach: (id: string) => post<Breach>(org(id) + "/breaches"),
  news: (page = 1) =>
    get<{ articles: Entity[] }>(query("/public/news", { page, limit: 20 })),
  policies: (page = 1) =>
    get<{ policies: Entity[] }>(
      query("/public/privacy-policies", { page, limit: 20 }),
    ),
  directory: (q = "", page = 1) =>
    get<{ organizations: Organization[] }>(
      query("/public/organizations", { q, page, limit: 20 }),
    ),
  questionnaire: (id: string) =>
    get<Questionnaire>("/staff/questionnaire-versions/" + segment(id)),
  documents: (path: string) => get<{ documents: DocumentDto[] }>(path),
};
