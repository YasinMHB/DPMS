/** Maintainer tool: rebuild schema + inventory + field dictionary from the reviewed model catalogue.
 * Edit catalogue fields/relations here, run bun scripts/build-schema.ts, then review the diff.
 * Never runs migrations or connects to PostgreSQL. */
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
type Model = { name: string; purpose: string; portal: string; source: string; fields: string[]; relations: string[]; constraints: string[] };
const models: Model[] = [];
const enums: Record<string, string[]> = {
  AccountStatus: ["ACTIVE", "PENDING_VERIFICATION", "LOCKED", "DISABLED"],
  OrganizationStatus: ["PENDING_APPROVAL", "REGISTERED", "RETURNED", "REJECTED", "SUSPENDED"],
  MembershipStatus: ["PENDING", "ACTIVE", "SUSPENDED"],
  InvitationStatus: ["PENDING", "ACCEPTED", "REVOKED", "EXPIRED"],
  ApplicationKind: ["INITIAL", "RENEWAL"],
  ApplicationStatus: ["DRAFT", "SUBMITTED", "UNDER_REVIEW", "MORE_INFO_REQUIRED", "RETURNED", "APPROVED", "REJECTED", "PENDING_FEE", "ISSUED"],
  CertificateStatus: ["ACTIVE", "SUSPENDED", "REVOKED", "SUPERSEDED"],
  ComplaintStatus: ["DRAFT", "SUBMITTED", "UNDER_REVIEW", "AWAITING_INFORMATION", "INVESTIGATING", "RESOLVED", "OUTCOME_COMMUNICATED", "CLOSED", "REJECTED"],
  ComplianceStatus: ["DRAFT", "SUBMITTED", "UNDER_REVIEW", "CHANGES_REQUIRED", "APPROVED"],
  BreachReportStatus: ["DRAFT", "SUBMITTED", "UNDER_ASSESSMENT", "FOLLOW_UP_REQUIRED", "CLOSED"],
  InvoiceStatus: ["DRAFT", "ISSUED", "PARTIALLY_PAID", "PAID", "OVERDUE", "VOID"],
  PaymentStatus: ["PENDING", "PROCESSING", "SUCCEEDED", "FAILED", "REFUNDED"],
  RequestStatus: ["DRAFT", "SENT", "RESPONDED", "CLOSED", "CANCELLED"],
  CorrectiveActionStatus: ["OPEN", "IN_PROGRESS", "EVIDENCE_SUBMITTED", "VERIFIED", "CLOSED"],
  PublicationStatus: ["DRAFT", "PUBLISHED", "ARCHIVED"],
  ContactStatus: ["NEW", "ASSIGNED", "RESPONDED", "CLOSED"],
  DeliveryStatus: ["QUEUED", "SENT", "DELIVERED", "FAILED"],
  Channel: ["IN_APP", "EMAIL", "SMS", "PHONE"],
  QuestionType: ["YES_NO", "SINGLE_CHOICE", "MULTIPLE_CHOICE", "SHORT_TEXT", "NUMBER", "LONG_TEXT", "FILE"],
  DataProtectionRole: ["CONTROLLER", "PROCESSOR", "BOTH"],
  NotificationType: ["REGISTRATION", "CERTIFICATE", "COMPLAINT", "COMPLIANCE", "BREACH", "PAYMENT", "REQUEST", "ACCOUNT", "GENERAL"],
};
const id = "id String @id @default(uuid()) @db.Uuid";
const timestamps = ["createdAt DateTime @default(now()) @db.Timestamptz(3)", "updatedAt DateTime @updatedAt @db.Timestamptz(3)"];
const authNames = new Set(["User", "Session", "Account", "Verification", "TwoFactor"]);
function model(name: string, purpose: string, portal: string, source: string, fields: string[], constraints: string[] = [], mutable = true) {
  models.push({ name, purpose, portal, source, fields: [authNames.has(name) ? "id String @id" : id, ...fields, ...(mutable ? timestamps : [timestamps[0]])], relations: [], constraints });
}
const orgSource = "src/features/organizations/screens/RegistrationWizardStep1.tsx–RegistrationWizardStep6.tsx";
const complaintSource = "src/features/citizens/screens/ComplainantInformation.tsx, IncidentDetails.tsx, ImpactOnAffectedPerson.tsx, RequestedAction.tsx, DeclarationAndConsent.tsx";
const admin = "DPA Admin";
model("User", "One account shared across portals; no plain-text password", "All authenticated", "src/data/mockDatabase.js users, organizationAccounts, staffAccounts", [
  "name String", "email String @unique", "emailVerified Boolean @default(false)", "image String?", "phoneNumber String? @unique", "phoneNumberVerified Boolean @default(false)", "location String?", "department String?", "status AccountStatus @default(ACTIVE)", "twoFactorEnabled Boolean @default(false)", "deletedAt DateTime? @db.Timestamptz(3)",
]);
model("Session", "Better Auth session; token is secret", "All authenticated", "Better Auth core schema", ["expiresAt DateTime @db.Timestamptz(3)", "token String @unique", "ipAddress String?", "userAgent String?"], ["@@index([userId])"]);
model("Account", "Better Auth provider identity and password hash", "All authenticated", "Better Auth core schema", ["accountId String", "providerId String", "accessToken String?", "refreshToken String?", "idToken String?", "accessTokenExpiresAt DateTime? @db.Timestamptz(3)", "refreshTokenExpiresAt DateTime? @db.Timestamptz(3)", "scope String?", "password String?"], ["@@unique([providerId, accountId])", "@@index([userId])"]);
model("Verification", "Better Auth expiring verification material; plugin-owned value representation", "All authenticated", "Better Auth core schema", ["identifier String", "value String", "expiresAt DateTime @db.Timestamptz(3)"], ["@@index([identifier])"]);
model("TwoFactor", "Better Auth encrypted TOTP secret and protected backup codes", "All authenticated", "src/features/admin/screens/Admin02TwoFactorAuthentication.tsx; Better Auth twoFactor plugin", ["secret String", "backupCodes String", "verified Boolean @default(true)", "failedVerificationCount Int @default(0)", "lockedUntil DateTime? @db.Timestamptz(3)"], ["@@index([secret])"], false);
model("Role", "Named reusable access role", admin + ", Organizations", "src/services/admin.service.ts; src/services/organization.service.ts", ["name String @unique", "description String?", "scope String" ]);
model("Permission", "Server permission such as complaints.review", admin, "src/features/admin/screens/Admin61InternalUsersRolePermissions.tsx", ["code String @unique", "description String"]);
model("RolePermission", "Many permissions per role", admin, "src/features/admin/screens/Admin61InternalUsersRolePermissions.tsx", [], ["@@unique([roleId, permissionId])", "@@index([permissionId])"], false);
model("UserRole", "Global role assignments; organization roles belong to memberships", "All authenticated", "src/services/admin.service.ts", [], ["@@unique([userId, roleId])", "@@index([roleId])"], false);
model("Organization", "Current organization identity and public directory profile", "Organizations, Admin, Citizens, Public", orgSource, ["slug String @unique", "name String", "tradingName String?", "type String?", "sector String?", "registrationNumber String? @unique", "licenseNumber String?", "status OrganizationStatus @default(PENDING_APPROVAL)", "email String?", "phone String?", "alternativePhone String?", "website String?", "country String?", "region String?", "district String?", "city String?", "streetAddress String?", "publicLocation String?", "dataProtectionRole DataProtectionRole?", "mainActivities String?", "handlesPersonalInformation Boolean?", "personalInformationHandling String?", "archivedAt DateTime? @db.Timestamptz(3)"], ["@@index([status, createdAt])"]);
model("OrganizationContact", "Representative or DPO with optional linked login", "Organizations, Admin", orgSource, ["kind String", "name String", "position String?", "email String?", "phone String?", "active Boolean @default(true)"], ["@@index([organizationId, kind])"]);
model("OrganizationMembership", "Many users per organization, role scoped to organization", "Organizations, Admin", "src/features/organizations/screens/UsersAccess.tsx", ["status MembershipStatus @default(PENDING)"], ["@@unique([organizationId, userId])", "@@index([userId, status])", "@@index([roleId])"]);
model("OrganizationInvitation", "Expiring invitation; store token hash only", "Organizations", "src/features/organizations/screens/UsersAccessInviteUser.tsx", ["email String", "tokenHash String @unique", "status InvitationStatus @default(PENDING)", "expiresAt DateTime @db.Timestamptz(3)", "acceptedAt DateTime? @db.Timestamptz(3)"], ["@@index([organizationId, email, status])"]);
model("RegistrationApplication", "Registration or renewal workflow; submitted versions retained separately", "Organizations, Admin", orgSource, ["reference String @unique", "kind ApplicationKind @default(INITIAL)", "status ApplicationStatus @default(DRAFT)", "documentsComplete Boolean @default(false)", "submittedAt DateTime? @db.Timestamptz(3)", "reviewedAt DateTime? @db.Timestamptz(3)", "approvedAt DateTime? @db.Timestamptz(3)"], ["@@index([organizationId, status])", "@@index([status, createdAt])", "@@unique([id, organizationId])"]);
model("RegistrationApplicationVersion", "Immutable six-step form snapshot, preserving original submitted declarations", "Organizations, Admin", orgSource, ["version Int", "organizationName String?", "tradingName String?", "organizationType String?", "sector String?", "registrationNumber String?", "licenseNumber String?", "website String?", "country String?", "region String?", "district String?", "city String?", "streetAddress String?", "email String?", "phone String?", "alternativePhone String?", "contactName String?", "contactPosition String?", "contactEmail String?", "contactPhone String?", "dataProtectionRole DataProtectionRole?", "mainActivities String?", "handlesPersonalInformation Boolean?", "personalInformationHandling String?", "accuracyDeclaration Boolean @default(false)", "reviewAcknowledged Boolean @default(false)", "furtherInformationAcknowledged Boolean @default(false)", "declarantName String?", "declarantPosition String?", "signature String?", "declarationDate DateTime? @db.Date", "submittedAt DateTime? @db.Timestamptz(3)"], ["@@unique([applicationId, version])"], false);
model("ApplicationReview", "Version-specific review/approval/rejection decision and reasons", "Admin, Organizations", "src/features/admin/screens/Admin10RegistrationApplicationReviewWorkspace.tsx; Admin15ApplicationDecisionHistory.tsx", ["decision ApplicationStatus", "notes String", "reviewedAt DateTime @default(now()) @db.Timestamptz(3)"], ["@@index([versionId, reviewedAt])"], false);
model("ApplicationStatusHistory", "Append-only application transition", "Admin, Organizations", "src/features/organizations/screens/ApplicationStatusTracker.tsx", ["fromStatus ApplicationStatus?", "toStatus ApplicationStatus", "reason String?"], ["@@index([applicationId, createdAt])"], false);
model("OrganizationAmendment", "Proposed field changes and review before current profile is changed", "Admin, Organizations", "src/features/admin/screens/Admin08OrganizationRecordAmendments.tsx; src/features/organizations/screens/RegistrationDetailsRequestAmendment.tsx", ["reference String @unique", "proposedChanges Json", "reason String", "status ApplicationStatus @default(SUBMITTED)", "decisionNotes String?", "reviewedAt DateTime? @db.Timestamptz(3)"], ["@@index([organizationId, status])"]);
model("Certificate", "Issued certificate with direct ID and public-number lookup", "All four", "src/data/mockDatabase.d.ts DemoCertificate; src/features/admin/screens/Admin18CertificateDetailsVerification.tsx", ["certificateNumber String @unique", "verificationReference String @unique", "status CertificateStatus @default(ACTIVE)", "issuedAt DateTime @db.Timestamptz(3)", "expiresAt DateTime @db.Timestamptz(3)"], ["@@index([organizationId, expiresAt])", "@@index([status, expiresAt])", "@@unique([applicationId])", "@@unique([id, organizationId])"]);
model("CertificateStatusHistory", "Suspension, reinstatement or revocation decision, with retained reason", "Admin, Organizations, Public verification projection", "src/features/organizations/screens/CertificateRenewalSuspended.tsx; src/features/introduction/screens/CertificateSuspendedScreen.tsx", ["fromStatus CertificateStatus?", "toStatus CertificateStatus", "reason String", "effectiveAt DateTime @db.Timestamptz(3)", "endsAt DateTime? @db.Timestamptz(3)"], ["@@index([certificateId, createdAt])"], false);
model("ComplaintCategory", "Reusable citizen complaint category", "Citizens, Admin", "src/features/citizens/screens/ComplaintCategory.tsx", ["code String @unique", "name String", "active Boolean @default(true)"]);
model("Complaint", "Complaint draft and case; unknown organizations allowed", "Citizens, Admin, Organizations", complaintSource, ["reference String @unique", "status ComplaintStatus @default(DRAFT)", "reportedOrganizationName String?", "reportedOrganizationContact String?", "complainantName String?", "complainantEmail String?", "complainantPhone String?", "complainantLocation String?", "preferredContact Channel?", "onBehalfOfAnother Boolean @default(false)", "representativeRelationship String?", "incidentDate DateTime? @db.Date", "awarenessDate DateTime? @db.Date", "channels String[]", "otherChannel String?", "personalDataCategories String[]", "otherPersonalData String?", "incidentDescription String?", "impactTypes String[]", "impactDescription String?", "affectedPersonsDescription String?", "requestedActions String[]", "otherRequestedAction String?", "previousContactDetails String?", "accuracyDeclaration Boolean @default(false)", "consentToProcess Boolean @default(false)", "consentToShare Boolean @default(false)", "declarantName String?", "signature String?", "declarationDate DateTime? @db.Date", "submittedAt DateTime? @db.Timestamptz(3)", "resolvedAt DateTime? @db.Timestamptz(3)"], ["@@index([citizenId, createdAt])", "@@index([organizationId, status])", "@@index([assignedOfficerId, status])", "@@index([status, createdAt])"]);
model("ComplaintStatusHistory", "Complaint timeline with actor and reason", "Citizens, Admin, Organizations", "src/features/citizens/screens/ComplaintTrackingDetails.tsx", ["fromStatus ComplaintStatus?", "toStatus ComplaintStatus", "reason String?"], ["@@index([complaintId, createdAt])"], false);
model("ComplaintResponse", "Separate citizen and organization responses; never overwrite previous reply", "Citizens, Organizations, Admin", "src/features/citizens/screens/AdditionalInformationResponse.tsx; src/features/organizations/screens/ComplaintDetails.tsx", ["body String"], ["@@index([complaintId, createdAt])"], false);
model("ComplaintDecision", "Retained resolution and final outcome", "Citizens, Admin", "src/features/admin/screens/Admin33ComplaintResolutionAndClosure.tsx", ["outcome String", "reason String", "remedies String?", "decidedAt DateTime @db.Timestamptz(3)"], ["@@index([complaintId, decidedAt])"], false);
model("InvestigationNote", "Internal investigation evidence/notes distinct from public outcome", admin, "src/features/admin/screens/Admin28InvestigationWorkspace.tsx", ["body String", "occurredAt DateTime @db.Timestamptz(3)"], ["@@index([complaintId, createdAt])"], false);
model("Questionnaire", "Reusable questionnaire identity", "Admin, Organizations", "src/features/admin/screens/Admin41ComplianceQuestionnaireBuilder.tsx", ["code String @unique", "title String", "description String?"]);
model("QuestionnaireVersion", "Published immutable definition version", "Admin, Organizations", "src/features/organizations/screens/ComplianceResponseReviewVersion10.tsx", ["version Int", "status PublicationStatus @default(DRAFT)", "publishedAt DateTime? @db.Timestamptz(3)"], ["@@unique([questionnaireId, version])"]);
model("Question", "Typed reusable question attached to exact version", "Admin, Organizations", "src/features/organizations/screens/ComplianceQuestionnaire.tsx", ["code String", "position Int", "text String", "type QuestionType", "required Boolean @default(true)", "helpText String?"], ["@@unique([versionId, code])", "@@unique([id, versionId])"]);
model("QuestionOption", "Selectable options with stable values", "Admin, Organizations", "src/features/organizations/screens/ComplianceQuestionnaire.tsx", ["value String", "label String", "position Int"], ["@@unique([questionId, value])"]);
model("ComplianceSubmission", "One organization attempt/version; prior submissions preserved", "Organizations, Admin", "src/features/organizations/screens/ComplianceQuestionnaire.tsx; src/features/admin/screens/Admin44ComplianceSubmissionReview.tsx", ["reference String @unique", "period String", "attempt Int @default(1)", "status ComplianceStatus @default(DRAFT)", "dueAt DateTime? @db.Timestamptz(3)", "submittedAt DateTime? @db.Timestamptz(3)"], ["@@unique([organizationId, versionId, period, attempt])", "@@unique([id, versionId])", "@@index([status, dueAt])"]);
model("QuestionResponse", "Typed scalar answer or list, tied to submission and question same version", "Organizations, Admin", "src/features/organizations/screens/ComplianceQuestionnaire.tsx", ["textValue String?", "numberValue Decimal? @db.Decimal(20, 4)", "booleanValue Boolean?", "selectedValues String[]", "versionId String @db.Uuid"], ["@@unique([submissionId, questionId])", "@@index([questionId])"]);
model("ComplianceReview", "Successive review versions with assessment findings", "Admin, Organizations", "src/features/admin/screens/Admin44ComplianceSubmissionReview.tsx", ["version Int", "decision ComplianceStatus", "findings String", "score Decimal? @db.Decimal(5, 2)", "reviewedAt DateTime @db.Timestamptz(3)"], ["@@unique([submissionId, version])"], false);
model("CorrectiveAction", "Assigned remediation task with evidence and deadline", "Admin, Organizations", "src/features/admin/screens/Admin45CorrectiveActionManagement.tsx; src/features/organizations/screens/CorrectiveActions.tsx", ["reference String @unique", "title String", "description String", "status CorrectiveActionStatus @default(OPEN)", "dueAt DateTime @db.Timestamptz(3)", "completedAt DateTime? @db.Timestamptz(3)", "verifiedAt DateTime? @db.Timestamptz(3)"], ["@@index([organizationId, status, dueAt])"]);
model("ComplianceStatusHistory", "Compliance submission transition timeline", "Admin, Organizations", "src/features/organizations/screens/ComplianceOverview.tsx", ["fromStatus ComplianceStatus?", "toStatus ComplianceStatus", "reason String?"], ["@@index([submissionId, createdAt])"], false);
model("DataBreachReport", "Organization breach notification and assessment queue", "Organizations, Admin", "src/features/organizations/screens/ReportDataBreach.tsx; src/features/admin/screens/Admin50DataBreachAssessmentWorkspace.tsx", ["reference String @unique", "status BreachReportStatus @default(DRAFT)", "incidentAt DateTime? @db.Timestamptz(3)", "discoveredAt DateTime? @db.Timestamptz(3)", "affectedIndividuals Int?", "summary String?", "rootCause String?", "dataCategories String[]", "mitigationActions String?", "submittedAt DateTime? @db.Timestamptz(3)", "closedAt DateTime? @db.Timestamptz(3)"], ["@@index([organizationId, status])", "@@index([status, createdAt])"]);
model("BreachAssessment", "Retained staff assessment, severity and recommended follow-up", admin, "src/features/admin/screens/Admin50DataBreachAssessmentWorkspace.tsx", ["severity String", "findings String", "recommendations String?", "assessedAt DateTime @db.Timestamptz(3)"], ["@@index([breachId, assessedAt])"], false);
model("BreachStatusHistory", "Breach lifecycle timeline", "Organizations, Admin", "src/features/organizations/screens/BreachIncidentDetails.tsx", ["fromStatus BreachReportStatus?", "toStatus BreachReportStatus", "reason String?"], ["@@index([breachId, createdAt])"], false);
model("DpaRequest", "Information request for exactly one application, complaint, submission, breach, or general organization", "Admin, Organizations, Citizens", "src/features/admin/screens/Admin35CreateDpaRequest.tsx; src/features/organizations/screens/DpaRequestDetailsResponse.tsx", ["reference String @unique", "subject String", "body String", "status RequestStatus @default(DRAFT)", "dueAt DateTime? @db.Timestamptz(3)", "sentAt DateTime? @db.Timestamptz(3)"], ["@@index([organizationId, status])", "@@index([recipientId, status])"]);
model("DpaRequestResponse", "Multiple chronological follow-up responses", "Admin, Organizations, Citizens", "src/features/organizations/screens/DpaRequestDetailsResponse.tsx", ["body String"], ["@@index([requestId, createdAt])"], false);
model("Invoice", "Decimal invoice totals with currency", "Organizations, Admin", "src/features/organizations/screens/InvoiceDetails.tsx; src/features/admin/screens/Admin52FinanceInvoiceManagement.tsx", ["reference String @unique", "status InvoiceStatus @default(DRAFT)", "currency String @default(\"USD\") @db.Char(3)", "subtotal Decimal @db.Decimal(18, 2)", "tax Decimal @db.Decimal(18, 2)", "total Decimal @db.Decimal(18, 2)", "issuedAt DateTime? @db.Timestamptz(3)", "dueAt DateTime? @db.Timestamptz(3)"], ["@@index([organizationId, status])", "@@unique([id, currency])"]);
model("InvoiceItem", "Quantity and unit price breakdown", "Organizations, Admin", "src/features/organizations/screens/InvoiceDetails.tsx", ["description String", "quantity Int", "unitPrice Decimal @db.Decimal(18, 2)", "amount Decimal @db.Decimal(18, 2)"], ["@@index([invoiceId])"]);
model("Payment", "Logical payment; provider references only, no card data", "Organizations, Admin", "src/features/organizations/screens/PaymentInterface.tsx", ["reference String @unique", "status PaymentStatus @default(PENDING)", "currency String @db.Char(3)", "amount Decimal @db.Decimal(18, 2)", "method String", "paidAt DateTime? @db.Timestamptz(3)"], ["@@index([invoiceId, status])"]);
model("PaymentAttempt", "Idempotent provider attempt and safe failure reason", "Organizations, Admin", "src/features/organizations/screens/PaymentInterfaceFailed.tsx", ["idempotencyKey String @unique", "provider String", "providerReference String?", "status PaymentStatus @default(PENDING)", "failureCode String?", "attemptedAt DateTime @db.Timestamptz(3)"], ["@@unique([provider, providerReference])", "@@index([paymentId, attemptedAt])"]);
model("Receipt", "One receipt for a settled payment", "Organizations, Admin", "src/features/organizations/screens/PaymentReceipt.tsx", ["receiptNumber String @unique", "issuedAt DateTime @db.Timestamptz(3)"], [], false);
model("PrivacyPolicy", "Organization published privacy policy versions", "Citizens, Organizations, Public", "src/data/mockDatabase.js privacyPolicies; src/features/citizens/screens/OrganizationPrivacyPolicy.tsx", ["title String", "version String", "body String", "status PublicationStatus @default(DRAFT)", "publishedAt DateTime? @db.Timestamptz(3)"], ["@@unique([organizationId, version])", "@@index([status, publishedAt])"]);
model("NewsArticle", "Managed public articles and announcements", "Public, Admin", "src/data/mockDatabase.js newsArticles", ["slug String @unique", "title String", "category String", "excerpt String", "body String", "status PublicationStatus @default(DRAFT)", "publishedAt DateTime? @db.Timestamptz(3)"], ["@@index([status, publishedAt])"]);
model("ContactEnquiry", "Public/citizen contact submission and staff response", "Public, Citizens, Admin", "src/features/introduction/screens/ContactScreen.tsx; src/features/citizens/screens/ContactAndSupport.tsx", ["reference String @unique", "name String", "email String", "phone String?", "subject String", "message String", "status ContactStatus @default(NEW)", "response String?", "respondedAt DateTime? @db.Timestamptz(3)"], ["@@index([status, createdAt])"]);
model("Notification", "Event message shared by recipients", "All authenticated", "src/data/mockDatabase.js notifications", ["type NotificationType", "title String", "body String", "entityType String?", "entityId String?"], ["@@index([createdAt])"], false);
model("NotificationRecipient", "Per-user notification read state", "All authenticated", "src/features/citizens/screens/NotificationsCenter.tsx", ["readAt DateTime? @db.Timestamptz(3)"], ["@@unique([notificationId, userId])", "@@index([userId, readAt, createdAt])"]);
model("CommunicationPreference", "Per-user event/channel opt-in", "Citizens, Organizations", "src/features/citizens/screens/CommunicationPreferences.tsx; src/features/organizations/screens/NotificationPreferences.tsx", ["type NotificationType", "channel Channel", "enabled Boolean @default(true)"], ["@@unique([userId, type, channel])"]);
model("DeliveryRecord", "Email/SMS delivery metadata without secrets or message payloads", "All authenticated", "Notification delivery preparation; inferred infrastructure", ["channel Channel", "status DeliveryStatus @default(QUEUED)", "destination String", "providerReference String?", "attempt Int @default(1)", "sentAt DateTime? @db.Timestamptz(3)", "failureCode String?"], ["@@index([recipientId, createdAt])"]);
model("Document", "Upload metadata and object storage key; no binary data", "All authenticated", "src/features/citizens/screens/SupportingEvidence.tsx; src/features/organizations/screens/RegistrationWizardStep5.tsx", ["fileName String", "storageKey String @unique", "mimeType String", "sizeBytes BigInt", "sha256 String?", "scanStatus String @default(\"PENDING\")", "uploadedAt DateTime @default(now()) @db.Timestamptz(3)"], ["@@index([uploadedById, uploadedAt])"], false);
model("DocumentAttachment", "Typed foreign-key attachment to exactly one business record", "All authenticated", "Upload fields in registration, complaint, compliance, breach and DPA response screens", ["label String?"], ["@@index([documentId])"], false);
model("AuditLog", "Append-only regulatory action metadata; no credentials or secrets", admin, "src/features/admin/screens/Admin71AuditLogOverview.tsx", ["action String", "entityType String", "entityId String", "changes Json?", "occurredAt DateTime @default(now()) @db.Timestamptz(3)"], ["@@index([entityType, entityId, occurredAt])", "@@index([actorId, occurredAt])", "@@index([organizationId, occurredAt])"], false);
model("ReferenceCounter", "Atomic yearly human-readable reference allocation", "Internal", "Required concurrency-safe replacement for frontend count-based references", ["prefix String", "year Int", "value Int @default(0)"], ["@@unique([prefix, year])"]);
models.find(m => m.name === "Session")!.fields.push("mfaVerifiedAt DateTime? @db.Timestamptz(3)");
models.find(m => m.name === "Certificate")!.fields.push("organizationName String?", "organizationRegistrationNumber String?", "revision Int @default(0)");
models.find(m => m.name === "Organization")!.fields.push("revision Int @default(0)");
models.find(m => m.name === "RegistrationApplication")!.fields.push('draft Json @default("{}")', "revision Int @default(0)");
models.find(m => m.name === "OrganizationAmendment")!.fields.push("baseRevision Int @default(0)");
models.find(m => m.name === "Document")!.fields.push("purpose String?");
models.find(m => m.name === "Complaint")!.fields.push("discoveredHow String?", "ongoing Boolean?", "contactedOrganization Boolean?", "organizationContactResponse String?", "additionalComments String?", "draft Json @default(\"{}\")", "revision Int @default(0)", "categoryExplanation String?", "organizationSummary String?", "disclosedAt DateTime? @db.Timestamptz(3)", "outcomeCommunicatedAt DateTime? @db.Timestamptz(3)", "closedAt DateTime? @db.Timestamptz(3)");
models.find(m => m.name === "ComplaintResponse")!.fields.push("source String?");
for (const name of ["QuestionnaireVersion", "ComplianceSubmission", "CorrectiveAction", "DataBreachReport"]) models.find(m => m.name === name)!.fields.push("revision Int @default(0)");
models.find(m => m.name === "QuestionnaireVersion")!.fields.push("title String?", "description String?", "dueAt DateTime? @db.Timestamptz(3)");
models.find(m => m.name === "Question")!.fields.push("evidenceRequired Boolean @default(false)", "format String?");
models.find(m => m.name === "Question")!.constraints.push("@@unique([versionId, position])");
models.find(m => m.name === "QuestionOption")!.constraints.push("@@unique([questionId, position])");
models.find(m => m.name === "ComplianceSubmission")!.fields.push('draft Json @default("{}")');
models.find(m => m.name === "DataBreachReport")!.fields.push('draft Json @default("{}")', "closureSummary String?");
models.find(m => m.name === "BreachAssessment")!.fields.push("version Int @default(1)", "basedOnRevision Int @default(0)", "organizationSummary String?");
models.find(m => m.name === "BreachAssessment")!.constraints.push("@@unique([breachId, version])");
for (const name of ["ComplianceSubmission", "DataBreachReport", "CorrectiveAction"]) models.find(m => m.name === name)!.constraints.push("@@unique([id, organizationId])");
model("CorrectiveActionEvent", "Append-only remediation progress, submitted evidence and verification decisions", "Organizations, Admin", "src/features/admin/screens/Admin45CorrectiveActionManagement.tsx; src/features/organizations/screens/CorrectiveActionsUploadEvidence.tsx", ["fromStatus CorrectiveActionStatus?", "toStatus CorrectiveActionStatus", "reason String", "revision Int @default(0)"], ["@@index([actionId, createdAt])", "@@unique([actionId, revision])"], false);
for (const name of ["Invoice", "Payment", "PrivacyPolicy", "NewsArticle", "ContactEnquiry"]) models.find(m => m.name === name)!.fields.push("revision Int @default(0)");
models.find(m => m.name === "Payment")!.fields.push("checkoutUrl String?");
models.find(m => m.name === "Notification")!.fields.push("externalAllowed Boolean @default(false)");
models.find(m => m.name === "DeliveryRecord")!.fields.push("nextAttemptAt DateTime? @db.Timestamptz(3)", "leaseToken String?", "leaseUntil DateTime? @db.Timestamptz(3)");
models.find(m => m.name === "DeliveryRecord")!.constraints.push("@@unique([recipientId, channel])", "@@unique([contactReplyId, channel])", "@@index([status, nextAttemptAt])");
model("FeeSchedule", "Explicit approved fee version; no default legal tariff", "Admin", "src/features/admin/screens/Admin52FinanceInvoiceManagement.tsx", ["code String", "version Int", "kind ApplicationKind", "currency String @db.Char(3)", "description String", "amount Decimal @db.Decimal(18, 2)", "tax Decimal @db.Decimal(18, 2)", "approvalReference String", "status PublicationStatus @default(DRAFT)", "revision Int @default(0)", "publishedAt DateTime? @db.Timestamptz(3)"], ["@@unique([code, version])", "@@index([kind, status])"]);
model("PaymentProviderEvent", "Verified normalized provider event; idempotent retained settlement evidence", "Internal", "Stage 8 payment adapter/reconciliation", ["provider String", "eventId String", "eventType String", "providerReference String", "refundReference String?", "amount Decimal @db.Decimal(18, 2)", "currency String @db.Char(3)", "status PaymentStatus", "occurredAt DateTime @db.Timestamptz(3)"], ["@@unique([provider, eventId])", "@@index([paymentId, createdAt])"], false);
model("PaymentRefund", "Verified successful refund evidence; never delete original receipts", "Organizations, Admin", "src/features/organizations/screens/PaymentReceipt.tsx", ["provider String", "providerReference String", "amount Decimal @db.Decimal(18, 2)", "occurredAt DateTime @db.Timestamptz(3)"], ["@@unique([provider, providerReference])", "@@index([paymentId])"], false);
model("ContactEnquiryReply", "Retained staff-authored response; delivery tracked separately", "Citizens, Admin", "src/features/introduction/screens/ContactScreen.tsx; src/features/citizens/screens/ContactAndSupport.tsx", ["body String"], ["@@index([enquiryId, createdAt])"], false);
model("DeliveryAttempt", "Retained transport attempt; completed attempts are immutable", "Internal", "Stage 8 private outbox/SMTP/SMS delivery worker", ["attempt Int", "status DeliveryStatus @default(QUEUED)", "providerReference String?", "failureCode String?", "finishedAt DateTime? @db.Timestamptz(3)"], ["@@unique([deliveryId, attempt])"], false);
for (const name of ["Organization", "RegistrationApplicationVersion"]) models.find(m => m.name === name)!.fields.push("licenseIssuedAt DateTime? @db.Date", "licenseExpiresAt DateTime? @db.Date");
// Relation builder adds explicit FK, index and an unambiguous inverse relation.
function rel(from: string, field: string, to: string, optional = false, unique = false, cascade = false) {
  const a = models.find(x => x.name === from)!; const b = models.find(x => x.name === to)!;
  const fk = field + "Id"; const r = from + "_" + field;
  a.fields.push(`${fk} String${optional ? "?" : ""}${unique ? " @unique" : ""}${authNames.has(to) ? "" : " @db.Uuid"}`);
  a.relations.push(`${field} ${to}${optional ? "?" : ""} @relation("${r}", fields: [${fk}], references: [id], onDelete: ${cascade ? "Cascade" : "Restrict"})`);
  b.relations.push(`${from[0].toLowerCase() + from.slice(1)}_${field} ${from}${unique ? "?" : "[]"} @relation("${r}")`);
  if (!unique && !a.constraints.some(c => c.includes(`[${fk}`))) a.constraints.push(`@@index([${fk}])`);
}
for (const n of ["Session", "Account"]) rel(n, "user", "User", false, false, true);
rel("TwoFactor", "user", "User", false, true, true);
rel("RolePermission", "role", "Role", false, false, true); rel("RolePermission", "permission", "Permission", false, false, true);
rel("UserRole", "user", "User"); rel("UserRole", "role", "Role");
rel("OrganizationContact", "organization", "Organization"); rel("OrganizationContact", "user", "User", true);
for (const n of ["OrganizationMembership", "OrganizationInvitation"]) { rel(n, "organization", "Organization"); rel(n, "role", "Role"); }
rel("OrganizationMembership", "user", "User"); rel("OrganizationInvitation", "invitedBy", "User");
rel("RegistrationApplication", "organization", "Organization"); rel("RegistrationApplication", "submittedBy", "User"); rel("RegistrationApplication", "reviewer", "User", true); rel("RegistrationApplication", "renewalOf", "Certificate", true);
rel("RegistrationApplicationVersion", "application", "RegistrationApplication"); rel("RegistrationApplicationVersion", "submittedBy", "User");
rel("ApplicationReview", "version", "RegistrationApplicationVersion"); rel("ApplicationReview", "reviewer", "User");
rel("ApplicationStatusHistory", "application", "RegistrationApplication"); rel("ApplicationStatusHistory", "actor", "User");
rel("OrganizationAmendment", "organization", "Organization"); rel("OrganizationAmendment", "requestedBy", "User"); rel("OrganizationAmendment", "reviewer", "User", true);
rel("Certificate", "organization", "Organization"); rel("Certificate", "application", "RegistrationApplication"); rel("Certificate", "issuedBy", "User");
rel("CertificateStatusHistory", "certificate", "Certificate"); rel("CertificateStatusHistory", "actor", "User");
rel("Certificate", "supersededBy", "Certificate", true, true);
rel("Complaint", "citizen", "User"); rel("Complaint", "organization", "Organization", true); rel("Complaint", "category", "ComplaintCategory", true); rel("Complaint", "assignedOfficer", "User", true);
for (const n of ["ComplaintStatusHistory", "ComplaintResponse", "ComplaintDecision", "InvestigationNote"]) { rel(n, "complaint", "Complaint"); rel(n, n === "ComplaintStatusHistory" ? "actor" : n === "ComplaintDecision" ? "decidedBy" : "author", "User"); }
rel("ComplaintResponse", "request", "DpaRequest", true);
rel("QuestionnaireVersion", "questionnaire", "Questionnaire"); rel("QuestionnaireVersion", "createdBy", "User"); rel("Question", "version", "QuestionnaireVersion"); rel("QuestionOption", "question", "Question");
rel("ComplianceSubmission", "organization", "Organization"); rel("ComplianceSubmission", "version", "QuestionnaireVersion"); rel("ComplianceSubmission", "submittedBy", "User"); rel("ComplianceSubmission", "reviewer", "User", true);
rel("QuestionResponse", "submission", "ComplianceSubmission"); rel("QuestionResponse", "question", "Question");
rel("ComplianceReview", "submission", "ComplianceSubmission"); rel("ComplianceReview", "reviewer", "User");
rel("CorrectiveAction", "organization", "Organization"); rel("CorrectiveAction", "review", "ComplianceReview"); rel("CorrectiveAction", "assignedTo", "User", true); rel("CorrectiveAction", "createdBy", "User");
rel("ComplianceStatusHistory", "submission", "ComplianceSubmission"); rel("ComplianceStatusHistory", "actor", "User");
rel("DataBreachReport", "organization", "Organization"); rel("DataBreachReport", "reportedBy", "User"); rel("DataBreachReport", "assignedReviewer", "User", true);
rel("BreachAssessment", "breach", "DataBreachReport"); rel("BreachAssessment", "reviewer", "User"); rel("BreachStatusHistory", "breach", "DataBreachReport"); rel("BreachStatusHistory", "actor", "User");
rel("DpaRequest", "createdBy", "User"); rel("DpaRequest", "recipient", "User", true);
for (const [f,t] of [["organization","Organization"],["application","RegistrationApplication"],["complaint","Complaint"],["submission","ComplianceSubmission"],["breach","DataBreachReport"]]) rel("DpaRequest", f, t, true);
rel("DpaRequestResponse", "request", "DpaRequest"); rel("DpaRequestResponse", "author", "User");
rel("Invoice", "organization", "Organization"); rel("Invoice", "application", "RegistrationApplication", true); rel("Invoice", "certificate", "Certificate", true);
rel("InvoiceItem", "invoice", "Invoice"); rel("Payment", "invoice", "Invoice"); rel("Payment", "paidBy", "User"); rel("PaymentAttempt", "payment", "Payment"); rel("Receipt", "payment", "Payment", false, true);
rel("PrivacyPolicy", "organization", "Organization"); rel("PrivacyPolicy", "publishedBy", "User", true); rel("NewsArticle", "author", "User");
rel("ContactEnquiry", "submittedBy", "User", true); rel("ContactEnquiry", "assignedTo", "User", true);
rel("NotificationRecipient", "notification", "Notification"); rel("NotificationRecipient", "user", "User"); rel("CommunicationPreference", "user", "User"); rel("DeliveryRecord", "recipient", "NotificationRecipient", true);
rel("Document", "uploadedBy", "User"); rel("DocumentAttachment", "document", "Document");
rel("Document", "organization", "Organization", true); rel("Document", "application", "RegistrationApplication", true);
rel("Document", "complaint", "Complaint", true);
rel("ComplianceSubmission", "previous", "ComplianceSubmission", true, true);
rel("CorrectiveActionEvent", "action", "CorrectiveAction"); rel("CorrectiveActionEvent", "actor", "User");
rel("CorrectiveAction", "reviewer", "User", true);
rel("FeeSchedule", "createdBy", "User"); rel("Invoice", "feeSchedule", "FeeSchedule", true);
rel("PaymentProviderEvent", "payment", "Payment"); rel("PaymentRefund", "payment", "Payment"); rel("PaymentRefund", "event", "PaymentProviderEvent", false, true);
rel("Notification", "organization", "Organization", true);
rel("ContactEnquiryReply", "enquiry", "ContactEnquiry"); rel("ContactEnquiryReply", "author", "User");
rel("DeliveryRecord", "contactReply", "ContactEnquiryReply", true); rel("DeliveryAttempt", "delivery", "DeliveryRecord");
for (const [field,target] of [["submission","ComplianceSubmission"],["breach","DataBreachReport"],["correctiveAction","CorrectiveAction"]]) rel("Document", field, target, true);
rel("DocumentAttachment", "correctiveActionEvent", "CorrectiveActionEvent", true);
for (const [f,t] of [["applicationVersion","RegistrationApplicationVersion"],["complaint","Complaint"],["complaintResponse","ComplaintResponse"],["questionResponse","QuestionResponse"],["correctiveAction","CorrectiveAction"],["breach","DataBreachReport"],["requestResponse","DpaRequestResponse"],["certificate","Certificate"],["privacyPolicy","PrivacyPolicy"],["investigationNote","InvestigationNote"]]) rel("DocumentAttachment", f, t, true);
rel("AuditLog", "actor", "User", true); rel("AuditLog", "organization", "Organization", true);
mkdirSync("prisma", {recursive:true}); mkdirSync("docs", {recursive:true});
writeFileSync("prisma/schema.prisma", `// Reviewed catalogue lives in scripts/build-schema.ts. See docs/model-reference.md.\ngenerator client {\n  provider = "prisma-client"\n  output = "../src/generated/prisma"\n}\n\ndatasource db {\n  provider = "postgresql"\n}\n\n` + Object.entries(enums).map(([n, v])=>`enum ${n} {\n  ${v.join("\n  ")}\n}`).join("\n\n") + "\n\n" + models.map(m=>`/// ${m.purpose}\nmodel ${m.name} {\n  ${[...m.fields,...m.relations,...m.constraints].join("\n  ")}\n}`).join("\n\n")+"\n");
writeFileSync("docs/entity-inventory.md", "# Entity inventory\n\nSources are relative to `../../dpms-frontend/`. Better Auth and inferred infrastructure are identified explicitly. The original template source inventory is in [source-inspection.md](source-inspection.md).\n\n| Model | Purpose | Portal | Main relationships | Source |\n|---|---|---|---|---|\n" + models.map(m=>`| ${m.name} | ${m.purpose} | ${m.portal} | ${m.relations.map(r=>r.split(" ")[1].replace(/[?\[\]]/g, "")).filter((v,i,a)=>a.indexOf(v)===i).join(", ")} | ${m.source} |`).join("\n")+"\n\nAssumptions and unresolved policy decisions: see [database-design.md](database-design.md).\n");
function explanation(field: string, type: string): string {
  const words = field.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  if (field === "id") return "Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs.";
  if (field === "previousId") return "Unique previous compliance attempt requiring changes. The successor has the same organization, definition and period, attempt+1, fresh evidence and its own immutable submitted answers.";
  if (field.endsWith("Id")) return `Foreign key to the related ${words.slice(0,-3)} record; PostgreSQL prevents dangling links.`;
  if (field === "createdAt") return "When this row was first recorded; database defaults to now.";
  if (field === "mfaVerifiedAt") return "Server-written proof that this session completed a TOTP or backup-code challenge. Null password-only sessions cannot gain staff privileges merely because the user enrolls MFA elsewhere.";
  if (field === "draft") return "Schema-validated wizard data. Registration creates immutable submitted versions; complaints/breaches freeze this JSON and typed fields on submit; compliance freezes an answer array and creates typed QuestionResponse rows. Editing rules and merge/replacement semantics are workflow-specific.";
  if (field === "revision") return "Optimistic concurrency number: send the last parent value as expectedRevision; accepted updates increment it and stale writes return 409. CorrectiveActionEvent stores that parent's resulting revision as an immutable event sequence.";
  if (field === "approvalReference") return "Staff-entered reference to the confirmed fee policy. No legal tariff is inferred or seeded; published fee values require a new version to change.";
  if (field === "checkoutUrl") return "Server-adapter HTTPS checkout link from an allowlisted provider origin. Never supplied as a trusted browser payment result; absent while payments are disabled.";
  if (field === "externalAllowed") return "Explicit eligibility of a controlled notification for external delivery. Legacy/default rows are false; current scope, preference and verified destination are rechecked by the worker.";
  if (field === "refundReference") return "Normalized provider refund identity distinct from the original charge reference; matched retained evidence prevents duplicate refund money.";
  if (field === "leaseToken") return "Internal worker claim identifier. A completed send may update a delivery only while this lease still matches; never expose through public APIs.";
  if (field === "leaseUntil") return "Worker lease expiry. Expired claims retain failed-attempt evidence before retry or final exhaustion; this is not a provider delivery receipt.";
  if (field === "nextAttemptAt") return "Next eligible retry time. Null stops automatic retries; transport errors use bounded backoff and a five-attempt limit.";
  if (field === "failureCode") return "Allowlisted safe outcome code, excluding raw transport errors, credentials, private message bodies and provider payloads.";
  if (field === "basedOnRevision") return "Breach report revision assessed by this retained assessment. Closure requires the newest assessment to cover the latest report/follow-up state, rather than reusing findings from before a reply or reassignment.";
  if (field === "evidenceRequired") return "Require private supporting document IDs in addition to a supplied scalar/choice answer. FILE answers use uploaded IDs as their primary value.";
  if (field === "format") return "Optional DATE validation for a SHORT_TEXT question, accepting real YYYY-MM-DD dates without adding an eighth answer enum type.";
  if (field === "closureSummary") return "Assigned breach reviewer-authored organization-facing closure summary, distinct from internal findings/recommendations and retained with terminal closure.";
  if (field === "baseRevision") return "Organization revision when an amendment was proposed. Approval checks this revision so a stale amendment cannot overwrite later accepted profile changes.";
  if (field === "purpose") return "Upload category scoped to its parent workflow. Registration/complaint categories remain separate from COMPLIANCE_EVIDENCE, BREACH_EVIDENCE, CORRECTIVE_EVIDENCE and REGULATORY_RESPONSE. Context, organization and record author are verified before attachment.";
  if (field === "categoryExplanation") return "Citizen explanation required when the selected complaint category code is other. Frozen with the submitted form.";
  if (field === "organizationSummary") return "Assigned staff-authored text explicitly approved for organization access. Complaint original citizen data/internal notes and breach internal findings/recommendations are not included automatically.";
  if (field === "disclosedAt") return "Time an assigned independent officer disclosed the summary. Requires a known respondent and submitted sharing consent; the disclosure is retained.";
  if (field === "outcomeCommunicatedAt") return "Explicit communication time that permits external views of a resolved decision. Recording resolution alone does not expose it.";
  if (field === "closedAt") return "Terminal closure time after required outcome communication (complaint) or current assessment/follow-up completion (breach). Closing never overwrites retained decisions or original submissions.";
  if (field === "source") return "Frozen complaint reply origin: CITIZEN or ORGANIZATION. Nullable for pre-workflow legacy records; never supplied as client authority.";
  if (field === "organizationRegistrationNumber") return "Accepted organization registration number captured at certificate issuance. It stays frozen when the current profile changes; legacy rows use the best available migration snapshot.";
  if (field === "updatedAt") return "Last change time maintained by Prisma; raw SQL writers must set it themselves.";
  if (field === "password") return "Better Auth credential hash only; never a readable password.";
  if (field === "secret") return "Plugin-encrypted TOTP secret. Never expose through APIs or logs.";
  if (field === "backupCodes") return "Plugin-protected backup recovery codes; never expose in record listings.";
  if (field === "token") return "Secret session token owned by Better Auth; restrict DB/log access.";
  if (field === "value" && type === "String") return "Stored value; verification values follow the configured Better Auth flow. No custom production plain-text OTPs.";
  if (field === "status" || field.endsWith("Status")) return `${words}; allowed values are defined in the corresponding Prisma enum (or documented string for file scans).`;
  if (type.startsWith("DateTime")) return `${words}; date-only fields use PostgreSQL DATE, events use timestamp with time zone.`;
  if (type.startsWith("Decimal")) return `${words}; exact base-10 numeric storage avoids floating point rounding.`;
  if (type === "Json" || type === "Json?") return `${words}; a structured snapshot/change object validated by the future service, never credentials.`;
  if (type.endsWith("[]")) return `${words}; a set of selected labels/values stored as a PostgreSQL array (empty array when none).`;
  return `${words[0].toUpperCase()+words.slice(1)} for this ${type.replace("?", "").toLowerCase()} field; see the model purpose and source form above.`;
}
writeFileSync("docs/model-reference.md", "# Prisma field reference\n\nRead [database-design.md](database-design.md) first. A foreign key stores the ID of another row. `?` means optional; `[]` means a collection. Required fields with defaults may be omitted when creating a record. Relation collections are virtual Prisma navigation fields, not extra columns. All examples are fictional. Do not return complete database records directly from public APIs.\n\n" + models.map(m=>`## ${m.name}\n\n${m.purpose}.\n\n**Screens:** ${m.portal}: \`${m.source}\`.\n\n| Field | Type | Required/default | Meaning |\n|---|---|---|---|\n${m.fields.map(line=>{const [f,t,...attrs]=line.split(" "); return `| ${f} | \`${t}\` | ${t.includes("?") ? "Optional" : "Required"}${attrs.join(" ").includes("@default") ? "; has default" : ""} | ${explanation(f,t)} |`;}).join("\n")}\n\n**Relationships:**\n\n${m.relations.map(r=>`- \`${r}\``).join("\n") || "No direct relations."}\n\n**Constraints and indexes:** ${m.fields.filter(f=>/@id|@unique/.test(f)).map(f=>`\`${f}\``).concat(m.constraints.map(c=>`\`${c}\``)).join("; ")}. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.\n\n**Example:** ${m.name === "User" ? '`{ id: "auth-demo-citizen", name: "Demo Citizen", email: "citizen@dpms.example", emailVerified: true }`' : m.name === "Certificate" ? '`{ certificateNumber: "DPA-CERT-2026-0001", status: "ACTIVE", issuedAt: "2026-01-01T00:00:00Z", expiresAt: "2027-01-01T00:00:00Z", ...organization/application/issuer links }`' : `A fictional ${m.name} row uses ${m.fields.some(f=>f.startsWith("reference ")) ? 'reference `DEMO-2026-0001` and ' : ""}the required fields above and links to existing parent rows. See the executable linked examples in \`prisma/seed.ts\`; auth/session/secret rows are generated only by Better Auth.`}\n`).join("\n") + "\n## Enum values\n\n" + Object.entries(enums).map(([n,v])=>`- **${n}:** ${v.join(", ")}`).join("\n")+"\n");
writeFileSync("docs/relationships.md", "# Relationships\n\nA line points from a referenced parent to its child rows. All named relationships match schema.prisma. Optional parents permit drafts, unknown reported organizations or unassigned reviewers.\n\n" + [models.slice(0,9),models.slice(9,22),models.slice(22,29),models.slice(29,39),models.slice(39,46),models.slice(46)].map((group,i)=>`## Group ${i+1}: ${group.map(m=>m.name).join(", ")}\n\n\`\`\`mermaid\nerDiagram\n${group.flatMap(m=>m.relations.filter(r=>r.includes("fields:")).map(r=>{const [f,t]=r.split(" "); return `    ${t.replace("?","")} ${t.includes("?") ? "|o" : "||"}--${m.fields.some(x=>x.startsWith(f+"Id ") && x.includes("@unique")) ? "o|" : "o{"} ${m.name} : ${f}`;})).join("\n")}\n\`\`\`\n`).join("\n") + "\nCertificates reference their approved application and organization; renewal applications reference the previous certificate. Each submitted registration form has its own immutable version. Questions and submissions point to a fixed questionnaire version, preserving historical meaning. A user's organization role is held by membership, separately from global staff roles. Files have explicit links instead of unverifiable polymorphic IDs. Notification/audit entity references are descriptive pointers only and are not authorization links.\n");
// Give every model a concrete field-value example, including models deliberately
// not seeded (sessions, secrets and delivery rows). These are explanatory shapes,
// not a runnable SQL import; foreign keys must identify existing parent records.
let referenceText = readFileSync("docs/model-reference.md", "utf8");
for (const m of models) {
  const example: Record<string, unknown> = {};
  for (const line of m.fields) {
    const [field, rawType] = line.split(" ");
    if (rawType.endsWith("?") && !["password", "readAt", "changes", "body", "name"].includes(field)) continue;
    const type = rawType.replace("?", "");
    if (field === "id") example[field] = authNames.has(m.name) ? "auth-demo-001" : "d0000000-0000-4000-8000-000000000001";
    else if (/secret|password|backupCodes|Token$|^token$|^value$/.test(field) && authNames.has(m.name)) example[field] = "<owned/protected by Better Auth; illustrative placeholder>";
    else if (field.endsWith("Id")) example[field] = line.includes("@db.Uuid") ? "d0000000-0000-4000-8000-000000000002" : "auth-demo-001";
    else if (enums[type]) example[field] = enums[type][0];
    else if (type.endsWith("[]")) example[field] = [];
    else if (type === "Boolean") example[field] = /enabled|active|accuracy|consent|Verified/.test(field);
    else if (type === "DateTime") example[field] = line.includes("@db.Date") ? "2026-12-15" : field === "expiresAt" ? "2027-12-15T00:00:00Z" : "2026-12-15T00:00:00Z";
    else if (type === "Decimal") example[field] = "250.00";
    else if (type === "Int") example[field] = field === "year" ? 2026 : field === "value" ? 1 : 1;
    else if (type === "BigInt") example[field] = "1024";
    else if (type === "Json") example[field] = { name: "Demo Finance Ltd" };
    else if (field === "email" || field === "destination") example[field] = "citizen@dpms.example";
    else if (field === "currency") example[field] = "USD";
    else if (field === "providerId") example[field] = "credential";
    else if (field === "reference") example[field] = "DEMO-2026-0001";
    else if (field === "certificateNumber") example[field] = "DEMO-DPA-CERT-2026-0001";
    else if (field === "storageKey") example[field] = "demo/fictional-evidence.txt";
    else if (field === "fileName") example[field] = "fictional-evidence.txt";
    else if (field === "mimeType") example[field] = "text/plain";
    else if (field === "tokenHash") example[field] = "<SHA-256 digest of random invitation token>";
    else example[field] = "Demo " + field.replace(/([a-z])([A-Z])/g,"$1 $2").toLowerCase();
  }
  if (m.name === "Invoice") { example.subtotal="250.00"; example.tax="0.00"; example.total="250.00"; }
  if (m.name === "InvoiceItem") { example.quantity=1; example.unitPrice="250.00"; example.amount="250.00"; }
  if (m.name === "QuestionResponse") { example.booleanValue=true; delete example.textValue; delete example.numberValue; }
  if (m.name === "DocumentAttachment") example.complaintId="d0000000-0000-4000-8000-000000000003";
  if (m.name === "DpaRequest") example.organizationId="d0000000-0000-4000-8000-000000000003";
  const start = referenceText.indexOf(`## ${m.name}\n`);
  const point = referenceText.indexOf("**Example:**", start);
  const end = referenceText.indexOf("\n", point);
  referenceText = referenceText.slice(0,point) + "**Example record shape:**\n\n```json\n"+JSON.stringify(example,null,2)+"\n```\n\nForeign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples." + referenceText.slice(end);
}
writeFileSync("docs/model-reference.md",referenceText);
console.info(`Built ${models.length} models and ${Object.keys(enums).length} enums with documentation.`);
