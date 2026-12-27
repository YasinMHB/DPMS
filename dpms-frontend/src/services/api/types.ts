export type Portal = "citizens" | "organizations" | "admin";
export type Json =
  | string
  | number
  | boolean
  | null
  | Json[]
  | { [key: string]: Json | undefined };
export type Values = Record<string, Json | undefined>;
export interface Entity {
  id: string;
  reference?: string;
  status?: string;
  revision?: number;
  createdAt?: string;
  [key: string]: unknown;
}
export interface Me {
  user: {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    twoFactorEnabled: boolean;
  };
  roles: string[];
  permissions: string[];
  mfaEnrollmentRequired: boolean;
  mfaChallengeRequired: boolean;
  memberships: Array<{ organizationId: string; role: string }>;
}
export interface Organization extends Entity {
  name: string;
  registrationNumber: string | null;
  revision: number;
  status: string;
}
export interface Membership extends Entity {
  status: string;
  role: { name: string };
  organization: Organization;
  user?: { id: string; name: string; email: string };
  userId?: string;
}
export interface Access {
  organizationId: string;
  role: string;
  permissions: string[];
}
export interface DocumentDto {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: string;
  purpose: string | null;
  scanStatus: string;
  uploadedAt: string;
}
export interface InfoRequest extends Entity {
  subject: string;
  body: string;
  status: string;
  dueAt?: string | null;
  recipientId?: string | null;
  organizationId?: string | null;
  kind?: string;
  recordId?: string;
  responses?: Entity[];
  dpaRequestResponse_request?: Entity[];
}
export interface Registration extends Entity {
  reference: string;
  organizationId: string;
  status: string;
  revision: number;
  kind: string;
  draft: Values;
  documents: DocumentDto[];
  versions: Array<Entity & Values>;
  history: Entity[];
  requests: InfoRequest[];
  reviewerId: string | null;
}
export interface Complaint extends Entity {
  reference: string;
  status: string;
  revision: number;
  draft?: Values;
  case?: Values;
  organizationSummary?: string;
  documents?: DocumentDto[];
  history: Entity[];
  requests: InfoRequest[];
  responses: Entity[];
  decisions: Entity[];
  notes?: Entity[];
}
export interface Certificate extends Entity {
  certificateNumber: string;
  verificationReference?: string;
  organizationName: string | null;
  organizationRegistrationNumber: string | null;
  organizationId?: string;
  applicationId?: string;
  status: string;
  storedStatus?: string;
  revision?: number;
  issuedAt: string;
  expiresAt: string;
  history?: Entity[];
}
export type QuestionType =
  | "YES_NO"
  | "SINGLE_CHOICE"
  | "MULTIPLE_CHOICE"
  | "SHORT_TEXT"
  | "NUMBER"
  | "LONG_TEXT"
  | "FILE";
export interface Question {
  id: string;
  code: string;
  text: string;
  type: QuestionType;
  required: boolean;
  evidenceRequired: boolean;
  format?: string | null;
  helpText?: string | null;
  options?: Array<{ value: string; label: string }>;
  questionOption_question?: Array<{ value: string; label: string }>;
}
export interface Questionnaire extends Entity {
  title: string;
  version: number;
  status: string;
  revision: number;
  description?: string | null;
  dueAt?: string | null;
  question_version?: Question[];
  questionnaireVersion_questionnaire?: Questionnaire[];
}
export interface Answer {
  questionId: string;
  textValue?: string;
  numberValue?: string;
  booleanValue?: boolean;
  selectedValues?: string[];
  documentIds: string[];
}
export interface Compliance extends Entity {
  reference: string;
  organizationId: string;
  versionId: string;
  period: string;
  attempt: number;
  status: string;
  revision: number;
  draft?: { answers: Answer[] };
  questionnaire: {
    id: string;
    title: string;
    version: number;
    questions: Question[];
  };
  answers: Answer[];
  reviews: Entity[];
  history: Entity[];
  requests: InfoRequest[];
}
export interface CorrectiveAction extends Entity {
  reference: string;
  title: string;
  description: string;
  status: string;
  revision: number;
  dueAt: string;
  history: Entity[];
  reviewId: string;
  organizationId: string;
}
export interface Breach extends Entity {
  reference: string;
  organizationId: string;
  status: string;
  revision: number;
  draft?: Values;
  report?: Values;
  closureSummary?: string | null;
  assessments: Entity[];
  history: Entity[];
  requests: InfoRequest[];
}
export interface Invoice extends Entity {
  reference: string;
  organizationId: string;
  applicationId?: string;
  status: string;
  revision: number;
  currency: string;
  total: string;
  subtotal: string;
  tax: string;
  issuedAt: string | null;
  dueAt: string | null;
  settledAmount?: string;
  outstandingAmount?: string;
  items?: Array<{
    description: string;
    quantity: number;
    unitPrice: string;
    amount: string;
  }>;
  payments?: Entity[];
}
export interface Capabilities {
  paymentsEnabled: boolean;
  provider: string | null;
  currencies: string[];
  feePolicy: string;
}
export interface Notice {
  id: string;
  notificationId: string;
  type: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
  entityType: string | null;
  entityId: string | null;
}
export interface Inbox {
  notifications: Notice[];
  unreadCount: number;
  nextCursor: { before: string; beforeId: string } | null;
}
export interface Preference {
  type: string;
  channel: "EMAIL" | "SMS";
  enabled: boolean;
}
export interface Preferences {
  inAppEnabled: boolean;
  smsConfigured: boolean;
  preferences: Preference[];
}
export interface Reviewer {
  id: string;
  name: string;
}
export interface User extends Entity {
  name: string;
  email: string;
  status: string;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  roles: Array<{ id: string; name: string; scope: string }>;
}
export function object(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}
export function list(value: unknown): Entity[] {
  return Array.isArray(value)
    ? (value.filter((v) => v && typeof v === "object") as Entity[])
    : [];
}
export function text(value: unknown): string {
  return value === null || value === undefined
    ? ""
    : typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "boolean"
      ? String(value)
      : "";
}
