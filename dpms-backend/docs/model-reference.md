# Prisma field reference

Read [database-design.md](database-design.md) first. A foreign key stores the ID of another row. `?` means optional; `[]` means a collection. Required fields with defaults may be omitted when creating a record. Relation collections are virtual Prisma navigation fields, not extra columns. All examples are fictional. Do not return complete database records directly from public APIs.

## User

One account shared across portals; no plain-text password.

**Screens:** All authenticated: `src/data/mockDatabase.js users, organizationAccounts, staffAccounts`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| name | `String` | Required | Name for this string field; see the model purpose and source form above. |
| email | `String` | Required | Email for this string field; see the model purpose and source form above. |
| emailVerified | `Boolean` | Required; has default | Email verified for this boolean field; see the model purpose and source form above. |
| image | `String?` | Optional | Image for this string field; see the model purpose and source form above. |
| phoneNumber | `String?` | Optional | Phone number for this string field; see the model purpose and source form above. |
| phoneNumberVerified | `Boolean` | Required; has default | Phone number verified for this boolean field; see the model purpose and source form above. |
| location | `String?` | Optional | Location for this string field; see the model purpose and source form above. |
| department | `String?` | Optional | Department for this string field; see the model purpose and source form above. |
| status | `AccountStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| twoFactorEnabled | `Boolean` | Required; has default | Two factor enabled for this boolean field; see the model purpose and source form above. |
| deletedAt | `DateTime?` | Optional | deleted at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |

**Relationships:**

- `session_user Session[] @relation("Session_user")`
- `account_user Account[] @relation("Account_user")`
- `twoFactor_user TwoFactor? @relation("TwoFactor_user")`
- `userRole_user UserRole[] @relation("UserRole_user")`
- `organizationContact_user OrganizationContact[] @relation("OrganizationContact_user")`
- `organizationMembership_user OrganizationMembership[] @relation("OrganizationMembership_user")`
- `organizationInvitation_invitedBy OrganizationInvitation[] @relation("OrganizationInvitation_invitedBy")`
- `registrationApplication_submittedBy RegistrationApplication[] @relation("RegistrationApplication_submittedBy")`
- `registrationApplication_reviewer RegistrationApplication[] @relation("RegistrationApplication_reviewer")`
- `registrationApplicationVersion_submittedBy RegistrationApplicationVersion[] @relation("RegistrationApplicationVersion_submittedBy")`
- `applicationReview_reviewer ApplicationReview[] @relation("ApplicationReview_reviewer")`
- `applicationStatusHistory_actor ApplicationStatusHistory[] @relation("ApplicationStatusHistory_actor")`
- `organizationAmendment_requestedBy OrganizationAmendment[] @relation("OrganizationAmendment_requestedBy")`
- `organizationAmendment_reviewer OrganizationAmendment[] @relation("OrganizationAmendment_reviewer")`
- `certificate_issuedBy Certificate[] @relation("Certificate_issuedBy")`
- `certificateStatusHistory_actor CertificateStatusHistory[] @relation("CertificateStatusHistory_actor")`
- `complaint_citizen Complaint[] @relation("Complaint_citizen")`
- `complaint_assignedOfficer Complaint[] @relation("Complaint_assignedOfficer")`
- `complaintStatusHistory_actor ComplaintStatusHistory[] @relation("ComplaintStatusHistory_actor")`
- `complaintResponse_author ComplaintResponse[] @relation("ComplaintResponse_author")`
- `complaintDecision_decidedBy ComplaintDecision[] @relation("ComplaintDecision_decidedBy")`
- `investigationNote_author InvestigationNote[] @relation("InvestigationNote_author")`
- `questionnaireVersion_createdBy QuestionnaireVersion[] @relation("QuestionnaireVersion_createdBy")`
- `complianceSubmission_submittedBy ComplianceSubmission[] @relation("ComplianceSubmission_submittedBy")`
- `complianceSubmission_reviewer ComplianceSubmission[] @relation("ComplianceSubmission_reviewer")`
- `complianceReview_reviewer ComplianceReview[] @relation("ComplianceReview_reviewer")`
- `correctiveAction_assignedTo CorrectiveAction[] @relation("CorrectiveAction_assignedTo")`
- `correctiveAction_createdBy CorrectiveAction[] @relation("CorrectiveAction_createdBy")`
- `complianceStatusHistory_actor ComplianceStatusHistory[] @relation("ComplianceStatusHistory_actor")`
- `dataBreachReport_reportedBy DataBreachReport[] @relation("DataBreachReport_reportedBy")`
- `dataBreachReport_assignedReviewer DataBreachReport[] @relation("DataBreachReport_assignedReviewer")`
- `breachAssessment_reviewer BreachAssessment[] @relation("BreachAssessment_reviewer")`
- `breachStatusHistory_actor BreachStatusHistory[] @relation("BreachStatusHistory_actor")`
- `dpaRequest_createdBy DpaRequest[] @relation("DpaRequest_createdBy")`
- `dpaRequest_recipient DpaRequest[] @relation("DpaRequest_recipient")`
- `dpaRequestResponse_author DpaRequestResponse[] @relation("DpaRequestResponse_author")`
- `payment_paidBy Payment[] @relation("Payment_paidBy")`
- `privacyPolicy_publishedBy PrivacyPolicy[] @relation("PrivacyPolicy_publishedBy")`
- `newsArticle_author NewsArticle[] @relation("NewsArticle_author")`
- `contactEnquiry_submittedBy ContactEnquiry[] @relation("ContactEnquiry_submittedBy")`
- `contactEnquiry_assignedTo ContactEnquiry[] @relation("ContactEnquiry_assignedTo")`
- `notificationRecipient_user NotificationRecipient[] @relation("NotificationRecipient_user")`
- `communicationPreference_user CommunicationPreference[] @relation("CommunicationPreference_user")`
- `document_uploadedBy Document[] @relation("Document_uploadedBy")`
- `correctiveActionEvent_actor CorrectiveActionEvent[] @relation("CorrectiveActionEvent_actor")`
- `correctiveAction_reviewer CorrectiveAction[] @relation("CorrectiveAction_reviewer")`
- `feeSchedule_createdBy FeeSchedule[] @relation("FeeSchedule_createdBy")`
- `contactEnquiryReply_author ContactEnquiryReply[] @relation("ContactEnquiryReply_author")`
- `auditLog_actor AuditLog[] @relation("AuditLog_actor")`

**Constraints and indexes:** `id String @id`; `email String @unique`; `phoneNumber String? @unique`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "auth-demo-001",
  "name": "Demo name",
  "email": "citizen@dpms.example",
  "emailVerified": true,
  "phoneNumberVerified": true,
  "status": "ACTIVE",
  "twoFactorEnabled": false,
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## Session

Better Auth session; token is secret.

**Screens:** All authenticated: `Better Auth core schema`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| expiresAt | `DateTime` | Required | expires at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| token | `String` | Required | Secret session token owned by Better Auth; restrict DB/log access. |
| ipAddress | `String?` | Optional | Ip address for this string field; see the model purpose and source form above. |
| userAgent | `String?` | Optional | User agent for this string field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| mfaVerifiedAt | `DateTime?` | Optional | Server-written proof that this session completed a TOTP or backup-code challenge. Null password-only sessions cannot gain staff privileges merely because the user enrolls MFA elsewhere. |
| userId | `String` | Required | Foreign key to the related user record; PostgreSQL prevents dangling links. |

**Relationships:**

- `user User @relation("Session_user", fields: [userId], references: [id], onDelete: Cascade)`

**Constraints and indexes:** `id String @id`; `token String @unique`; `@@index([userId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "auth-demo-001",
  "expiresAt": "2027-12-15T00:00:00Z",
  "token": "<owned/protected by Better Auth; illustrative placeholder>",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "userId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## Account

Better Auth provider identity and password hash.

**Screens:** All authenticated: `Better Auth core schema`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| accountId | `String` | Required | Foreign key to the related account record; PostgreSQL prevents dangling links. |
| providerId | `String` | Required | Foreign key to the related provider record; PostgreSQL prevents dangling links. |
| accessToken | `String?` | Optional | Access token for this string field; see the model purpose and source form above. |
| refreshToken | `String?` | Optional | Refresh token for this string field; see the model purpose and source form above. |
| idToken | `String?` | Optional | Id token for this string field; see the model purpose and source form above. |
| accessTokenExpiresAt | `DateTime?` | Optional | access token expires at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| refreshTokenExpiresAt | `DateTime?` | Optional | refresh token expires at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| scope | `String?` | Optional | Scope for this string field; see the model purpose and source form above. |
| password | `String?` | Optional | Better Auth credential hash only; never a readable password. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| userId | `String` | Required | Foreign key to the related user record; PostgreSQL prevents dangling links. |

**Relationships:**

- `user User @relation("Account_user", fields: [userId], references: [id], onDelete: Cascade)`

**Constraints and indexes:** `id String @id`; `@@unique([providerId, accountId])`; `@@index([userId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "auth-demo-001",
  "accountId": "auth-demo-001",
  "providerId": "auth-demo-001",
  "password": "<owned/protected by Better Auth; illustrative placeholder>",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "userId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## Verification

Better Auth expiring verification material; plugin-owned value representation.

**Screens:** All authenticated: `Better Auth core schema`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| identifier | `String` | Required | Identifier for this string field; see the model purpose and source form above. |
| value | `String` | Required | Stored value; verification values follow the configured Better Auth flow. No custom production plain-text OTPs. |
| expiresAt | `DateTime` | Required | expires at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |

**Relationships:**

No direct relations.

**Constraints and indexes:** `id String @id`; `@@index([identifier])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "auth-demo-001",
  "identifier": "Demo identifier",
  "value": "<owned/protected by Better Auth; illustrative placeholder>",
  "expiresAt": "2027-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## TwoFactor

Better Auth encrypted TOTP secret and protected backup codes.

**Screens:** All authenticated: `src/features/admin/screens/Admin02TwoFactorAuthentication.tsx; Better Auth twoFactor plugin`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| secret | `String` | Required | Plugin-encrypted TOTP secret. Never expose through APIs or logs. |
| backupCodes | `String` | Required | Plugin-protected backup recovery codes; never expose in record listings. |
| verified | `Boolean` | Required; has default | Verified for this boolean field; see the model purpose and source form above. |
| failedVerificationCount | `Int` | Required; has default | Failed verification count for this int field; see the model purpose and source form above. |
| lockedUntil | `DateTime?` | Optional | locked until; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| userId | `String` | Required | Foreign key to the related user record; PostgreSQL prevents dangling links. |

**Relationships:**

- `user User @relation("TwoFactor_user", fields: [userId], references: [id], onDelete: Cascade)`

**Constraints and indexes:** `id String @id`; `userId String @unique`; `@@index([secret])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "auth-demo-001",
  "secret": "<owned/protected by Better Auth; illustrative placeholder>",
  "backupCodes": "<owned/protected by Better Auth; illustrative placeholder>",
  "verified": false,
  "failedVerificationCount": 1,
  "createdAt": "2026-12-15T00:00:00Z",
  "userId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## Role

Named reusable access role.

**Screens:** DPA Admin, Organizations: `src/services/admin.service.ts; src/services/organization.service.ts`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| name | `String` | Required | Name for this string field; see the model purpose and source form above. |
| description | `String?` | Optional | Description for this string field; see the model purpose and source form above. |
| scope | `String` | Required | Scope for this string field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |

**Relationships:**

- `rolePermission_role RolePermission[] @relation("RolePermission_role")`
- `userRole_role UserRole[] @relation("UserRole_role")`
- `organizationMembership_role OrganizationMembership[] @relation("OrganizationMembership_role")`
- `organizationInvitation_role OrganizationInvitation[] @relation("OrganizationInvitation_role")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `name String @unique`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "name": "Demo name",
  "scope": "Demo scope",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## Permission

Server permission such as complaints.review.

**Screens:** DPA Admin: `src/features/admin/screens/Admin61InternalUsersRolePermissions.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| code | `String` | Required | Code for this string field; see the model purpose and source form above. |
| description | `String` | Required | Description for this string field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |

**Relationships:**

- `rolePermission_permission RolePermission[] @relation("RolePermission_permission")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `code String @unique`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "code": "Demo code",
  "description": "Demo description",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## RolePermission

Many permissions per role.

**Screens:** DPA Admin: `src/features/admin/screens/Admin61InternalUsersRolePermissions.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| roleId | `String` | Required | Foreign key to the related role record; PostgreSQL prevents dangling links. |
| permissionId | `String` | Required | Foreign key to the related permission record; PostgreSQL prevents dangling links. |

**Relationships:**

- `role Role @relation("RolePermission_role", fields: [roleId], references: [id], onDelete: Cascade)`
- `permission Permission @relation("RolePermission_permission", fields: [permissionId], references: [id], onDelete: Cascade)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@unique([roleId, permissionId])`; `@@index([permissionId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "createdAt": "2026-12-15T00:00:00Z",
  "roleId": "d0000000-0000-4000-8000-000000000002",
  "permissionId": "d0000000-0000-4000-8000-000000000002"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## UserRole

Global role assignments; organization roles belong to memberships.

**Screens:** All authenticated: `src/services/admin.service.ts`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| userId | `String` | Required | Foreign key to the related user record; PostgreSQL prevents dangling links. |
| roleId | `String` | Required | Foreign key to the related role record; PostgreSQL prevents dangling links. |

**Relationships:**

- `user User @relation("UserRole_user", fields: [userId], references: [id], onDelete: Restrict)`
- `role Role @relation("UserRole_role", fields: [roleId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@unique([userId, roleId])`; `@@index([roleId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "createdAt": "2026-12-15T00:00:00Z",
  "userId": "auth-demo-001",
  "roleId": "d0000000-0000-4000-8000-000000000002"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## Organization

Current organization identity and public directory profile.

**Screens:** Organizations, Admin, Citizens, Public: `src/features/organizations/screens/RegistrationWizardStep1.tsx–RegistrationWizardStep6.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| slug | `String` | Required | Slug for this string field; see the model purpose and source form above. |
| name | `String` | Required | Name for this string field; see the model purpose and source form above. |
| tradingName | `String?` | Optional | Trading name for this string field; see the model purpose and source form above. |
| type | `String?` | Optional | Type for this string field; see the model purpose and source form above. |
| sector | `String?` | Optional | Sector for this string field; see the model purpose and source form above. |
| registrationNumber | `String?` | Optional | Registration number for this string field; see the model purpose and source form above. |
| licenseNumber | `String?` | Optional | License number for this string field; see the model purpose and source form above. |
| status | `OrganizationStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| email | `String?` | Optional | Email for this string field; see the model purpose and source form above. |
| phone | `String?` | Optional | Phone for this string field; see the model purpose and source form above. |
| alternativePhone | `String?` | Optional | Alternative phone for this string field; see the model purpose and source form above. |
| website | `String?` | Optional | Website for this string field; see the model purpose and source form above. |
| country | `String?` | Optional | Country for this string field; see the model purpose and source form above. |
| region | `String?` | Optional | Region for this string field; see the model purpose and source form above. |
| district | `String?` | Optional | District for this string field; see the model purpose and source form above. |
| city | `String?` | Optional | City for this string field; see the model purpose and source form above. |
| streetAddress | `String?` | Optional | Street address for this string field; see the model purpose and source form above. |
| publicLocation | `String?` | Optional | Public location for this string field; see the model purpose and source form above. |
| dataProtectionRole | `DataProtectionRole?` | Optional | Data protection role for this dataprotectionrole field; see the model purpose and source form above. |
| mainActivities | `String?` | Optional | Main activities for this string field; see the model purpose and source form above. |
| handlesPersonalInformation | `Boolean?` | Optional | Handles personal information for this boolean field; see the model purpose and source form above. |
| personalInformationHandling | `String?` | Optional | Personal information handling for this string field; see the model purpose and source form above. |
| archivedAt | `DateTime?` | Optional | archived at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| revision | `Int` | Required; has default | Optimistic concurrency number: send the last parent value as expectedRevision; accepted updates increment it and stale writes return 409. CorrectiveActionEvent stores that parent's resulting revision as an immutable event sequence. |
| licenseIssuedAt | `DateTime?` | Optional | license issued at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| licenseExpiresAt | `DateTime?` | Optional | license expires at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |

**Relationships:**

- `organizationContact_organization OrganizationContact[] @relation("OrganizationContact_organization")`
- `organizationMembership_organization OrganizationMembership[] @relation("OrganizationMembership_organization")`
- `organizationInvitation_organization OrganizationInvitation[] @relation("OrganizationInvitation_organization")`
- `registrationApplication_organization RegistrationApplication[] @relation("RegistrationApplication_organization")`
- `organizationAmendment_organization OrganizationAmendment[] @relation("OrganizationAmendment_organization")`
- `certificate_organization Certificate[] @relation("Certificate_organization")`
- `complaint_organization Complaint[] @relation("Complaint_organization")`
- `complianceSubmission_organization ComplianceSubmission[] @relation("ComplianceSubmission_organization")`
- `correctiveAction_organization CorrectiveAction[] @relation("CorrectiveAction_organization")`
- `dataBreachReport_organization DataBreachReport[] @relation("DataBreachReport_organization")`
- `dpaRequest_organization DpaRequest[] @relation("DpaRequest_organization")`
- `invoice_organization Invoice[] @relation("Invoice_organization")`
- `privacyPolicy_organization PrivacyPolicy[] @relation("PrivacyPolicy_organization")`
- `document_organization Document[] @relation("Document_organization")`
- `notification_organization Notification[] @relation("Notification_organization")`
- `auditLog_organization AuditLog[] @relation("AuditLog_organization")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `slug String @unique`; `registrationNumber String? @unique`; `@@index([status, createdAt])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "slug": "Demo slug",
  "name": "Demo name",
  "status": "PENDING_APPROVAL",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "revision": 1
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## OrganizationContact

Representative or DPO with optional linked login.

**Screens:** Organizations, Admin: `src/features/organizations/screens/RegistrationWizardStep1.tsx–RegistrationWizardStep6.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| kind | `String` | Required | Kind for this string field; see the model purpose and source form above. |
| name | `String` | Required | Name for this string field; see the model purpose and source form above. |
| position | `String?` | Optional | Position for this string field; see the model purpose and source form above. |
| email | `String?` | Optional | Email for this string field; see the model purpose and source form above. |
| phone | `String?` | Optional | Phone for this string field; see the model purpose and source form above. |
| active | `Boolean` | Required; has default | Active for this boolean field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| organizationId | `String` | Required | Foreign key to the related organization record; PostgreSQL prevents dangling links. |
| userId | `String?` | Optional | Foreign key to the related user record; PostgreSQL prevents dangling links. |

**Relationships:**

- `organization Organization @relation("OrganizationContact_organization", fields: [organizationId], references: [id], onDelete: Restrict)`
- `user User? @relation("OrganizationContact_user", fields: [userId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([organizationId, kind])`; `@@index([userId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "kind": "Demo kind",
  "name": "Demo name",
  "active": true,
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "organizationId": "d0000000-0000-4000-8000-000000000002"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## OrganizationMembership

Many users per organization, role scoped to organization.

**Screens:** Organizations, Admin: `src/features/organizations/screens/UsersAccess.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| status | `MembershipStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| organizationId | `String` | Required | Foreign key to the related organization record; PostgreSQL prevents dangling links. |
| roleId | `String` | Required | Foreign key to the related role record; PostgreSQL prevents dangling links. |
| userId | `String` | Required | Foreign key to the related user record; PostgreSQL prevents dangling links. |

**Relationships:**

- `organization Organization @relation("OrganizationMembership_organization", fields: [organizationId], references: [id], onDelete: Restrict)`
- `role Role @relation("OrganizationMembership_role", fields: [roleId], references: [id], onDelete: Restrict)`
- `user User @relation("OrganizationMembership_user", fields: [userId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@unique([organizationId, userId])`; `@@index([userId, status])`; `@@index([roleId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "status": "PENDING",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "organizationId": "d0000000-0000-4000-8000-000000000002",
  "roleId": "d0000000-0000-4000-8000-000000000002",
  "userId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## OrganizationInvitation

Expiring invitation; store token hash only.

**Screens:** Organizations: `src/features/organizations/screens/UsersAccessInviteUser.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| email | `String` | Required | Email for this string field; see the model purpose and source form above. |
| tokenHash | `String` | Required | Token hash for this string field; see the model purpose and source form above. |
| status | `InvitationStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| expiresAt | `DateTime` | Required | expires at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| acceptedAt | `DateTime?` | Optional | accepted at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| organizationId | `String` | Required | Foreign key to the related organization record; PostgreSQL prevents dangling links. |
| roleId | `String` | Required | Foreign key to the related role record; PostgreSQL prevents dangling links. |
| invitedById | `String` | Required | Foreign key to the related invited by record; PostgreSQL prevents dangling links. |

**Relationships:**

- `organization Organization @relation("OrganizationInvitation_organization", fields: [organizationId], references: [id], onDelete: Restrict)`
- `role Role @relation("OrganizationInvitation_role", fields: [roleId], references: [id], onDelete: Restrict)`
- `invitedBy User @relation("OrganizationInvitation_invitedBy", fields: [invitedById], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `tokenHash String @unique`; `@@index([organizationId, email, status])`; `@@index([roleId])`; `@@index([invitedById])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "email": "citizen@dpms.example",
  "tokenHash": "<SHA-256 digest of random invitation token>",
  "status": "PENDING",
  "expiresAt": "2027-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "organizationId": "d0000000-0000-4000-8000-000000000002",
  "roleId": "d0000000-0000-4000-8000-000000000002",
  "invitedById": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## RegistrationApplication

Registration or renewal workflow; submitted versions retained separately.

**Screens:** Organizations, Admin: `src/features/organizations/screens/RegistrationWizardStep1.tsx–RegistrationWizardStep6.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| reference | `String` | Required | Reference for this string field; see the model purpose and source form above. |
| kind | `ApplicationKind` | Required; has default | Kind for this applicationkind field; see the model purpose and source form above. |
| status | `ApplicationStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| documentsComplete | `Boolean` | Required; has default | Documents complete for this boolean field; see the model purpose and source form above. |
| submittedAt | `DateTime?` | Optional | submitted at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| reviewedAt | `DateTime?` | Optional | reviewed at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| approvedAt | `DateTime?` | Optional | approved at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| draft | `Json` | Required; has default | Schema-validated wizard data. Registration creates immutable submitted versions; complaints/breaches freeze this JSON and typed fields on submit; compliance freezes an answer array and creates typed QuestionResponse rows. Editing rules and merge/replacement semantics are workflow-specific. |
| revision | `Int` | Required; has default | Optimistic concurrency number: send the last parent value as expectedRevision; accepted updates increment it and stale writes return 409. CorrectiveActionEvent stores that parent's resulting revision as an immutable event sequence. |
| organizationId | `String` | Required | Foreign key to the related organization record; PostgreSQL prevents dangling links. |
| submittedById | `String` | Required | Foreign key to the related submitted by record; PostgreSQL prevents dangling links. |
| reviewerId | `String?` | Optional | Foreign key to the related reviewer record; PostgreSQL prevents dangling links. |
| renewalOfId | `String?` | Optional | Foreign key to the related renewal of record; PostgreSQL prevents dangling links. |

**Relationships:**

- `organization Organization @relation("RegistrationApplication_organization", fields: [organizationId], references: [id], onDelete: Restrict)`
- `submittedBy User @relation("RegistrationApplication_submittedBy", fields: [submittedById], references: [id], onDelete: Restrict)`
- `reviewer User? @relation("RegistrationApplication_reviewer", fields: [reviewerId], references: [id], onDelete: Restrict)`
- `renewalOf Certificate? @relation("RegistrationApplication_renewalOf", fields: [renewalOfId], references: [id], onDelete: Restrict)`
- `registrationApplicationVersion_application RegistrationApplicationVersion[] @relation("RegistrationApplicationVersion_application")`
- `applicationStatusHistory_application ApplicationStatusHistory[] @relation("ApplicationStatusHistory_application")`
- `certificate_application Certificate[] @relation("Certificate_application")`
- `dpaRequest_application DpaRequest[] @relation("DpaRequest_application")`
- `invoice_application Invoice[] @relation("Invoice_application")`
- `document_application Document[] @relation("Document_application")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `reference String @unique`; `@@index([organizationId, status])`; `@@index([status, createdAt])`; `@@unique([id, organizationId])`; `@@index([submittedById])`; `@@index([reviewerId])`; `@@index([renewalOfId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "reference": "DEMO-2026-0001",
  "kind": "INITIAL",
  "status": "DRAFT",
  "documentsComplete": false,
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "draft": {
    "name": "Demo Finance Ltd"
  },
  "revision": 1,
  "organizationId": "d0000000-0000-4000-8000-000000000002",
  "submittedById": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## RegistrationApplicationVersion

Immutable six-step form snapshot, preserving original submitted declarations.

**Screens:** Organizations, Admin: `src/features/organizations/screens/RegistrationWizardStep1.tsx–RegistrationWizardStep6.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| version | `Int` | Required | Version for this int field; see the model purpose and source form above. |
| organizationName | `String?` | Optional | Organization name for this string field; see the model purpose and source form above. |
| tradingName | `String?` | Optional | Trading name for this string field; see the model purpose and source form above. |
| organizationType | `String?` | Optional | Organization type for this string field; see the model purpose and source form above. |
| sector | `String?` | Optional | Sector for this string field; see the model purpose and source form above. |
| registrationNumber | `String?` | Optional | Registration number for this string field; see the model purpose and source form above. |
| licenseNumber | `String?` | Optional | License number for this string field; see the model purpose and source form above. |
| website | `String?` | Optional | Website for this string field; see the model purpose and source form above. |
| country | `String?` | Optional | Country for this string field; see the model purpose and source form above. |
| region | `String?` | Optional | Region for this string field; see the model purpose and source form above. |
| district | `String?` | Optional | District for this string field; see the model purpose and source form above. |
| city | `String?` | Optional | City for this string field; see the model purpose and source form above. |
| streetAddress | `String?` | Optional | Street address for this string field; see the model purpose and source form above. |
| email | `String?` | Optional | Email for this string field; see the model purpose and source form above. |
| phone | `String?` | Optional | Phone for this string field; see the model purpose and source form above. |
| alternativePhone | `String?` | Optional | Alternative phone for this string field; see the model purpose and source form above. |
| contactName | `String?` | Optional | Contact name for this string field; see the model purpose and source form above. |
| contactPosition | `String?` | Optional | Contact position for this string field; see the model purpose and source form above. |
| contactEmail | `String?` | Optional | Contact email for this string field; see the model purpose and source form above. |
| contactPhone | `String?` | Optional | Contact phone for this string field; see the model purpose and source form above. |
| dataProtectionRole | `DataProtectionRole?` | Optional | Data protection role for this dataprotectionrole field; see the model purpose and source form above. |
| mainActivities | `String?` | Optional | Main activities for this string field; see the model purpose and source form above. |
| handlesPersonalInformation | `Boolean?` | Optional | Handles personal information for this boolean field; see the model purpose and source form above. |
| personalInformationHandling | `String?` | Optional | Personal information handling for this string field; see the model purpose and source form above. |
| accuracyDeclaration | `Boolean` | Required; has default | Accuracy declaration for this boolean field; see the model purpose and source form above. |
| reviewAcknowledged | `Boolean` | Required; has default | Review acknowledged for this boolean field; see the model purpose and source form above. |
| furtherInformationAcknowledged | `Boolean` | Required; has default | Further information acknowledged for this boolean field; see the model purpose and source form above. |
| declarantName | `String?` | Optional | Declarant name for this string field; see the model purpose and source form above. |
| declarantPosition | `String?` | Optional | Declarant position for this string field; see the model purpose and source form above. |
| signature | `String?` | Optional | Signature for this string field; see the model purpose and source form above. |
| declarationDate | `DateTime?` | Optional | declaration date; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| submittedAt | `DateTime?` | Optional | submitted at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| licenseIssuedAt | `DateTime?` | Optional | license issued at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| licenseExpiresAt | `DateTime?` | Optional | license expires at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| applicationId | `String` | Required | Foreign key to the related application record; PostgreSQL prevents dangling links. |
| submittedById | `String` | Required | Foreign key to the related submitted by record; PostgreSQL prevents dangling links. |

**Relationships:**

- `application RegistrationApplication @relation("RegistrationApplicationVersion_application", fields: [applicationId], references: [id], onDelete: Restrict)`
- `submittedBy User @relation("RegistrationApplicationVersion_submittedBy", fields: [submittedById], references: [id], onDelete: Restrict)`
- `applicationReview_version ApplicationReview[] @relation("ApplicationReview_version")`
- `documentAttachment_applicationVersion DocumentAttachment[] @relation("DocumentAttachment_applicationVersion")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@unique([applicationId, version])`; `@@index([submittedById])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "version": 1,
  "accuracyDeclaration": true,
  "reviewAcknowledged": false,
  "furtherInformationAcknowledged": false,
  "createdAt": "2026-12-15T00:00:00Z",
  "applicationId": "d0000000-0000-4000-8000-000000000002",
  "submittedById": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## ApplicationReview

Version-specific review/approval/rejection decision and reasons.

**Screens:** Admin, Organizations: `src/features/admin/screens/Admin10RegistrationApplicationReviewWorkspace.tsx; Admin15ApplicationDecisionHistory.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| decision | `ApplicationStatus` | Required | Decision for this applicationstatus field; see the model purpose and source form above. |
| notes | `String` | Required | Notes for this string field; see the model purpose and source form above. |
| reviewedAt | `DateTime` | Required; has default | reviewed at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| versionId | `String` | Required | Foreign key to the related version record; PostgreSQL prevents dangling links. |
| reviewerId | `String` | Required | Foreign key to the related reviewer record; PostgreSQL prevents dangling links. |

**Relationships:**

- `version RegistrationApplicationVersion @relation("ApplicationReview_version", fields: [versionId], references: [id], onDelete: Restrict)`
- `reviewer User @relation("ApplicationReview_reviewer", fields: [reviewerId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([versionId, reviewedAt])`; `@@index([reviewerId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "decision": "DRAFT",
  "notes": "Demo notes",
  "reviewedAt": "2026-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z",
  "versionId": "d0000000-0000-4000-8000-000000000002",
  "reviewerId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## ApplicationStatusHistory

Append-only application transition.

**Screens:** Admin, Organizations: `src/features/organizations/screens/ApplicationStatusTracker.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| fromStatus | `ApplicationStatus?` | Optional | from status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| toStatus | `ApplicationStatus` | Required | to status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| reason | `String?` | Optional | Reason for this string field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| applicationId | `String` | Required | Foreign key to the related application record; PostgreSQL prevents dangling links. |
| actorId | `String` | Required | Foreign key to the related actor record; PostgreSQL prevents dangling links. |

**Relationships:**

- `application RegistrationApplication @relation("ApplicationStatusHistory_application", fields: [applicationId], references: [id], onDelete: Restrict)`
- `actor User @relation("ApplicationStatusHistory_actor", fields: [actorId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([applicationId, createdAt])`; `@@index([actorId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "toStatus": "DRAFT",
  "createdAt": "2026-12-15T00:00:00Z",
  "applicationId": "d0000000-0000-4000-8000-000000000002",
  "actorId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## OrganizationAmendment

Proposed field changes and review before current profile is changed.

**Screens:** Admin, Organizations: `src/features/admin/screens/Admin08OrganizationRecordAmendments.tsx; src/features/organizations/screens/RegistrationDetailsRequestAmendment.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| reference | `String` | Required | Reference for this string field; see the model purpose and source form above. |
| proposedChanges | `Json` | Required | proposed changes; a structured snapshot/change object validated by the future service, never credentials. |
| reason | `String` | Required | Reason for this string field; see the model purpose and source form above. |
| status | `ApplicationStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| decisionNotes | `String?` | Optional | Decision notes for this string field; see the model purpose and source form above. |
| reviewedAt | `DateTime?` | Optional | reviewed at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| baseRevision | `Int` | Required; has default | Organization revision when an amendment was proposed. Approval checks this revision so a stale amendment cannot overwrite later accepted profile changes. |
| organizationId | `String` | Required | Foreign key to the related organization record; PostgreSQL prevents dangling links. |
| requestedById | `String` | Required | Foreign key to the related requested by record; PostgreSQL prevents dangling links. |
| reviewerId | `String?` | Optional | Foreign key to the related reviewer record; PostgreSQL prevents dangling links. |

**Relationships:**

- `organization Organization @relation("OrganizationAmendment_organization", fields: [organizationId], references: [id], onDelete: Restrict)`
- `requestedBy User @relation("OrganizationAmendment_requestedBy", fields: [requestedById], references: [id], onDelete: Restrict)`
- `reviewer User? @relation("OrganizationAmendment_reviewer", fields: [reviewerId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `reference String @unique`; `@@index([organizationId, status])`; `@@index([requestedById])`; `@@index([reviewerId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "reference": "DEMO-2026-0001",
  "proposedChanges": {
    "name": "Demo Finance Ltd"
  },
  "reason": "Demo reason",
  "status": "DRAFT",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "baseRevision": 1,
  "organizationId": "d0000000-0000-4000-8000-000000000002",
  "requestedById": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## Certificate

Issued certificate with direct ID and public-number lookup.

**Screens:** All four: `src/data/mockDatabase.d.ts DemoCertificate; src/features/admin/screens/Admin18CertificateDetailsVerification.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| certificateNumber | `String` | Required | Certificate number for this string field; see the model purpose and source form above. |
| verificationReference | `String` | Required | Verification reference for this string field; see the model purpose and source form above. |
| status | `CertificateStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| issuedAt | `DateTime` | Required | issued at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| expiresAt | `DateTime` | Required | expires at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| organizationName | `String?` | Optional | Organization name for this string field; see the model purpose and source form above. |
| organizationRegistrationNumber | `String?` | Optional | Accepted organization registration number captured at certificate issuance. It stays frozen when the current profile changes; legacy rows use the best available migration snapshot. |
| revision | `Int` | Required; has default | Optimistic concurrency number: send the last parent value as expectedRevision; accepted updates increment it and stale writes return 409. CorrectiveActionEvent stores that parent's resulting revision as an immutable event sequence. |
| organizationId | `String` | Required | Foreign key to the related organization record; PostgreSQL prevents dangling links. |
| applicationId | `String` | Required | Foreign key to the related application record; PostgreSQL prevents dangling links. |
| issuedById | `String` | Required | Foreign key to the related issued by record; PostgreSQL prevents dangling links. |
| supersededById | `String?` | Optional | Foreign key to the related superseded by record; PostgreSQL prevents dangling links. |

**Relationships:**

- `registrationApplication_renewalOf RegistrationApplication[] @relation("RegistrationApplication_renewalOf")`
- `organization Organization @relation("Certificate_organization", fields: [organizationId], references: [id], onDelete: Restrict)`
- `application RegistrationApplication @relation("Certificate_application", fields: [applicationId], references: [id], onDelete: Restrict)`
- `issuedBy User @relation("Certificate_issuedBy", fields: [issuedById], references: [id], onDelete: Restrict)`
- `certificateStatusHistory_certificate CertificateStatusHistory[] @relation("CertificateStatusHistory_certificate")`
- `supersededBy Certificate? @relation("Certificate_supersededBy", fields: [supersededById], references: [id], onDelete: Restrict)`
- `certificate_supersededBy Certificate? @relation("Certificate_supersededBy")`
- `invoice_certificate Invoice[] @relation("Invoice_certificate")`
- `documentAttachment_certificate DocumentAttachment[] @relation("DocumentAttachment_certificate")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `certificateNumber String @unique`; `verificationReference String @unique`; `supersededById String? @unique @db.Uuid`; `@@index([organizationId, expiresAt])`; `@@index([status, expiresAt])`; `@@unique([applicationId])`; `@@unique([id, organizationId])`; `@@index([issuedById])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "certificateNumber": "DEMO-DPA-CERT-2026-0001",
  "verificationReference": "Demo verification reference",
  "status": "ACTIVE",
  "issuedAt": "2026-12-15T00:00:00Z",
  "expiresAt": "2027-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "revision": 1,
  "organizationId": "d0000000-0000-4000-8000-000000000002",
  "applicationId": "d0000000-0000-4000-8000-000000000002",
  "issuedById": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## CertificateStatusHistory

Suspension, reinstatement or revocation decision, with retained reason.

**Screens:** Admin, Organizations, Public verification projection: `src/features/organizations/screens/CertificateRenewalSuspended.tsx; src/features/introduction/screens/CertificateSuspendedScreen.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| fromStatus | `CertificateStatus?` | Optional | from status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| toStatus | `CertificateStatus` | Required | to status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| reason | `String` | Required | Reason for this string field; see the model purpose and source form above. |
| effectiveAt | `DateTime` | Required | effective at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| endsAt | `DateTime?` | Optional | ends at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| certificateId | `String` | Required | Foreign key to the related certificate record; PostgreSQL prevents dangling links. |
| actorId | `String` | Required | Foreign key to the related actor record; PostgreSQL prevents dangling links. |

**Relationships:**

- `certificate Certificate @relation("CertificateStatusHistory_certificate", fields: [certificateId], references: [id], onDelete: Restrict)`
- `actor User @relation("CertificateStatusHistory_actor", fields: [actorId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([certificateId, createdAt])`; `@@index([actorId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "toStatus": "ACTIVE",
  "reason": "Demo reason",
  "effectiveAt": "2026-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z",
  "certificateId": "d0000000-0000-4000-8000-000000000002",
  "actorId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## ComplaintCategory

Reusable citizen complaint category.

**Screens:** Citizens, Admin: `src/features/citizens/screens/ComplaintCategory.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| code | `String` | Required | Code for this string field; see the model purpose and source form above. |
| name | `String` | Required | Name for this string field; see the model purpose and source form above. |
| active | `Boolean` | Required; has default | Active for this boolean field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |

**Relationships:**

- `complaint_category Complaint[] @relation("Complaint_category")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `code String @unique`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "code": "Demo code",
  "name": "Demo name",
  "active": true,
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## Complaint

Complaint draft and case; unknown organizations allowed.

**Screens:** Citizens, Admin, Organizations: `src/features/citizens/screens/ComplainantInformation.tsx, IncidentDetails.tsx, ImpactOnAffectedPerson.tsx, RequestedAction.tsx, DeclarationAndConsent.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| reference | `String` | Required | Reference for this string field; see the model purpose and source form above. |
| status | `ComplaintStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| reportedOrganizationName | `String?` | Optional | Reported organization name for this string field; see the model purpose and source form above. |
| reportedOrganizationContact | `String?` | Optional | Reported organization contact for this string field; see the model purpose and source form above. |
| complainantName | `String?` | Optional | Complainant name for this string field; see the model purpose and source form above. |
| complainantEmail | `String?` | Optional | Complainant email for this string field; see the model purpose and source form above. |
| complainantPhone | `String?` | Optional | Complainant phone for this string field; see the model purpose and source form above. |
| complainantLocation | `String?` | Optional | Complainant location for this string field; see the model purpose and source form above. |
| preferredContact | `Channel?` | Optional | Preferred contact for this channel field; see the model purpose and source form above. |
| onBehalfOfAnother | `Boolean` | Required; has default | On behalf of another for this boolean field; see the model purpose and source form above. |
| representativeRelationship | `String?` | Optional | Representative relationship for this string field; see the model purpose and source form above. |
| incidentDate | `DateTime?` | Optional | incident date; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| awarenessDate | `DateTime?` | Optional | awareness date; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| channels | `String[]` | Required | channels; a set of selected labels/values stored as a PostgreSQL array (empty array when none). |
| otherChannel | `String?` | Optional | Other channel for this string field; see the model purpose and source form above. |
| personalDataCategories | `String[]` | Required | personal data categories; a set of selected labels/values stored as a PostgreSQL array (empty array when none). |
| otherPersonalData | `String?` | Optional | Other personal data for this string field; see the model purpose and source form above. |
| incidentDescription | `String?` | Optional | Incident description for this string field; see the model purpose and source form above. |
| impactTypes | `String[]` | Required | impact types; a set of selected labels/values stored as a PostgreSQL array (empty array when none). |
| impactDescription | `String?` | Optional | Impact description for this string field; see the model purpose and source form above. |
| affectedPersonsDescription | `String?` | Optional | Affected persons description for this string field; see the model purpose and source form above. |
| requestedActions | `String[]` | Required | requested actions; a set of selected labels/values stored as a PostgreSQL array (empty array when none). |
| otherRequestedAction | `String?` | Optional | Other requested action for this string field; see the model purpose and source form above. |
| previousContactDetails | `String?` | Optional | Previous contact details for this string field; see the model purpose and source form above. |
| accuracyDeclaration | `Boolean` | Required; has default | Accuracy declaration for this boolean field; see the model purpose and source form above. |
| consentToProcess | `Boolean` | Required; has default | Consent to process for this boolean field; see the model purpose and source form above. |
| consentToShare | `Boolean` | Required; has default | Consent to share for this boolean field; see the model purpose and source form above. |
| declarantName | `String?` | Optional | Declarant name for this string field; see the model purpose and source form above. |
| signature | `String?` | Optional | Signature for this string field; see the model purpose and source form above. |
| declarationDate | `DateTime?` | Optional | declaration date; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| submittedAt | `DateTime?` | Optional | submitted at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| resolvedAt | `DateTime?` | Optional | resolved at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| discoveredHow | `String?` | Optional | Discovered how for this string field; see the model purpose and source form above. |
| ongoing | `Boolean?` | Optional | Ongoing for this boolean field; see the model purpose and source form above. |
| contactedOrganization | `Boolean?` | Optional | Contacted organization for this boolean field; see the model purpose and source form above. |
| organizationContactResponse | `String?` | Optional | Organization contact response for this string field; see the model purpose and source form above. |
| additionalComments | `String?` | Optional | Additional comments for this string field; see the model purpose and source form above. |
| draft | `Json` | Required; has default | Schema-validated wizard data. Registration creates immutable submitted versions; complaints/breaches freeze this JSON and typed fields on submit; compliance freezes an answer array and creates typed QuestionResponse rows. Editing rules and merge/replacement semantics are workflow-specific. |
| revision | `Int` | Required; has default | Optimistic concurrency number: send the last parent value as expectedRevision; accepted updates increment it and stale writes return 409. CorrectiveActionEvent stores that parent's resulting revision as an immutable event sequence. |
| categoryExplanation | `String?` | Optional | Citizen explanation required when the selected complaint category code is other. Frozen with the submitted form. |
| organizationSummary | `String?` | Optional | Assigned staff-authored text explicitly approved for organization access. Complaint original citizen data/internal notes and breach internal findings/recommendations are not included automatically. |
| disclosedAt | `DateTime?` | Optional | Time an assigned independent officer disclosed the summary. Requires a known respondent and submitted sharing consent; the disclosure is retained. |
| outcomeCommunicatedAt | `DateTime?` | Optional | Explicit communication time that permits external views of a resolved decision. Recording resolution alone does not expose it. |
| closedAt | `DateTime?` | Optional | Terminal closure time after required outcome communication (complaint) or current assessment/follow-up completion (breach). Closing never overwrites retained decisions or original submissions. |
| citizenId | `String` | Required | Foreign key to the related citizen record; PostgreSQL prevents dangling links. |
| organizationId | `String?` | Optional | Foreign key to the related organization record; PostgreSQL prevents dangling links. |
| categoryId | `String?` | Optional | Foreign key to the related category record; PostgreSQL prevents dangling links. |
| assignedOfficerId | `String?` | Optional | Foreign key to the related assigned officer record; PostgreSQL prevents dangling links. |

**Relationships:**

- `citizen User @relation("Complaint_citizen", fields: [citizenId], references: [id], onDelete: Restrict)`
- `organization Organization? @relation("Complaint_organization", fields: [organizationId], references: [id], onDelete: Restrict)`
- `category ComplaintCategory? @relation("Complaint_category", fields: [categoryId], references: [id], onDelete: Restrict)`
- `assignedOfficer User? @relation("Complaint_assignedOfficer", fields: [assignedOfficerId], references: [id], onDelete: Restrict)`
- `complaintStatusHistory_complaint ComplaintStatusHistory[] @relation("ComplaintStatusHistory_complaint")`
- `complaintResponse_complaint ComplaintResponse[] @relation("ComplaintResponse_complaint")`
- `complaintDecision_complaint ComplaintDecision[] @relation("ComplaintDecision_complaint")`
- `investigationNote_complaint InvestigationNote[] @relation("InvestigationNote_complaint")`
- `dpaRequest_complaint DpaRequest[] @relation("DpaRequest_complaint")`
- `document_complaint Document[] @relation("Document_complaint")`
- `documentAttachment_complaint DocumentAttachment[] @relation("DocumentAttachment_complaint")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `reference String @unique`; `@@index([citizenId, createdAt])`; `@@index([organizationId, status])`; `@@index([assignedOfficerId, status])`; `@@index([status, createdAt])`; `@@index([categoryId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "reference": "DEMO-2026-0001",
  "status": "DRAFT",
  "onBehalfOfAnother": false,
  "channels": [],
  "personalDataCategories": [],
  "impactTypes": [],
  "requestedActions": [],
  "accuracyDeclaration": true,
  "consentToProcess": true,
  "consentToShare": true,
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "draft": {
    "name": "Demo Finance Ltd"
  },
  "revision": 1,
  "citizenId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## ComplaintStatusHistory

Complaint timeline with actor and reason.

**Screens:** Citizens, Admin, Organizations: `src/features/citizens/screens/ComplaintTrackingDetails.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| fromStatus | `ComplaintStatus?` | Optional | from status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| toStatus | `ComplaintStatus` | Required | to status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| reason | `String?` | Optional | Reason for this string field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| complaintId | `String` | Required | Foreign key to the related complaint record; PostgreSQL prevents dangling links. |
| actorId | `String` | Required | Foreign key to the related actor record; PostgreSQL prevents dangling links. |

**Relationships:**

- `complaint Complaint @relation("ComplaintStatusHistory_complaint", fields: [complaintId], references: [id], onDelete: Restrict)`
- `actor User @relation("ComplaintStatusHistory_actor", fields: [actorId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([complaintId, createdAt])`; `@@index([actorId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "toStatus": "DRAFT",
  "createdAt": "2026-12-15T00:00:00Z",
  "complaintId": "d0000000-0000-4000-8000-000000000002",
  "actorId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## ComplaintResponse

Separate citizen and organization responses; never overwrite previous reply.

**Screens:** Citizens, Organizations, Admin: `src/features/citizens/screens/AdditionalInformationResponse.tsx; src/features/organizations/screens/ComplaintDetails.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| body | `String` | Required | Body for this string field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| source | `String?` | Optional | Frozen complaint reply origin: CITIZEN or ORGANIZATION. Nullable for pre-workflow legacy records; never supplied as client authority. |
| complaintId | `String` | Required | Foreign key to the related complaint record; PostgreSQL prevents dangling links. |
| authorId | `String` | Required | Foreign key to the related author record; PostgreSQL prevents dangling links. |
| requestId | `String?` | Optional | Foreign key to the related request record; PostgreSQL prevents dangling links. |

**Relationships:**

- `complaint Complaint @relation("ComplaintResponse_complaint", fields: [complaintId], references: [id], onDelete: Restrict)`
- `author User @relation("ComplaintResponse_author", fields: [authorId], references: [id], onDelete: Restrict)`
- `request DpaRequest? @relation("ComplaintResponse_request", fields: [requestId], references: [id], onDelete: Restrict)`
- `documentAttachment_complaintResponse DocumentAttachment[] @relation("DocumentAttachment_complaintResponse")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([complaintId, createdAt])`; `@@index([authorId])`; `@@index([requestId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "body": "Demo body",
  "createdAt": "2026-12-15T00:00:00Z",
  "complaintId": "d0000000-0000-4000-8000-000000000002",
  "authorId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## ComplaintDecision

Retained resolution and final outcome.

**Screens:** Citizens, Admin: `src/features/admin/screens/Admin33ComplaintResolutionAndClosure.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| outcome | `String` | Required | Outcome for this string field; see the model purpose and source form above. |
| reason | `String` | Required | Reason for this string field; see the model purpose and source form above. |
| remedies | `String?` | Optional | Remedies for this string field; see the model purpose and source form above. |
| decidedAt | `DateTime` | Required | decided at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| complaintId | `String` | Required | Foreign key to the related complaint record; PostgreSQL prevents dangling links. |
| decidedById | `String` | Required | Foreign key to the related decided by record; PostgreSQL prevents dangling links. |

**Relationships:**

- `complaint Complaint @relation("ComplaintDecision_complaint", fields: [complaintId], references: [id], onDelete: Restrict)`
- `decidedBy User @relation("ComplaintDecision_decidedBy", fields: [decidedById], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([complaintId, decidedAt])`; `@@index([decidedById])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "outcome": "Demo outcome",
  "reason": "Demo reason",
  "decidedAt": "2026-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z",
  "complaintId": "d0000000-0000-4000-8000-000000000002",
  "decidedById": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## InvestigationNote

Internal investigation evidence/notes distinct from public outcome.

**Screens:** DPA Admin: `src/features/admin/screens/Admin28InvestigationWorkspace.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| body | `String` | Required | Body for this string field; see the model purpose and source form above. |
| occurredAt | `DateTime` | Required | occurred at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| complaintId | `String` | Required | Foreign key to the related complaint record; PostgreSQL prevents dangling links. |
| authorId | `String` | Required | Foreign key to the related author record; PostgreSQL prevents dangling links. |

**Relationships:**

- `complaint Complaint @relation("InvestigationNote_complaint", fields: [complaintId], references: [id], onDelete: Restrict)`
- `author User @relation("InvestigationNote_author", fields: [authorId], references: [id], onDelete: Restrict)`
- `documentAttachment_investigationNote DocumentAttachment[] @relation("DocumentAttachment_investigationNote")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([complaintId, createdAt])`; `@@index([authorId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "body": "Demo body",
  "occurredAt": "2026-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z",
  "complaintId": "d0000000-0000-4000-8000-000000000002",
  "authorId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## Questionnaire

Reusable questionnaire identity.

**Screens:** Admin, Organizations: `src/features/admin/screens/Admin41ComplianceQuestionnaireBuilder.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| code | `String` | Required | Code for this string field; see the model purpose and source form above. |
| title | `String` | Required | Title for this string field; see the model purpose and source form above. |
| description | `String?` | Optional | Description for this string field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |

**Relationships:**

- `questionnaireVersion_questionnaire QuestionnaireVersion[] @relation("QuestionnaireVersion_questionnaire")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `code String @unique`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "code": "Demo code",
  "title": "Demo title",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## QuestionnaireVersion

Published immutable definition version.

**Screens:** Admin, Organizations: `src/features/organizations/screens/ComplianceResponseReviewVersion10.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| version | `Int` | Required | Version for this int field; see the model purpose and source form above. |
| status | `PublicationStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| publishedAt | `DateTime?` | Optional | published at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| revision | `Int` | Required; has default | Optimistic concurrency number: send the last parent value as expectedRevision; accepted updates increment it and stale writes return 409. CorrectiveActionEvent stores that parent's resulting revision as an immutable event sequence. |
| title | `String?` | Optional | Title for this string field; see the model purpose and source form above. |
| description | `String?` | Optional | Description for this string field; see the model purpose and source form above. |
| dueAt | `DateTime?` | Optional | due at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| questionnaireId | `String` | Required | Foreign key to the related questionnaire record; PostgreSQL prevents dangling links. |
| createdById | `String` | Required | Foreign key to the related created by record; PostgreSQL prevents dangling links. |

**Relationships:**

- `questionnaire Questionnaire @relation("QuestionnaireVersion_questionnaire", fields: [questionnaireId], references: [id], onDelete: Restrict)`
- `createdBy User @relation("QuestionnaireVersion_createdBy", fields: [createdById], references: [id], onDelete: Restrict)`
- `question_version Question[] @relation("Question_version")`
- `complianceSubmission_version ComplianceSubmission[] @relation("ComplianceSubmission_version")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@unique([questionnaireId, version])`; `@@index([createdById])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "version": 1,
  "status": "DRAFT",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "revision": 1,
  "questionnaireId": "d0000000-0000-4000-8000-000000000002",
  "createdById": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## Question

Typed reusable question attached to exact version.

**Screens:** Admin, Organizations: `src/features/organizations/screens/ComplianceQuestionnaire.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| code | `String` | Required | Code for this string field; see the model purpose and source form above. |
| position | `Int` | Required | Position for this int field; see the model purpose and source form above. |
| text | `String` | Required | Text for this string field; see the model purpose and source form above. |
| type | `QuestionType` | Required | Type for this questiontype field; see the model purpose and source form above. |
| required | `Boolean` | Required; has default | Required for this boolean field; see the model purpose and source form above. |
| helpText | `String?` | Optional | Help text for this string field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| evidenceRequired | `Boolean` | Required; has default | Require private supporting document IDs in addition to a supplied scalar/choice answer. FILE answers use uploaded IDs as their primary value. |
| format | `String?` | Optional | Optional DATE validation for a SHORT_TEXT question, accepting real YYYY-MM-DD dates without adding an eighth answer enum type. |
| versionId | `String` | Required | Foreign key to the related version record; PostgreSQL prevents dangling links. |

**Relationships:**

- `version QuestionnaireVersion @relation("Question_version", fields: [versionId], references: [id], onDelete: Restrict)`
- `questionOption_question QuestionOption[] @relation("QuestionOption_question")`
- `questionResponse_question QuestionResponse[] @relation("QuestionResponse_question")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@unique([versionId, code])`; `@@unique([id, versionId])`; `@@unique([versionId, position])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "code": "Demo code",
  "position": 1,
  "text": "Demo text",
  "type": "YES_NO",
  "required": false,
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "evidenceRequired": false,
  "versionId": "d0000000-0000-4000-8000-000000000002"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## QuestionOption

Selectable options with stable values.

**Screens:** Admin, Organizations: `src/features/organizations/screens/ComplianceQuestionnaire.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| value | `String` | Required | Stored value; verification values follow the configured Better Auth flow. No custom production plain-text OTPs. |
| label | `String` | Required | Label for this string field; see the model purpose and source form above. |
| position | `Int` | Required | Position for this int field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| questionId | `String` | Required | Foreign key to the related question record; PostgreSQL prevents dangling links. |

**Relationships:**

- `question Question @relation("QuestionOption_question", fields: [questionId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@unique([questionId, value])`; `@@unique([questionId, position])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "value": "Demo value",
  "label": "Demo label",
  "position": 1,
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "questionId": "d0000000-0000-4000-8000-000000000002"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## ComplianceSubmission

One organization attempt/version; prior submissions preserved.

**Screens:** Organizations, Admin: `src/features/organizations/screens/ComplianceQuestionnaire.tsx; src/features/admin/screens/Admin44ComplianceSubmissionReview.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| reference | `String` | Required | Reference for this string field; see the model purpose and source form above. |
| period | `String` | Required | Period for this string field; see the model purpose and source form above. |
| attempt | `Int` | Required; has default | Attempt for this int field; see the model purpose and source form above. |
| status | `ComplianceStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| dueAt | `DateTime?` | Optional | due at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| submittedAt | `DateTime?` | Optional | submitted at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| revision | `Int` | Required; has default | Optimistic concurrency number: send the last parent value as expectedRevision; accepted updates increment it and stale writes return 409. CorrectiveActionEvent stores that parent's resulting revision as an immutable event sequence. |
| draft | `Json` | Required; has default | Schema-validated wizard data. Registration creates immutable submitted versions; complaints/breaches freeze this JSON and typed fields on submit; compliance freezes an answer array and creates typed QuestionResponse rows. Editing rules and merge/replacement semantics are workflow-specific. |
| organizationId | `String` | Required | Foreign key to the related organization record; PostgreSQL prevents dangling links. |
| versionId | `String` | Required | Foreign key to the related version record; PostgreSQL prevents dangling links. |
| submittedById | `String` | Required | Foreign key to the related submitted by record; PostgreSQL prevents dangling links. |
| reviewerId | `String?` | Optional | Foreign key to the related reviewer record; PostgreSQL prevents dangling links. |
| previousId | `String?` | Optional | Unique previous compliance attempt requiring changes. The successor has the same organization, definition and period, attempt+1, fresh evidence and its own immutable submitted answers. |

**Relationships:**

- `organization Organization @relation("ComplianceSubmission_organization", fields: [organizationId], references: [id], onDelete: Restrict)`
- `version QuestionnaireVersion @relation("ComplianceSubmission_version", fields: [versionId], references: [id], onDelete: Restrict)`
- `submittedBy User @relation("ComplianceSubmission_submittedBy", fields: [submittedById], references: [id], onDelete: Restrict)`
- `reviewer User? @relation("ComplianceSubmission_reviewer", fields: [reviewerId], references: [id], onDelete: Restrict)`
- `questionResponse_submission QuestionResponse[] @relation("QuestionResponse_submission")`
- `complianceReview_submission ComplianceReview[] @relation("ComplianceReview_submission")`
- `complianceStatusHistory_submission ComplianceStatusHistory[] @relation("ComplianceStatusHistory_submission")`
- `dpaRequest_submission DpaRequest[] @relation("DpaRequest_submission")`
- `previous ComplianceSubmission? @relation("ComplianceSubmission_previous", fields: [previousId], references: [id], onDelete: Restrict)`
- `complianceSubmission_previous ComplianceSubmission? @relation("ComplianceSubmission_previous")`
- `document_submission Document[] @relation("Document_submission")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `reference String @unique`; `previousId String? @unique @db.Uuid`; `@@unique([organizationId, versionId, period, attempt])`; `@@unique([id, versionId])`; `@@index([status, dueAt])`; `@@unique([id, organizationId])`; `@@index([versionId])`; `@@index([submittedById])`; `@@index([reviewerId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "reference": "DEMO-2026-0001",
  "period": "Demo period",
  "attempt": 1,
  "status": "DRAFT",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "revision": 1,
  "draft": {
    "name": "Demo Finance Ltd"
  },
  "organizationId": "d0000000-0000-4000-8000-000000000002",
  "versionId": "d0000000-0000-4000-8000-000000000002",
  "submittedById": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## QuestionResponse

Typed scalar answer or list, tied to submission and question same version.

**Screens:** Organizations, Admin: `src/features/organizations/screens/ComplianceQuestionnaire.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| textValue | `String?` | Optional | Text value for this string field; see the model purpose and source form above. |
| numberValue | `Decimal?` | Optional | number value; exact base-10 numeric storage avoids floating point rounding. |
| booleanValue | `Boolean?` | Optional | Boolean value for this boolean field; see the model purpose and source form above. |
| selectedValues | `String[]` | Required | selected values; a set of selected labels/values stored as a PostgreSQL array (empty array when none). |
| versionId | `String` | Required | Foreign key to the related version record; PostgreSQL prevents dangling links. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| submissionId | `String` | Required | Foreign key to the related submission record; PostgreSQL prevents dangling links. |
| questionId | `String` | Required | Foreign key to the related question record; PostgreSQL prevents dangling links. |

**Relationships:**

- `submission ComplianceSubmission @relation("QuestionResponse_submission", fields: [submissionId], references: [id], onDelete: Restrict)`
- `question Question @relation("QuestionResponse_question", fields: [questionId], references: [id], onDelete: Restrict)`
- `documentAttachment_questionResponse DocumentAttachment[] @relation("DocumentAttachment_questionResponse")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@unique([submissionId, questionId])`; `@@index([questionId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "selectedValues": [],
  "versionId": "d0000000-0000-4000-8000-000000000002",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "submissionId": "d0000000-0000-4000-8000-000000000002",
  "questionId": "d0000000-0000-4000-8000-000000000002",
  "booleanValue": true
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## ComplianceReview

Successive review versions with assessment findings.

**Screens:** Admin, Organizations: `src/features/admin/screens/Admin44ComplianceSubmissionReview.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| version | `Int` | Required | Version for this int field; see the model purpose and source form above. |
| decision | `ComplianceStatus` | Required | Decision for this compliancestatus field; see the model purpose and source form above. |
| findings | `String` | Required | Findings for this string field; see the model purpose and source form above. |
| score | `Decimal?` | Optional | score; exact base-10 numeric storage avoids floating point rounding. |
| reviewedAt | `DateTime` | Required | reviewed at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| submissionId | `String` | Required | Foreign key to the related submission record; PostgreSQL prevents dangling links. |
| reviewerId | `String` | Required | Foreign key to the related reviewer record; PostgreSQL prevents dangling links. |

**Relationships:**

- `submission ComplianceSubmission @relation("ComplianceReview_submission", fields: [submissionId], references: [id], onDelete: Restrict)`
- `reviewer User @relation("ComplianceReview_reviewer", fields: [reviewerId], references: [id], onDelete: Restrict)`
- `correctiveAction_review CorrectiveAction[] @relation("CorrectiveAction_review")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@unique([submissionId, version])`; `@@index([reviewerId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "version": 1,
  "decision": "DRAFT",
  "findings": "Demo findings",
  "reviewedAt": "2026-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z",
  "submissionId": "d0000000-0000-4000-8000-000000000002",
  "reviewerId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## CorrectiveAction

Assigned remediation task with evidence and deadline.

**Screens:** Admin, Organizations: `src/features/admin/screens/Admin45CorrectiveActionManagement.tsx; src/features/organizations/screens/CorrectiveActions.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| reference | `String` | Required | Reference for this string field; see the model purpose and source form above. |
| title | `String` | Required | Title for this string field; see the model purpose and source form above. |
| description | `String` | Required | Description for this string field; see the model purpose and source form above. |
| status | `CorrectiveActionStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| dueAt | `DateTime` | Required | due at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| completedAt | `DateTime?` | Optional | completed at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| verifiedAt | `DateTime?` | Optional | verified at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| revision | `Int` | Required; has default | Optimistic concurrency number: send the last parent value as expectedRevision; accepted updates increment it and stale writes return 409. CorrectiveActionEvent stores that parent's resulting revision as an immutable event sequence. |
| organizationId | `String` | Required | Foreign key to the related organization record; PostgreSQL prevents dangling links. |
| reviewId | `String` | Required | Foreign key to the related review record; PostgreSQL prevents dangling links. |
| assignedToId | `String?` | Optional | Foreign key to the related assigned to record; PostgreSQL prevents dangling links. |
| createdById | `String` | Required | Foreign key to the related created by record; PostgreSQL prevents dangling links. |
| reviewerId | `String?` | Optional | Foreign key to the related reviewer record; PostgreSQL prevents dangling links. |

**Relationships:**

- `organization Organization @relation("CorrectiveAction_organization", fields: [organizationId], references: [id], onDelete: Restrict)`
- `review ComplianceReview @relation("CorrectiveAction_review", fields: [reviewId], references: [id], onDelete: Restrict)`
- `assignedTo User? @relation("CorrectiveAction_assignedTo", fields: [assignedToId], references: [id], onDelete: Restrict)`
- `createdBy User @relation("CorrectiveAction_createdBy", fields: [createdById], references: [id], onDelete: Restrict)`
- `correctiveActionEvent_action CorrectiveActionEvent[] @relation("CorrectiveActionEvent_action")`
- `reviewer User? @relation("CorrectiveAction_reviewer", fields: [reviewerId], references: [id], onDelete: Restrict)`
- `document_correctiveAction Document[] @relation("Document_correctiveAction")`
- `documentAttachment_correctiveAction DocumentAttachment[] @relation("DocumentAttachment_correctiveAction")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `reference String @unique`; `@@index([organizationId, status, dueAt])`; `@@unique([id, organizationId])`; `@@index([reviewId])`; `@@index([assignedToId])`; `@@index([createdById])`; `@@index([reviewerId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "reference": "DEMO-2026-0001",
  "title": "Demo title",
  "description": "Demo description",
  "status": "OPEN",
  "dueAt": "2026-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "revision": 1,
  "organizationId": "d0000000-0000-4000-8000-000000000002",
  "reviewId": "d0000000-0000-4000-8000-000000000002",
  "createdById": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## ComplianceStatusHistory

Compliance submission transition timeline.

**Screens:** Admin, Organizations: `src/features/organizations/screens/ComplianceOverview.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| fromStatus | `ComplianceStatus?` | Optional | from status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| toStatus | `ComplianceStatus` | Required | to status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| reason | `String?` | Optional | Reason for this string field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| submissionId | `String` | Required | Foreign key to the related submission record; PostgreSQL prevents dangling links. |
| actorId | `String` | Required | Foreign key to the related actor record; PostgreSQL prevents dangling links. |

**Relationships:**

- `submission ComplianceSubmission @relation("ComplianceStatusHistory_submission", fields: [submissionId], references: [id], onDelete: Restrict)`
- `actor User @relation("ComplianceStatusHistory_actor", fields: [actorId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([submissionId, createdAt])`; `@@index([actorId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "toStatus": "DRAFT",
  "createdAt": "2026-12-15T00:00:00Z",
  "submissionId": "d0000000-0000-4000-8000-000000000002",
  "actorId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## DataBreachReport

Organization breach notification and assessment queue.

**Screens:** Organizations, Admin: `src/features/organizations/screens/ReportDataBreach.tsx; src/features/admin/screens/Admin50DataBreachAssessmentWorkspace.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| reference | `String` | Required | Reference for this string field; see the model purpose and source form above. |
| status | `BreachReportStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| incidentAt | `DateTime?` | Optional | incident at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| discoveredAt | `DateTime?` | Optional | discovered at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| affectedIndividuals | `Int?` | Optional | Affected individuals for this int field; see the model purpose and source form above. |
| summary | `String?` | Optional | Summary for this string field; see the model purpose and source form above. |
| rootCause | `String?` | Optional | Root cause for this string field; see the model purpose and source form above. |
| dataCategories | `String[]` | Required | data categories; a set of selected labels/values stored as a PostgreSQL array (empty array when none). |
| mitigationActions | `String?` | Optional | Mitigation actions for this string field; see the model purpose and source form above. |
| submittedAt | `DateTime?` | Optional | submitted at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| closedAt | `DateTime?` | Optional | Terminal closure time after required outcome communication (complaint) or current assessment/follow-up completion (breach). Closing never overwrites retained decisions or original submissions. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| revision | `Int` | Required; has default | Optimistic concurrency number: send the last parent value as expectedRevision; accepted updates increment it and stale writes return 409. CorrectiveActionEvent stores that parent's resulting revision as an immutable event sequence. |
| draft | `Json` | Required; has default | Schema-validated wizard data. Registration creates immutable submitted versions; complaints/breaches freeze this JSON and typed fields on submit; compliance freezes an answer array and creates typed QuestionResponse rows. Editing rules and merge/replacement semantics are workflow-specific. |
| closureSummary | `String?` | Optional | Assigned breach reviewer-authored organization-facing closure summary, distinct from internal findings/recommendations and retained with terminal closure. |
| organizationId | `String` | Required | Foreign key to the related organization record; PostgreSQL prevents dangling links. |
| reportedById | `String` | Required | Foreign key to the related reported by record; PostgreSQL prevents dangling links. |
| assignedReviewerId | `String?` | Optional | Foreign key to the related assigned reviewer record; PostgreSQL prevents dangling links. |

**Relationships:**

- `organization Organization @relation("DataBreachReport_organization", fields: [organizationId], references: [id], onDelete: Restrict)`
- `reportedBy User @relation("DataBreachReport_reportedBy", fields: [reportedById], references: [id], onDelete: Restrict)`
- `assignedReviewer User? @relation("DataBreachReport_assignedReviewer", fields: [assignedReviewerId], references: [id], onDelete: Restrict)`
- `breachAssessment_breach BreachAssessment[] @relation("BreachAssessment_breach")`
- `breachStatusHistory_breach BreachStatusHistory[] @relation("BreachStatusHistory_breach")`
- `dpaRequest_breach DpaRequest[] @relation("DpaRequest_breach")`
- `document_breach Document[] @relation("Document_breach")`
- `documentAttachment_breach DocumentAttachment[] @relation("DocumentAttachment_breach")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `reference String @unique`; `@@index([organizationId, status])`; `@@index([status, createdAt])`; `@@unique([id, organizationId])`; `@@index([reportedById])`; `@@index([assignedReviewerId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "reference": "DEMO-2026-0001",
  "status": "DRAFT",
  "dataCategories": [],
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "revision": 1,
  "draft": {
    "name": "Demo Finance Ltd"
  },
  "organizationId": "d0000000-0000-4000-8000-000000000002",
  "reportedById": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## BreachAssessment

Retained staff assessment, severity and recommended follow-up.

**Screens:** DPA Admin: `src/features/admin/screens/Admin50DataBreachAssessmentWorkspace.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| severity | `String` | Required | Severity for this string field; see the model purpose and source form above. |
| findings | `String` | Required | Findings for this string field; see the model purpose and source form above. |
| recommendations | `String?` | Optional | Recommendations for this string field; see the model purpose and source form above. |
| assessedAt | `DateTime` | Required | assessed at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| version | `Int` | Required; has default | Version for this int field; see the model purpose and source form above. |
| basedOnRevision | `Int` | Required; has default | Breach report revision assessed by this retained assessment. Closure requires the newest assessment to cover the latest report/follow-up state, rather than reusing findings from before a reply or reassignment. |
| organizationSummary | `String?` | Optional | Assigned staff-authored text explicitly approved for organization access. Complaint original citizen data/internal notes and breach internal findings/recommendations are not included automatically. |
| breachId | `String` | Required | Foreign key to the related breach record; PostgreSQL prevents dangling links. |
| reviewerId | `String` | Required | Foreign key to the related reviewer record; PostgreSQL prevents dangling links. |

**Relationships:**

- `breach DataBreachReport @relation("BreachAssessment_breach", fields: [breachId], references: [id], onDelete: Restrict)`
- `reviewer User @relation("BreachAssessment_reviewer", fields: [reviewerId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([breachId, assessedAt])`; `@@unique([breachId, version])`; `@@index([reviewerId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "severity": "Demo severity",
  "findings": "Demo findings",
  "assessedAt": "2026-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z",
  "version": 1,
  "basedOnRevision": 1,
  "breachId": "d0000000-0000-4000-8000-000000000002",
  "reviewerId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## BreachStatusHistory

Breach lifecycle timeline.

**Screens:** Organizations, Admin: `src/features/organizations/screens/BreachIncidentDetails.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| fromStatus | `BreachReportStatus?` | Optional | from status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| toStatus | `BreachReportStatus` | Required | to status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| reason | `String?` | Optional | Reason for this string field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| breachId | `String` | Required | Foreign key to the related breach record; PostgreSQL prevents dangling links. |
| actorId | `String` | Required | Foreign key to the related actor record; PostgreSQL prevents dangling links. |

**Relationships:**

- `breach DataBreachReport @relation("BreachStatusHistory_breach", fields: [breachId], references: [id], onDelete: Restrict)`
- `actor User @relation("BreachStatusHistory_actor", fields: [actorId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([breachId, createdAt])`; `@@index([actorId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "toStatus": "DRAFT",
  "createdAt": "2026-12-15T00:00:00Z",
  "breachId": "d0000000-0000-4000-8000-000000000002",
  "actorId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## DpaRequest

Information request for exactly one application, complaint, submission, breach, or general organization.

**Screens:** Admin, Organizations, Citizens: `src/features/admin/screens/Admin35CreateDpaRequest.tsx; src/features/organizations/screens/DpaRequestDetailsResponse.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| reference | `String` | Required | Reference for this string field; see the model purpose and source form above. |
| subject | `String` | Required | Subject for this string field; see the model purpose and source form above. |
| body | `String` | Required | Body for this string field; see the model purpose and source form above. |
| status | `RequestStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| dueAt | `DateTime?` | Optional | due at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| sentAt | `DateTime?` | Optional | sent at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| createdById | `String` | Required | Foreign key to the related created by record; PostgreSQL prevents dangling links. |
| recipientId | `String?` | Optional | Foreign key to the related recipient record; PostgreSQL prevents dangling links. |
| organizationId | `String?` | Optional | Foreign key to the related organization record; PostgreSQL prevents dangling links. |
| applicationId | `String?` | Optional | Foreign key to the related application record; PostgreSQL prevents dangling links. |
| complaintId | `String?` | Optional | Foreign key to the related complaint record; PostgreSQL prevents dangling links. |
| submissionId | `String?` | Optional | Foreign key to the related submission record; PostgreSQL prevents dangling links. |
| breachId | `String?` | Optional | Foreign key to the related breach record; PostgreSQL prevents dangling links. |

**Relationships:**

- `complaintResponse_request ComplaintResponse[] @relation("ComplaintResponse_request")`
- `createdBy User @relation("DpaRequest_createdBy", fields: [createdById], references: [id], onDelete: Restrict)`
- `recipient User? @relation("DpaRequest_recipient", fields: [recipientId], references: [id], onDelete: Restrict)`
- `organization Organization? @relation("DpaRequest_organization", fields: [organizationId], references: [id], onDelete: Restrict)`
- `application RegistrationApplication? @relation("DpaRequest_application", fields: [applicationId], references: [id], onDelete: Restrict)`
- `complaint Complaint? @relation("DpaRequest_complaint", fields: [complaintId], references: [id], onDelete: Restrict)`
- `submission ComplianceSubmission? @relation("DpaRequest_submission", fields: [submissionId], references: [id], onDelete: Restrict)`
- `breach DataBreachReport? @relation("DpaRequest_breach", fields: [breachId], references: [id], onDelete: Restrict)`
- `dpaRequestResponse_request DpaRequestResponse[] @relation("DpaRequestResponse_request")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `reference String @unique`; `@@index([organizationId, status])`; `@@index([recipientId, status])`; `@@index([createdById])`; `@@index([applicationId])`; `@@index([complaintId])`; `@@index([submissionId])`; `@@index([breachId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "reference": "DEMO-2026-0001",
  "subject": "Demo subject",
  "body": "Demo body",
  "status": "DRAFT",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "createdById": "auth-demo-001",
  "organizationId": "d0000000-0000-4000-8000-000000000003"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## DpaRequestResponse

Multiple chronological follow-up responses.

**Screens:** Admin, Organizations, Citizens: `src/features/organizations/screens/DpaRequestDetailsResponse.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| body | `String` | Required | Body for this string field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| requestId | `String` | Required | Foreign key to the related request record; PostgreSQL prevents dangling links. |
| authorId | `String` | Required | Foreign key to the related author record; PostgreSQL prevents dangling links. |

**Relationships:**

- `request DpaRequest @relation("DpaRequestResponse_request", fields: [requestId], references: [id], onDelete: Restrict)`
- `author User @relation("DpaRequestResponse_author", fields: [authorId], references: [id], onDelete: Restrict)`
- `documentAttachment_requestResponse DocumentAttachment[] @relation("DocumentAttachment_requestResponse")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([requestId, createdAt])`; `@@index([authorId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "body": "Demo body",
  "createdAt": "2026-12-15T00:00:00Z",
  "requestId": "d0000000-0000-4000-8000-000000000002",
  "authorId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## Invoice

Decimal invoice totals with currency.

**Screens:** Organizations, Admin: `src/features/organizations/screens/InvoiceDetails.tsx; src/features/admin/screens/Admin52FinanceInvoiceManagement.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| reference | `String` | Required | Reference for this string field; see the model purpose and source form above. |
| status | `InvoiceStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| currency | `String` | Required; has default | Currency for this string field; see the model purpose and source form above. |
| subtotal | `Decimal` | Required | subtotal; exact base-10 numeric storage avoids floating point rounding. |
| tax | `Decimal` | Required | tax; exact base-10 numeric storage avoids floating point rounding. |
| total | `Decimal` | Required | total; exact base-10 numeric storage avoids floating point rounding. |
| issuedAt | `DateTime?` | Optional | issued at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| dueAt | `DateTime?` | Optional | due at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| revision | `Int` | Required; has default | Optimistic concurrency number: send the last parent value as expectedRevision; accepted updates increment it and stale writes return 409. CorrectiveActionEvent stores that parent's resulting revision as an immutable event sequence. |
| organizationId | `String` | Required | Foreign key to the related organization record; PostgreSQL prevents dangling links. |
| applicationId | `String?` | Optional | Foreign key to the related application record; PostgreSQL prevents dangling links. |
| certificateId | `String?` | Optional | Foreign key to the related certificate record; PostgreSQL prevents dangling links. |
| feeScheduleId | `String?` | Optional | Foreign key to the related fee schedule record; PostgreSQL prevents dangling links. |

**Relationships:**

- `organization Organization @relation("Invoice_organization", fields: [organizationId], references: [id], onDelete: Restrict)`
- `application RegistrationApplication? @relation("Invoice_application", fields: [applicationId], references: [id], onDelete: Restrict)`
- `certificate Certificate? @relation("Invoice_certificate", fields: [certificateId], references: [id], onDelete: Restrict)`
- `invoiceItem_invoice InvoiceItem[] @relation("InvoiceItem_invoice")`
- `payment_invoice Payment[] @relation("Payment_invoice")`
- `feeSchedule FeeSchedule? @relation("Invoice_feeSchedule", fields: [feeScheduleId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `reference String @unique`; `@@index([organizationId, status])`; `@@unique([id, currency])`; `@@index([applicationId])`; `@@index([certificateId])`; `@@index([feeScheduleId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "reference": "DEMO-2026-0001",
  "status": "DRAFT",
  "currency": "USD",
  "subtotal": "250.00",
  "tax": "0.00",
  "total": "250.00",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "revision": 1,
  "organizationId": "d0000000-0000-4000-8000-000000000002"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## InvoiceItem

Quantity and unit price breakdown.

**Screens:** Organizations, Admin: `src/features/organizations/screens/InvoiceDetails.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| description | `String` | Required | Description for this string field; see the model purpose and source form above. |
| quantity | `Int` | Required | Quantity for this int field; see the model purpose and source form above. |
| unitPrice | `Decimal` | Required | unit price; exact base-10 numeric storage avoids floating point rounding. |
| amount | `Decimal` | Required | amount; exact base-10 numeric storage avoids floating point rounding. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| invoiceId | `String` | Required | Foreign key to the related invoice record; PostgreSQL prevents dangling links. |

**Relationships:**

- `invoice Invoice @relation("InvoiceItem_invoice", fields: [invoiceId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([invoiceId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "description": "Demo description",
  "quantity": 1,
  "unitPrice": "250.00",
  "amount": "250.00",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "invoiceId": "d0000000-0000-4000-8000-000000000002"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## Payment

Logical payment; provider references only, no card data.

**Screens:** Organizations, Admin: `src/features/organizations/screens/PaymentInterface.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| reference | `String` | Required | Reference for this string field; see the model purpose and source form above. |
| status | `PaymentStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| currency | `String` | Required | Currency for this string field; see the model purpose and source form above. |
| amount | `Decimal` | Required | amount; exact base-10 numeric storage avoids floating point rounding. |
| method | `String` | Required | Method for this string field; see the model purpose and source form above. |
| paidAt | `DateTime?` | Optional | paid at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| revision | `Int` | Required; has default | Optimistic concurrency number: send the last parent value as expectedRevision; accepted updates increment it and stale writes return 409. CorrectiveActionEvent stores that parent's resulting revision as an immutable event sequence. |
| checkoutUrl | `String?` | Optional | Server-adapter HTTPS checkout link from an allowlisted provider origin. Never supplied as a trusted browser payment result; absent while payments are disabled. |
| invoiceId | `String` | Required | Foreign key to the related invoice record; PostgreSQL prevents dangling links. |
| paidById | `String` | Required | Foreign key to the related paid by record; PostgreSQL prevents dangling links. |

**Relationships:**

- `invoice Invoice @relation("Payment_invoice", fields: [invoiceId], references: [id], onDelete: Restrict)`
- `paidBy User @relation("Payment_paidBy", fields: [paidById], references: [id], onDelete: Restrict)`
- `paymentAttempt_payment PaymentAttempt[] @relation("PaymentAttempt_payment")`
- `receipt_payment Receipt? @relation("Receipt_payment")`
- `paymentProviderEvent_payment PaymentProviderEvent[] @relation("PaymentProviderEvent_payment")`
- `paymentRefund_payment PaymentRefund[] @relation("PaymentRefund_payment")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `reference String @unique`; `@@index([invoiceId, status])`; `@@index([paidById])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "reference": "DEMO-2026-0001",
  "status": "PENDING",
  "currency": "USD",
  "amount": "250.00",
  "method": "Demo method",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "revision": 1,
  "invoiceId": "d0000000-0000-4000-8000-000000000002",
  "paidById": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## PaymentAttempt

Idempotent provider attempt and safe failure reason.

**Screens:** Organizations, Admin: `src/features/organizations/screens/PaymentInterfaceFailed.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| idempotencyKey | `String` | Required | Idempotency key for this string field; see the model purpose and source form above. |
| provider | `String` | Required | Provider for this string field; see the model purpose and source form above. |
| providerReference | `String?` | Optional | Provider reference for this string field; see the model purpose and source form above. |
| status | `PaymentStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| failureCode | `String?` | Optional | Allowlisted safe outcome code, excluding raw transport errors, credentials, private message bodies and provider payloads. |
| attemptedAt | `DateTime` | Required | attempted at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| paymentId | `String` | Required | Foreign key to the related payment record; PostgreSQL prevents dangling links. |

**Relationships:**

- `payment Payment @relation("PaymentAttempt_payment", fields: [paymentId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `idempotencyKey String @unique`; `@@unique([provider, providerReference])`; `@@index([paymentId, attemptedAt])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "idempotencyKey": "Demo idempotency key",
  "provider": "Demo provider",
  "status": "PENDING",
  "attemptedAt": "2026-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "paymentId": "d0000000-0000-4000-8000-000000000002"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## Receipt

One receipt for a settled payment.

**Screens:** Organizations, Admin: `src/features/organizations/screens/PaymentReceipt.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| receiptNumber | `String` | Required | Receipt number for this string field; see the model purpose and source form above. |
| issuedAt | `DateTime` | Required | issued at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| paymentId | `String` | Required | Foreign key to the related payment record; PostgreSQL prevents dangling links. |

**Relationships:**

- `payment Payment @relation("Receipt_payment", fields: [paymentId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `receiptNumber String @unique`; `paymentId String @unique @db.Uuid`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "receiptNumber": "Demo receipt number",
  "issuedAt": "2026-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z",
  "paymentId": "d0000000-0000-4000-8000-000000000002"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## PrivacyPolicy

Organization published privacy policy versions.

**Screens:** Citizens, Organizations, Public: `src/data/mockDatabase.js privacyPolicies; src/features/citizens/screens/OrganizationPrivacyPolicy.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| title | `String` | Required | Title for this string field; see the model purpose and source form above. |
| version | `String` | Required | Version for this string field; see the model purpose and source form above. |
| body | `String` | Required | Body for this string field; see the model purpose and source form above. |
| status | `PublicationStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| publishedAt | `DateTime?` | Optional | published at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| revision | `Int` | Required; has default | Optimistic concurrency number: send the last parent value as expectedRevision; accepted updates increment it and stale writes return 409. CorrectiveActionEvent stores that parent's resulting revision as an immutable event sequence. |
| organizationId | `String` | Required | Foreign key to the related organization record; PostgreSQL prevents dangling links. |
| publishedById | `String?` | Optional | Foreign key to the related published by record; PostgreSQL prevents dangling links. |

**Relationships:**

- `organization Organization @relation("PrivacyPolicy_organization", fields: [organizationId], references: [id], onDelete: Restrict)`
- `publishedBy User? @relation("PrivacyPolicy_publishedBy", fields: [publishedById], references: [id], onDelete: Restrict)`
- `documentAttachment_privacyPolicy DocumentAttachment[] @relation("DocumentAttachment_privacyPolicy")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@unique([organizationId, version])`; `@@index([status, publishedAt])`; `@@index([publishedById])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "title": "Demo title",
  "version": "Demo version",
  "body": "Demo body",
  "status": "DRAFT",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "revision": 1,
  "organizationId": "d0000000-0000-4000-8000-000000000002"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## NewsArticle

Managed public articles and announcements.

**Screens:** Public, Admin: `src/data/mockDatabase.js newsArticles`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| slug | `String` | Required | Slug for this string field; see the model purpose and source form above. |
| title | `String` | Required | Title for this string field; see the model purpose and source form above. |
| category | `String` | Required | Category for this string field; see the model purpose and source form above. |
| excerpt | `String` | Required | Excerpt for this string field; see the model purpose and source form above. |
| body | `String` | Required | Body for this string field; see the model purpose and source form above. |
| status | `PublicationStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| publishedAt | `DateTime?` | Optional | published at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| revision | `Int` | Required; has default | Optimistic concurrency number: send the last parent value as expectedRevision; accepted updates increment it and stale writes return 409. CorrectiveActionEvent stores that parent's resulting revision as an immutable event sequence. |
| authorId | `String` | Required | Foreign key to the related author record; PostgreSQL prevents dangling links. |

**Relationships:**

- `author User @relation("NewsArticle_author", fields: [authorId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `slug String @unique`; `@@index([status, publishedAt])`; `@@index([authorId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "slug": "Demo slug",
  "title": "Demo title",
  "category": "Demo category",
  "excerpt": "Demo excerpt",
  "body": "Demo body",
  "status": "DRAFT",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "revision": 1,
  "authorId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## ContactEnquiry

Public/citizen contact submission and staff response.

**Screens:** Public, Citizens, Admin: `src/features/introduction/screens/ContactScreen.tsx; src/features/citizens/screens/ContactAndSupport.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| reference | `String` | Required | Reference for this string field; see the model purpose and source form above. |
| name | `String` | Required | Name for this string field; see the model purpose and source form above. |
| email | `String` | Required | Email for this string field; see the model purpose and source form above. |
| phone | `String?` | Optional | Phone for this string field; see the model purpose and source form above. |
| subject | `String` | Required | Subject for this string field; see the model purpose and source form above. |
| message | `String` | Required | Message for this string field; see the model purpose and source form above. |
| status | `ContactStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| response | `String?` | Optional | Response for this string field; see the model purpose and source form above. |
| respondedAt | `DateTime?` | Optional | responded at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| revision | `Int` | Required; has default | Optimistic concurrency number: send the last parent value as expectedRevision; accepted updates increment it and stale writes return 409. CorrectiveActionEvent stores that parent's resulting revision as an immutable event sequence. |
| submittedById | `String?` | Optional | Foreign key to the related submitted by record; PostgreSQL prevents dangling links. |
| assignedToId | `String?` | Optional | Foreign key to the related assigned to record; PostgreSQL prevents dangling links. |

**Relationships:**

- `submittedBy User? @relation("ContactEnquiry_submittedBy", fields: [submittedById], references: [id], onDelete: Restrict)`
- `assignedTo User? @relation("ContactEnquiry_assignedTo", fields: [assignedToId], references: [id], onDelete: Restrict)`
- `contactEnquiryReply_enquiry ContactEnquiryReply[] @relation("ContactEnquiryReply_enquiry")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `reference String @unique`; `@@index([status, createdAt])`; `@@index([submittedById])`; `@@index([assignedToId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "reference": "DEMO-2026-0001",
  "name": "Demo name",
  "email": "citizen@dpms.example",
  "subject": "Demo subject",
  "message": "Demo message",
  "status": "NEW",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "revision": 1
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## Notification

Event message shared by recipients.

**Screens:** All authenticated: `src/data/mockDatabase.js notifications`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| type | `NotificationType` | Required | Type for this notificationtype field; see the model purpose and source form above. |
| title | `String` | Required | Title for this string field; see the model purpose and source form above. |
| body | `String` | Required | Body for this string field; see the model purpose and source form above. |
| entityType | `String?` | Optional | Entity type for this string field; see the model purpose and source form above. |
| entityId | `String?` | Optional | Foreign key to the related entity record; PostgreSQL prevents dangling links. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| externalAllowed | `Boolean` | Required; has default | Explicit eligibility of a controlled notification for external delivery. Legacy/default rows are false; current scope, preference and verified destination are rechecked by the worker. |
| organizationId | `String?` | Optional | Foreign key to the related organization record; PostgreSQL prevents dangling links. |

**Relationships:**

- `notificationRecipient_notification NotificationRecipient[] @relation("NotificationRecipient_notification")`
- `organization Organization? @relation("Notification_organization", fields: [organizationId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([createdAt])`; `@@index([organizationId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "type": "REGISTRATION",
  "title": "Demo title",
  "body": "Demo body",
  "createdAt": "2026-12-15T00:00:00Z",
  "externalAllowed": false
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## NotificationRecipient

Per-user notification read state.

**Screens:** All authenticated: `src/features/citizens/screens/NotificationsCenter.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| readAt | `DateTime?` | Optional | read at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| notificationId | `String` | Required | Foreign key to the related notification record; PostgreSQL prevents dangling links. |
| userId | `String` | Required | Foreign key to the related user record; PostgreSQL prevents dangling links. |

**Relationships:**

- `notification Notification @relation("NotificationRecipient_notification", fields: [notificationId], references: [id], onDelete: Restrict)`
- `user User @relation("NotificationRecipient_user", fields: [userId], references: [id], onDelete: Restrict)`
- `deliveryRecord_recipient DeliveryRecord[] @relation("DeliveryRecord_recipient")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@unique([notificationId, userId])`; `@@index([userId, readAt, createdAt])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "readAt": "2026-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "notificationId": "d0000000-0000-4000-8000-000000000002",
  "userId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## CommunicationPreference

Per-user event/channel opt-in.

**Screens:** Citizens, Organizations: `src/features/citizens/screens/CommunicationPreferences.tsx; src/features/organizations/screens/NotificationPreferences.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| type | `NotificationType` | Required | Type for this notificationtype field; see the model purpose and source form above. |
| channel | `Channel` | Required | Channel for this channel field; see the model purpose and source form above. |
| enabled | `Boolean` | Required; has default | Enabled for this boolean field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| userId | `String` | Required | Foreign key to the related user record; PostgreSQL prevents dangling links. |

**Relationships:**

- `user User @relation("CommunicationPreference_user", fields: [userId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@unique([userId, type, channel])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "type": "REGISTRATION",
  "channel": "IN_APP",
  "enabled": true,
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "userId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## DeliveryRecord

Email/SMS delivery metadata without secrets or message payloads.

**Screens:** All authenticated: `Notification delivery preparation; inferred infrastructure`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| channel | `Channel` | Required | Channel for this channel field; see the model purpose and source form above. |
| status | `DeliveryStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| destination | `String` | Required | Destination for this string field; see the model purpose and source form above. |
| providerReference | `String?` | Optional | Provider reference for this string field; see the model purpose and source form above. |
| attempt | `Int` | Required; has default | Attempt for this int field; see the model purpose and source form above. |
| sentAt | `DateTime?` | Optional | sent at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| failureCode | `String?` | Optional | Allowlisted safe outcome code, excluding raw transport errors, credentials, private message bodies and provider payloads. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| nextAttemptAt | `DateTime?` | Optional | Next eligible retry time. Null stops automatic retries; transport errors use bounded backoff and a five-attempt limit. |
| leaseToken | `String?` | Optional | Internal worker claim identifier. A completed send may update a delivery only while this lease still matches; never expose through public APIs. |
| leaseUntil | `DateTime?` | Optional | Worker lease expiry. Expired claims retain failed-attempt evidence before retry or final exhaustion; this is not a provider delivery receipt. |
| recipientId | `String?` | Optional | Foreign key to the related recipient record; PostgreSQL prevents dangling links. |
| contactReplyId | `String?` | Optional | Foreign key to the related contact reply record; PostgreSQL prevents dangling links. |

**Relationships:**

- `recipient NotificationRecipient? @relation("DeliveryRecord_recipient", fields: [recipientId], references: [id], onDelete: Restrict)`
- `contactReply ContactEnquiryReply? @relation("DeliveryRecord_contactReply", fields: [contactReplyId], references: [id], onDelete: Restrict)`
- `deliveryAttempt_delivery DeliveryAttempt[] @relation("DeliveryAttempt_delivery")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([recipientId, createdAt])`; `@@unique([recipientId, channel])`; `@@unique([contactReplyId, channel])`; `@@index([status, nextAttemptAt])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "channel": "IN_APP",
  "status": "QUEUED",
  "destination": "citizen@dpms.example",
  "attempt": 1,
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## Document

Upload metadata and object storage key; no binary data.

**Screens:** All authenticated: `src/features/citizens/screens/SupportingEvidence.tsx; src/features/organizations/screens/RegistrationWizardStep5.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| fileName | `String` | Required | File name for this string field; see the model purpose and source form above. |
| storageKey | `String` | Required | Storage key for this string field; see the model purpose and source form above. |
| mimeType | `String` | Required | Mime type for this string field; see the model purpose and source form above. |
| sizeBytes | `BigInt` | Required | Size bytes for this bigint field; see the model purpose and source form above. |
| sha256 | `String?` | Optional | Sha256 for this string field; see the model purpose and source form above. |
| scanStatus | `String` | Required; has default | scan status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| uploadedAt | `DateTime` | Required; has default | uploaded at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| purpose | `String?` | Optional | Upload category scoped to its parent workflow. Registration/complaint categories remain separate from COMPLIANCE_EVIDENCE, BREACH_EVIDENCE, CORRECTIVE_EVIDENCE and REGULATORY_RESPONSE. Context, organization and record author are verified before attachment. |
| uploadedById | `String` | Required | Foreign key to the related uploaded by record; PostgreSQL prevents dangling links. |
| organizationId | `String?` | Optional | Foreign key to the related organization record; PostgreSQL prevents dangling links. |
| applicationId | `String?` | Optional | Foreign key to the related application record; PostgreSQL prevents dangling links. |
| complaintId | `String?` | Optional | Foreign key to the related complaint record; PostgreSQL prevents dangling links. |
| submissionId | `String?` | Optional | Foreign key to the related submission record; PostgreSQL prevents dangling links. |
| breachId | `String?` | Optional | Foreign key to the related breach record; PostgreSQL prevents dangling links. |
| correctiveActionId | `String?` | Optional | Foreign key to the related corrective action record; PostgreSQL prevents dangling links. |

**Relationships:**

- `uploadedBy User @relation("Document_uploadedBy", fields: [uploadedById], references: [id], onDelete: Restrict)`
- `documentAttachment_document DocumentAttachment[] @relation("DocumentAttachment_document")`
- `organization Organization? @relation("Document_organization", fields: [organizationId], references: [id], onDelete: Restrict)`
- `application RegistrationApplication? @relation("Document_application", fields: [applicationId], references: [id], onDelete: Restrict)`
- `complaint Complaint? @relation("Document_complaint", fields: [complaintId], references: [id], onDelete: Restrict)`
- `submission ComplianceSubmission? @relation("Document_submission", fields: [submissionId], references: [id], onDelete: Restrict)`
- `breach DataBreachReport? @relation("Document_breach", fields: [breachId], references: [id], onDelete: Restrict)`
- `correctiveAction CorrectiveAction? @relation("Document_correctiveAction", fields: [correctiveActionId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `storageKey String @unique`; `@@index([uploadedById, uploadedAt])`; `@@index([organizationId])`; `@@index([applicationId])`; `@@index([complaintId])`; `@@index([submissionId])`; `@@index([breachId])`; `@@index([correctiveActionId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "fileName": "fictional-evidence.txt",
  "storageKey": "demo/fictional-evidence.txt",
  "mimeType": "text/plain",
  "sizeBytes": "1024",
  "scanStatus": "Demo scan status",
  "uploadedAt": "2026-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z",
  "uploadedById": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## DocumentAttachment

Typed foreign-key attachment to exactly one business record.

**Screens:** All authenticated: `Upload fields in registration, complaint, compliance, breach and DPA response screens`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| label | `String?` | Optional | Label for this string field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| documentId | `String` | Required | Foreign key to the related document record; PostgreSQL prevents dangling links. |
| correctiveActionEventId | `String?` | Optional | Foreign key to the related corrective action event record; PostgreSQL prevents dangling links. |
| applicationVersionId | `String?` | Optional | Foreign key to the related application version record; PostgreSQL prevents dangling links. |
| complaintId | `String?` | Optional | Foreign key to the related complaint record; PostgreSQL prevents dangling links. |
| complaintResponseId | `String?` | Optional | Foreign key to the related complaint response record; PostgreSQL prevents dangling links. |
| questionResponseId | `String?` | Optional | Foreign key to the related question response record; PostgreSQL prevents dangling links. |
| correctiveActionId | `String?` | Optional | Foreign key to the related corrective action record; PostgreSQL prevents dangling links. |
| breachId | `String?` | Optional | Foreign key to the related breach record; PostgreSQL prevents dangling links. |
| requestResponseId | `String?` | Optional | Foreign key to the related request response record; PostgreSQL prevents dangling links. |
| certificateId | `String?` | Optional | Foreign key to the related certificate record; PostgreSQL prevents dangling links. |
| privacyPolicyId | `String?` | Optional | Foreign key to the related privacy policy record; PostgreSQL prevents dangling links. |
| investigationNoteId | `String?` | Optional | Foreign key to the related investigation note record; PostgreSQL prevents dangling links. |

**Relationships:**

- `document Document @relation("DocumentAttachment_document", fields: [documentId], references: [id], onDelete: Restrict)`
- `correctiveActionEvent CorrectiveActionEvent? @relation("DocumentAttachment_correctiveActionEvent", fields: [correctiveActionEventId], references: [id], onDelete: Restrict)`
- `applicationVersion RegistrationApplicationVersion? @relation("DocumentAttachment_applicationVersion", fields: [applicationVersionId], references: [id], onDelete: Restrict)`
- `complaint Complaint? @relation("DocumentAttachment_complaint", fields: [complaintId], references: [id], onDelete: Restrict)`
- `complaintResponse ComplaintResponse? @relation("DocumentAttachment_complaintResponse", fields: [complaintResponseId], references: [id], onDelete: Restrict)`
- `questionResponse QuestionResponse? @relation("DocumentAttachment_questionResponse", fields: [questionResponseId], references: [id], onDelete: Restrict)`
- `correctiveAction CorrectiveAction? @relation("DocumentAttachment_correctiveAction", fields: [correctiveActionId], references: [id], onDelete: Restrict)`
- `breach DataBreachReport? @relation("DocumentAttachment_breach", fields: [breachId], references: [id], onDelete: Restrict)`
- `requestResponse DpaRequestResponse? @relation("DocumentAttachment_requestResponse", fields: [requestResponseId], references: [id], onDelete: Restrict)`
- `certificate Certificate? @relation("DocumentAttachment_certificate", fields: [certificateId], references: [id], onDelete: Restrict)`
- `privacyPolicy PrivacyPolicy? @relation("DocumentAttachment_privacyPolicy", fields: [privacyPolicyId], references: [id], onDelete: Restrict)`
- `investigationNote InvestigationNote? @relation("DocumentAttachment_investigationNote", fields: [investigationNoteId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([documentId])`; `@@index([correctiveActionEventId])`; `@@index([applicationVersionId])`; `@@index([complaintId])`; `@@index([complaintResponseId])`; `@@index([questionResponseId])`; `@@index([correctiveActionId])`; `@@index([breachId])`; `@@index([requestResponseId])`; `@@index([certificateId])`; `@@index([privacyPolicyId])`; `@@index([investigationNoteId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "createdAt": "2026-12-15T00:00:00Z",
  "documentId": "d0000000-0000-4000-8000-000000000002",
  "complaintId": "d0000000-0000-4000-8000-000000000003"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## AuditLog

Append-only regulatory action metadata; no credentials or secrets.

**Screens:** DPA Admin: `src/features/admin/screens/Admin71AuditLogOverview.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| action | `String` | Required | Action for this string field; see the model purpose and source form above. |
| entityType | `String` | Required | Entity type for this string field; see the model purpose and source form above. |
| entityId | `String` | Required | Foreign key to the related entity record; PostgreSQL prevents dangling links. |
| changes | `Json?` | Optional | changes; a structured snapshot/change object validated by the future service, never credentials. |
| occurredAt | `DateTime` | Required; has default | occurred at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| actorId | `String?` | Optional | Foreign key to the related actor record; PostgreSQL prevents dangling links. |
| organizationId | `String?` | Optional | Foreign key to the related organization record; PostgreSQL prevents dangling links. |

**Relationships:**

- `actor User? @relation("AuditLog_actor", fields: [actorId], references: [id], onDelete: Restrict)`
- `organization Organization? @relation("AuditLog_organization", fields: [organizationId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([entityType, entityId, occurredAt])`; `@@index([actorId, occurredAt])`; `@@index([organizationId, occurredAt])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "action": "Demo action",
  "entityType": "Demo entity type",
  "entityId": "auth-demo-001",
  "changes": {
    "name": "Demo Finance Ltd"
  },
  "occurredAt": "2026-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## ReferenceCounter

Atomic yearly human-readable reference allocation.

**Screens:** Internal: `Required concurrency-safe replacement for frontend count-based references`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| prefix | `String` | Required | Prefix for this string field; see the model purpose and source form above. |
| year | `Int` | Required | Year for this int field; see the model purpose and source form above. |
| value | `Int` | Required; has default | Value for this int field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |

**Relationships:**

No direct relations.

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@unique([prefix, year])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "prefix": "Demo prefix",
  "year": 2026,
  "value": 1,
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## CorrectiveActionEvent

Append-only remediation progress, submitted evidence and verification decisions.

**Screens:** Organizations, Admin: `src/features/admin/screens/Admin45CorrectiveActionManagement.tsx; src/features/organizations/screens/CorrectiveActionsUploadEvidence.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| fromStatus | `CorrectiveActionStatus?` | Optional | from status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| toStatus | `CorrectiveActionStatus` | Required | to status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| reason | `String` | Required | Reason for this string field; see the model purpose and source form above. |
| revision | `Int` | Required; has default | Optimistic concurrency number: send the last parent value as expectedRevision; accepted updates increment it and stale writes return 409. CorrectiveActionEvent stores that parent's resulting revision as an immutable event sequence. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| actionId | `String` | Required | Foreign key to the related action record; PostgreSQL prevents dangling links. |
| actorId | `String` | Required | Foreign key to the related actor record; PostgreSQL prevents dangling links. |

**Relationships:**

- `action CorrectiveAction @relation("CorrectiveActionEvent_action", fields: [actionId], references: [id], onDelete: Restrict)`
- `actor User @relation("CorrectiveActionEvent_actor", fields: [actorId], references: [id], onDelete: Restrict)`
- `documentAttachment_correctiveActionEvent DocumentAttachment[] @relation("DocumentAttachment_correctiveActionEvent")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([actionId, createdAt])`; `@@unique([actionId, revision])`; `@@index([actorId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "toStatus": "OPEN",
  "reason": "Demo reason",
  "revision": 1,
  "createdAt": "2026-12-15T00:00:00Z",
  "actionId": "d0000000-0000-4000-8000-000000000002",
  "actorId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## FeeSchedule

Explicit approved fee version; no default legal tariff.

**Screens:** Admin: `src/features/admin/screens/Admin52FinanceInvoiceManagement.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| code | `String` | Required | Code for this string field; see the model purpose and source form above. |
| version | `Int` | Required | Version for this int field; see the model purpose and source form above. |
| kind | `ApplicationKind` | Required | Kind for this applicationkind field; see the model purpose and source form above. |
| currency | `String` | Required | Currency for this string field; see the model purpose and source form above. |
| description | `String` | Required | Description for this string field; see the model purpose and source form above. |
| amount | `Decimal` | Required | amount; exact base-10 numeric storage avoids floating point rounding. |
| tax | `Decimal` | Required | tax; exact base-10 numeric storage avoids floating point rounding. |
| approvalReference | `String` | Required | Staff-entered reference to the confirmed fee policy. No legal tariff is inferred or seeded; published fee values require a new version to change. |
| status | `PublicationStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| revision | `Int` | Required; has default | Optimistic concurrency number: send the last parent value as expectedRevision; accepted updates increment it and stale writes return 409. CorrectiveActionEvent stores that parent's resulting revision as an immutable event sequence. |
| publishedAt | `DateTime?` | Optional | published at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| updatedAt | `DateTime` | Required | Last change time maintained by Prisma; raw SQL writers must set it themselves. |
| createdById | `String` | Required | Foreign key to the related created by record; PostgreSQL prevents dangling links. |

**Relationships:**

- `createdBy User @relation("FeeSchedule_createdBy", fields: [createdById], references: [id], onDelete: Restrict)`
- `invoice_feeSchedule Invoice[] @relation("Invoice_feeSchedule")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@unique([code, version])`; `@@index([kind, status])`; `@@index([createdById])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "code": "Demo code",
  "version": 1,
  "kind": "INITIAL",
  "currency": "USD",
  "description": "Demo description",
  "amount": "250.00",
  "tax": "250.00",
  "approvalReference": "Demo approval reference",
  "status": "DRAFT",
  "revision": 1,
  "createdAt": "2026-12-15T00:00:00Z",
  "updatedAt": "2026-12-15T00:00:00Z",
  "createdById": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## PaymentProviderEvent

Verified normalized provider event; idempotent retained settlement evidence.

**Screens:** Internal: `Stage 8 payment adapter/reconciliation`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| provider | `String` | Required | Provider for this string field; see the model purpose and source form above. |
| eventId | `String` | Required | Foreign key to the related event record; PostgreSQL prevents dangling links. |
| eventType | `String` | Required | Event type for this string field; see the model purpose and source form above. |
| providerReference | `String` | Required | Provider reference for this string field; see the model purpose and source form above. |
| refundReference | `String?` | Optional | Normalized provider refund identity distinct from the original charge reference; matched retained evidence prevents duplicate refund money. |
| amount | `Decimal` | Required | amount; exact base-10 numeric storage avoids floating point rounding. |
| currency | `String` | Required | Currency for this string field; see the model purpose and source form above. |
| status | `PaymentStatus` | Required | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| occurredAt | `DateTime` | Required | occurred at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| paymentId | `String` | Required | Foreign key to the related payment record; PostgreSQL prevents dangling links. |

**Relationships:**

- `payment Payment @relation("PaymentProviderEvent_payment", fields: [paymentId], references: [id], onDelete: Restrict)`
- `paymentRefund_event PaymentRefund? @relation("PaymentRefund_event")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@unique([provider, eventId])`; `@@index([paymentId, createdAt])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "provider": "Demo provider",
  "eventId": "auth-demo-001",
  "eventType": "Demo event type",
  "providerReference": "Demo provider reference",
  "amount": "250.00",
  "currency": "USD",
  "status": "PENDING",
  "occurredAt": "2026-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z",
  "paymentId": "d0000000-0000-4000-8000-000000000002"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## PaymentRefund

Verified successful refund evidence; never delete original receipts.

**Screens:** Organizations, Admin: `src/features/organizations/screens/PaymentReceipt.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| provider | `String` | Required | Provider for this string field; see the model purpose and source form above. |
| providerReference | `String` | Required | Provider reference for this string field; see the model purpose and source form above. |
| amount | `Decimal` | Required | amount; exact base-10 numeric storage avoids floating point rounding. |
| occurredAt | `DateTime` | Required | occurred at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| paymentId | `String` | Required | Foreign key to the related payment record; PostgreSQL prevents dangling links. |
| eventId | `String` | Required | Foreign key to the related event record; PostgreSQL prevents dangling links. |

**Relationships:**

- `payment Payment @relation("PaymentRefund_payment", fields: [paymentId], references: [id], onDelete: Restrict)`
- `event PaymentProviderEvent @relation("PaymentRefund_event", fields: [eventId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `eventId String @unique @db.Uuid`; `@@unique([provider, providerReference])`; `@@index([paymentId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "provider": "Demo provider",
  "providerReference": "Demo provider reference",
  "amount": "250.00",
  "occurredAt": "2026-12-15T00:00:00Z",
  "createdAt": "2026-12-15T00:00:00Z",
  "paymentId": "d0000000-0000-4000-8000-000000000002",
  "eventId": "d0000000-0000-4000-8000-000000000002"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## ContactEnquiryReply

Retained staff-authored response; delivery tracked separately.

**Screens:** Citizens, Admin: `src/features/introduction/screens/ContactScreen.tsx; src/features/citizens/screens/ContactAndSupport.tsx`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| body | `String` | Required | Body for this string field; see the model purpose and source form above. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| enquiryId | `String` | Required | Foreign key to the related enquiry record; PostgreSQL prevents dangling links. |
| authorId | `String` | Required | Foreign key to the related author record; PostgreSQL prevents dangling links. |

**Relationships:**

- `enquiry ContactEnquiry @relation("ContactEnquiryReply_enquiry", fields: [enquiryId], references: [id], onDelete: Restrict)`
- `author User @relation("ContactEnquiryReply_author", fields: [authorId], references: [id], onDelete: Restrict)`
- `deliveryRecord_contactReply DeliveryRecord[] @relation("DeliveryRecord_contactReply")`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@index([enquiryId, createdAt])`; `@@index([authorId])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "body": "Demo body",
  "createdAt": "2026-12-15T00:00:00Z",
  "enquiryId": "d0000000-0000-4000-8000-000000000002",
  "authorId": "auth-demo-001"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## DeliveryAttempt

Retained transport attempt; completed attempts are immutable.

**Screens:** Internal: `Stage 8 private outbox/SMTP/SMS delivery worker`.

| Field | Type | Required/default | Meaning |
|---|---|---|---|
| id | `String` | Required; has default | Internal identifier. Auth IDs are Better Auth text; business IDs are UUIDs. |
| attempt | `Int` | Required | Attempt for this int field; see the model purpose and source form above. |
| status | `DeliveryStatus` | Required; has default | status; allowed values are defined in the corresponding Prisma enum (or documented string for file scans). |
| providerReference | `String?` | Optional | Provider reference for this string field; see the model purpose and source form above. |
| failureCode | `String?` | Optional | Allowlisted safe outcome code, excluding raw transport errors, credentials, private message bodies and provider payloads. |
| finishedAt | `DateTime?` | Optional | finished at; date-only fields use PostgreSQL DATE, events use timestamp with time zone. |
| createdAt | `DateTime` | Required; has default | When this row was first recorded; database defaults to now. |
| deliveryId | `String` | Required | Foreign key to the related delivery record; PostgreSQL prevents dangling links. |

**Relationships:**

- `delivery DeliveryRecord @relation("DeliveryAttempt_delivery", fields: [deliveryId], references: [id], onDelete: Restrict)`

**Constraints and indexes:** `id String @id @default(uuid()) @db.Uuid`; `@@unique([deliveryId, attempt])`. Primary keys identify rows; unique rules prevent duplicate identities or repeated version numbers. Composite uniqueness applies to the whole combination. Indexes speed the referenced lookup/list filters; they do not grant access. Regulatory foreign keys use Restrict to prevent deletion of referenced records; only disposable auth sessions and role-permission links cascade.

**Example record shape:**

```json
{
  "id": "d0000000-0000-4000-8000-000000000001",
  "attempt": 1,
  "status": "QUEUED",
  "createdAt": "2026-12-15T00:00:00Z",
  "deliveryId": "d0000000-0000-4000-8000-000000000002"
}
```

Foreign keys above are illustrative; use existing parent IDs. Defaults can be omitted on creation. Optional fields not shown are null unless set. Protected auth material must be created by Better Auth. See `prisma/seed.ts` for executable linked business examples.

## Enum values

- **AccountStatus:** ACTIVE, PENDING_VERIFICATION, LOCKED, DISABLED
- **OrganizationStatus:** PENDING_APPROVAL, REGISTERED, RETURNED, REJECTED, SUSPENDED
- **MembershipStatus:** PENDING, ACTIVE, SUSPENDED
- **InvitationStatus:** PENDING, ACCEPTED, REVOKED, EXPIRED
- **ApplicationKind:** INITIAL, RENEWAL
- **ApplicationStatus:** DRAFT, SUBMITTED, UNDER_REVIEW, MORE_INFO_REQUIRED, RETURNED, APPROVED, REJECTED, PENDING_FEE, ISSUED
- **CertificateStatus:** ACTIVE, SUSPENDED, REVOKED, SUPERSEDED
- **ComplaintStatus:** DRAFT, SUBMITTED, UNDER_REVIEW, AWAITING_INFORMATION, INVESTIGATING, RESOLVED, OUTCOME_COMMUNICATED, CLOSED, REJECTED
- **ComplianceStatus:** DRAFT, SUBMITTED, UNDER_REVIEW, CHANGES_REQUIRED, APPROVED
- **BreachReportStatus:** DRAFT, SUBMITTED, UNDER_ASSESSMENT, FOLLOW_UP_REQUIRED, CLOSED
- **InvoiceStatus:** DRAFT, ISSUED, PARTIALLY_PAID, PAID, OVERDUE, VOID
- **PaymentStatus:** PENDING, PROCESSING, SUCCEEDED, FAILED, REFUNDED
- **RequestStatus:** DRAFT, SENT, RESPONDED, CLOSED, CANCELLED
- **CorrectiveActionStatus:** OPEN, IN_PROGRESS, EVIDENCE_SUBMITTED, VERIFIED, CLOSED
- **PublicationStatus:** DRAFT, PUBLISHED, ARCHIVED
- **ContactStatus:** NEW, ASSIGNED, RESPONDED, CLOSED
- **DeliveryStatus:** QUEUED, SENT, DELIVERED, FAILED
- **Channel:** IN_APP, EMAIL, SMS, PHONE
- **QuestionType:** YES_NO, SINGLE_CHOICE, MULTIPLE_CHOICE, SHORT_TEXT, NUMBER, LONG_TEXT, FILE
- **DataProtectionRole:** CONTROLLER, PROCESSOR, BOTH
- **NotificationType:** REGISTRATION, CERTIFICATE, COMPLAINT, COMPLIANCE, BREACH, PAYMENT, REQUEST, ACCOUNT, GENERAL
