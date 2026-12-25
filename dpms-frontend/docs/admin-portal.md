# DPA Admin Portal

Phase 4 converts the 52 supplied admin screen designs and states to Next.js components. Source HTML, Tailwind tokens, fonts, colors, spacing and icons are the visual baseline. Original files remain unchanged.

## Run

Use Node.js 20.9 or newer and npm 10 or newer. From `dpms-frontend`, run

```bash
npm install
npm run dev
```

Open [DPA staff sign-in](http://localhost:3000/admin/login).

| Demo role | Email | Password |
|---|---|---|
| Super Admin | `a.hassan@dpa.gov.so` | `Admin123!` |
| DPA Officer | `h.warsame@dpa.gov.so` | `Officer123!` |
| Locked officer | `locked@dpa.gov.so` | `Officer123!` |

Use `123456` for both two-factor verification and password recovery. The code is configurable in `src/data/mockDatabase.js` and expires after ten minutes. New staff accounts use `Admin123!` for the demo. Staff IDs such as `STAFF-001` also work at sign-in.

## Try the workflows

1. Sign in as Super Admin, enter the demo code and open the dashboard.
2. Open Organization Submission Approval, search or filter the queue, and select Review. Other queue records show the available source summary when a full workspace is absent.
3. In the source review workspace, flag a field, request information or open the decision summary. Follow the decision controls and return to the queue.
4. Open Organizations and select a record. Explore its tabs. Only information supplied for that record is available.
5. Open Complaints, select a case and follow the investigation and closure links where the source provides them.
6. Open DPA Requests, create a request and inspect the confirmation. Review compliance, corrective actions and breach assessment screens.
7. Open Internal Users, create a staff account and return to the list. Sign in with the new demo account. Officer access to user management and settings is restricted.
8. Open Reports Centre, select a category and try CSV or PDF export. Categories without supplied tabular data cannot be exported.
9. Use Forgot Password, enter a known staff email, verify `123456` and enter matching passwords with at least 12 characters, uppercase, lowercase, a number and a symbol.
10. Open Settings to update the signed-in account password. Sign Out returns to staff sign-in.

## Data and limitations

The central data file is `src/data/mockDatabase.js`. Admin source text and table fixtures are in `src/data/admin-source-data.js`, imported by the central database. The typed demo service is `src/services/admin.service.ts`. Change the source fixture generator or data file to adjust source examples.

Authentication, permissions, codes and audit events are client-side simulations. Session storage holds demo session identifiers. Changes, staff additions, password changes, drafts and audit events are held in memory and can be lost on a full reload. Passwords are not written to browser storage. No real messages, signed certificates, file contents, payments or official audit records are created.

The demo locks a known account for ten minutes after three failed password attempts. Role access follows the source permission matrix with configurable permissions treated as permitted for Admin and assigned-queue access approximated by module for DPA Officers. Mobile navigation adds a drawer where the source hides the sidebar without providing a menu control.

The source provides static snapshots and does not include complete documents or detailed workspaces for every queue item. Those controls show available summaries or an availability message. Report exports use available demo data and CSV for spreadsheet use. Some source controls and workflows remain partial, as listed in the interaction audit. Production requires server-side authorization, secure persistence, delivery, file storage and signed certificates.

The frontend connects demo application decisions and citizen complaints across portals in the same tab. PostgreSQL is the intended future database. No backend is initialized here.

## Checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

Browser comparisons covered the staff sign-in, verification and dashboard against the supplied designs. All 52 screens were converted from HTML. A manual desktop, tablet and mobile comparison of every screen has not been completed.

## Source screen mapping

<!-- BEGIN SCREEN_MAPPING -->
| Original folder | Route | State | Component |
|---|---|---|---|
| `01_internal_staff_sign_in` | `/admin/login` | Page | `Admin01InternalStaffSignIn` |
| `01b_staff_sign_in_validation_error` | `/admin/login?state=invalid` | invalid | `Admin01bStaffSignInValidationError` |
| `01c_staff_sign_in_account_locked` | `/admin/login?state=locked` | locked | `Admin01cStaffSignInAccountLocked` |
| `01d_staff_sign_in_session_expired` | `/admin/login?state=expired` | expired | `Admin01dStaffSignInSessionExpired` |
| `02_two_factor_authentication` | `/admin/two-factor` | Page | `Admin02TwoFactorAuthentication` |
| `02b_two_factor_auth_invalid_code` | `/admin/two-factor?state=invalid` | invalid | `Admin02bTwoFactorAuthInvalidCode` |
| `02c_two_factor_auth_verified` | `/admin/two-factor?state=verified` | verified | `Admin02cTwoFactorAuthVerified` |
| `03_password_recovery` | `/admin/recovery` | Page | `Admin03PasswordRecovery` |
| `03b_password_recovery_validation_error` | `/admin/recovery?state=invalid` | invalid | `Admin03bPasswordRecoveryValidationError` |
| `03c_password_recovery_verify_code` | `/admin/recovery?state=code` | code | `Admin03cPasswordRecoveryVerifyCode` |
| `03d_password_recovery_set_new_password` | `/admin/recovery?state=password` | password | `Admin03dPasswordRecoverySetNewPassword` |
| `03e_password_recovery_confirmed` | `/admin/recovery?state=confirmed` | confirmed | `Admin03ePasswordRecoveryConfirmed` |
| `04_access_restricted` | `/admin/restricted` | Page | `Admin04AccessRestricted` |
| `05_admin_home_dashboard` | `/admin/dashboard` | Page | `Admin05AdminHomeDashboard` |
| `06_organizations_directory` | `/admin/organizations` | Page | `Admin06OrganizationsDirectory` |
| `07_organization_administrative_record` | `/admin/organizations/record` | Page | `Admin07OrganizationAdministrativeRecord` |
| `08_organization_record_amendments` | `/admin/organizations/amendments` | Page | `Admin08OrganizationRecordAmendments` |
| `09_organization_submission_approval_queue` | `/admin/applications` | Page | `Admin09OrganizationSubmissionApprovalQueue` |
| `10_registration_application_review_workspace` | `/admin/applications/review` | Page | `Admin10RegistrationApplicationReviewWorkspace` |
| `12_request_additional_information` | `/admin/applications/request-info` | Page | `Admin12RequestAdditionalInformation` |
| `12b_request_more_info_validation_error` | `/admin/applications/request-info?state=invalid` | invalid | `Admin12bRequestMoreInfoValidationError` |
| `12c_request_more_info_sent_confirmation` | `/admin/applications/request-info?state=sent` | sent | `Admin12cRequestMoreInfoSentConfirmation` |
| `15_application_decision_history` | `/admin/applications/history` | Page | `Admin15ApplicationDecisionHistory` |
| `18_certificate_details_verification` | `/admin/certificates/details` | Page | `Admin18CertificateDetailsVerification` |
| `19_certificate_issuance_decision_review` | `/admin/certificates/decision` | Page | `Admin19CertificateIssuanceDecisionReview` |
| `19b_certificate_decision_return_missing_docs` | `/admin/certificates/decision?state=missing-docs` | missing-docs | `Admin19bCertificateDecisionReturnMissingDocs` |
| `19c_certificate_decision_reject_application` | `/admin/certificates/decision?state=rejected` | rejected | `Admin19cCertificateDecisionRejectApplication` |
| `19d_certificate_decision_hold_pending_fee` | `/admin/certificates/decision?state=hold` | hold | `Admin19dCertificateDecisionHoldPendingFee` |
| `19e_certificate_issued_confirmation` | `/admin/certificates/decision?state=issued` | issued | `Admin19eCertificateIssuedConfirmation` |
| `21_certificate_renewal_management` | `/admin/certificates/renewals` | Page | `Admin21CertificateRenewalManagement` |
| `24_complaint_intake_and_review_queue` | `/admin/complaints` | Page | `Admin24ComplaintIntakeAndReviewQueue` |
| `25_complaint_details_and_review_workspace` | `/admin/complaints/review` | Page | `Admin25ComplaintDetailsAndReviewWorkspace` |
| `28_investigation_workspace` | `/admin/complaints/investigation` | Page | `Admin28InvestigationWorkspace` |
| `33_complaint_resolution_and_closure` | `/admin/complaints/closure` | Page | `Admin33ComplaintResolutionAndClosure` |
| `34_dpa_requests_overview` | `/admin/requests` | Page | `Admin34DpaRequestsOverview` |
| `35_create_dpa_request` | `/admin/requests/new` | Page | `Admin35CreateDpaRequest` |
| `35b_create_dpa_request_validation_error` | `/admin/requests/new?state=invalid` | invalid | `Admin35bCreateDpaRequestValidationError` |
| `35c_create_dpa_request_sent_confirmation` | `/admin/requests/new?state=sent` | sent | `Admin35cCreateDpaRequestSentConfirmation` |
| `41_compliance_questionnaire_builder` | `/admin/compliance/builder` | Page | `Admin41ComplianceQuestionnaireBuilder` |
| `44_compliance_submission_review` | `/admin/compliance/review` | Page | `Admin44ComplianceSubmissionReview` |
| `45_corrective_action_management` | `/admin/corrective-actions` | Page | `Admin45CorrectiveActionManagement` |
| `50_data_breach_assessment_workspace` | `/admin/breaches` | Page | `Admin50DataBreachAssessmentWorkspace` |
| `52_finance_invoice_management` | `/admin/finance` | Page | `Admin52FinanceInvoiceManagement` |
| `58_reports_centre_export` | `/admin/reports` | Page | `Admin58ReportsCentreExport` |
| `61_internal_users_role_permissions` | `/admin/users` | Page | `Admin61InternalUsersRolePermissions` |
| `61b_create_internal_staff_user` | `/admin/users/new` | Page | `Admin61bCreateInternalStaffUser` |
| `61c_create_staff_user_validation_error` | `/admin/users/new?state=invalid` | invalid | `Admin61cCreateStaffUserValidationError` |
| `61d_staff_user_created_confirmation` | `/admin/users/new?state=created` | created | `Admin61dStaffUserCreatedConfirmation` |
| `66_admin_settings_workflow_config` | `/admin/settings` | Page | `Admin66AdminSettingsWorkflowConfig` |
| `66b_admin_settings_validation_error` | `/admin/settings?state=invalid` | invalid | `Admin66bAdminSettingsValidationError` |
| `66c_admin_settings_configuration_saved` | `/admin/settings?state=saved` | saved | `Admin66cAdminSettingsConfigurationSaved` |
| `71_audit_log_overview` | `/admin/audit` | Page | `Admin71AuditLogOverview` |
<!-- END SCREEN_MAPPING -->
