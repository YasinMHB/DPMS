# Organizations Portal

Phase 3 converts the 70 supplied organization screens and states into Next.js components. The supplied HTML, Tailwind classes, typography, colors, spacing and icons remain the visual baseline. The source archive and original files are unchanged.

## Run and check

From `dpms-frontend`, run `npm install` and `npm run dev`. Open [organization sign-in](http://localhost:3000/organizations/login).

| Demo role | Work email | Password |
|---|---|---|
| Administrator | `amina.hassan@samplefinance.so` | `Organization123!` |
| Read-only viewer | `viewer@samplefinance.so` | `Organization123!` |

New accounts use demo verification code `123456`. The source design's example `482910` is also accepted. Password recovery uses `123456`. Codes expire after ten minutes. No email or SMS is sent. Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` to validate.

## Workflows

- Register, verify, set up an organization, sign in and sign out.
- Navigate the dashboard, complete and review the six-step registration, save drafts, inspect status and version screens, and request amendments or respond to information requests.
- View certificates and renewal states, copy a public verification link and download an unsigned PDF marked as a demo.
- Review compliance questionnaires, corrective actions, breach reports, complaints and DPA requests.
- Inspect invoices, simulate checkout and receipts, manage profile, invitations, notification preferences and account security.
- Inspect alternate source states using the `state` query parameter in the mapping below.

## Demo limitations

The typed service in `src/services/organization.service.ts` uses fictional records from `src/data/mockDatabase.js`. Authentication and authorization are client-side demonstrations. Account changes and drafts live in memory and reset on a full reload. Session storage holds the demo account ID. Passwords are not saved to browser storage.

File selection records filenames only. Payments, invitations, recovery delivery, official issuance and submissions do not contact external services. The downloadable certificate is unsigned and has no legal validity. Production requires server-side authentication and authorization, secure storage, verified delivery, signed certificates and payment integration. PostgreSQL remains the intended database for a future backend. No database or backend is initialized here.

## Source screen mapping

<!-- BEGIN SCREEN_MAPPING -->
| Original folder | Route | State | Component |
|---|---|---|---|
| `organization_portal_welcome` | `/organizations/login` | Page | `OrganizationPortalWelcome` |
| `organization_portal_welcome_password_recovery` | `/organizations/login?state=recovery` | recovery | `OrganizationPortalWelcomePasswordRecovery` |
| `create_organization_account` | `/organizations/register` | Page | `CreateOrganizationAccount` |
| `create_organization_account_validation_error` | `/organizations/register?state=invalid` | invalid | `CreateOrganizationAccountValidationError` |
| `create_organization_account_account_created_successfully` | `/organizations/register?state=created` | created | `CreateOrganizationAccountAccountCreatedSuccessfully` |
| `account_verification` | `/organizations/verify` | Page | `AccountVerification` |
| `account_verification_invalid_code` | `/organizations/verify?state=invalid` | invalid | `AccountVerificationInvalidCode` |
| `account_verification_verified` | `/organizations/verify?state=verified` | verified | `AccountVerificationVerified` |
| `organization_setup` | `/organizations/setup` | Page | `OrganizationSetup` |
| `organization_setup_duplicate_organization` | `/organizations/setup?state=duplicate` | duplicate | `OrganizationSetupDuplicateOrganization` |
| `organization_setup_join_existing_organization` | `/organizations/setup?state=join` | join | `OrganizationSetupJoinExistingOrganization` |
| `organization_setup_pending_approval` | `/organizations/setup?state=pending` | pending | `OrganizationSetupPendingApproval` |
| `registration_introduction` | `/organizations/registration` | Page | `RegistrationIntroduction` |
| `registration_wizard_step_1` | `/organizations/registration/wizard/1` | Page | `RegistrationWizardStep1` |
| `registration_wizard_step_2` | `/organizations/registration/wizard/2` | Page | `RegistrationWizardStep2` |
| `registration_wizard_step_3` | `/organizations/registration/wizard/3` | Page | `RegistrationWizardStep3` |
| `registration_wizard_step_4` | `/organizations/registration/wizard/4` | Page | `RegistrationWizardStep4` |
| `registration_wizard_step_5` | `/organizations/registration/wizard/5` | Page | `RegistrationWizardStep5` |
| `registration_wizard_step_6` | `/organizations/registration/wizard/6` | Page | `RegistrationWizardStep6` |
| `registration_wizard_draft_saved` | `/organizations/registration/wizard/1?state=saved` | saved | `RegistrationWizardDraftSaved` |
| `registration_review_confirmation` | `/organizations/registration/review` | Page | `RegistrationReviewConfirmation` |
| `registration_review_confirmation_submitted` | `/organizations/registration/review?state=submitted` | submitted | `RegistrationReviewConfirmationSubmitted` |
| `application_status_tracker` | `/organizations/registration/status` | Page | `ApplicationStatusTracker` |
| `application_status_tracker_approved` | `/organizations/registration/status?state=approved` | approved | `ApplicationStatusTrackerApproved` |
| `application_status_tracker_more_info_required` | `/organizations/registration/status?state=more-info` | more-info | `ApplicationStatusTrackerMoreInfoRequired` |
| `application_status_tracker_rejected` | `/organizations/registration/status?state=rejected` | rejected | `ApplicationStatusTrackerRejected` |
| `additional_information_response` | `/organizations/registration/respond` | Page | `AdditionalInformationResponse` |
| `additional_information_response_sent` | `/organizations/registration/respond?state=sent` | sent | `AdditionalInformationResponseSent` |
| `organization_dashboard` | `/organizations/dashboard` | Page | `OrganizationDashboard` |
| `registration_details` | `/organizations/registration/details` | Page | `RegistrationDetails` |
| `registration_details_request_amendment` | `/organizations/registration/details?state=amend` | amend | `RegistrationDetailsRequestAmendment` |
| `registration_details_amendment_submitted` | `/organizations/registration/details?state=submitted` | submitted | `RegistrationDetailsAmendmentSubmitted` |
| `certificate_renewal` | `/organizations/certificate` | Page | `CertificateRenewal` |
| `certificate_renewal_expired` | `/organizations/certificate?state=expired` | expired | `CertificateRenewalExpired` |
| `certificate_renewal_suspended` | `/organizations/certificate?state=suspended` | suspended | `CertificateRenewalSuspended` |
| `certificate_renewal_pending_issuance` | `/organizations/certificate?state=pending` | pending | `CertificateRenewalPendingIssuance` |
| `certificate_renewal_renewal_submitted` | `/organizations/certificate?state=submitted` | submitted | `CertificateRenewalRenewalSubmitted` |
| `compliance_overview` | `/organizations/compliance` | Page | `ComplianceOverview` |
| `compliance_questionnaire` | `/organizations/compliance/questionnaire` | Page | `ComplianceQuestionnaire` |
| `compliance_questionnaire_draft_saved` | `/organizations/compliance/questionnaire?state=saved` | saved | `ComplianceQuestionnaireDraftSaved` |
| `compliance_questionnaire_submitted` | `/organizations/compliance/questionnaire?state=submitted` | submitted | `ComplianceQuestionnaireSubmitted` |
| `compliance_response_review` | `/organizations/compliance/review` | Page | `ComplianceResponseReview` |
| `compliance_response_review_version_1.0` | `/organizations/compliance/review?state=v1` | v1 | `ComplianceResponseReviewVersion10` |
| `corrective_actions` | `/organizations/corrective-actions` | Page | `CorrectiveActions` |
| `corrective_actions_upload_evidence` | `/organizations/corrective-actions?state=upload` | upload | `CorrectiveActionsUploadEvidence` |
| `complaints_overview` | `/organizations/complaints` | Page | `ComplaintsOverview` |
| `complaint_details` | `/organizations/complaints/details` | Page | `ComplaintDetails` |
| `complaint_details_response_submitted` | `/organizations/complaints/details?state=sent` | sent | `ComplaintDetailsResponseSubmitted` |
| `dpa_requests_inbox` | `/organizations/requests` | Page | `DpaRequestsInbox` |
| `dpa_request_details_response` | `/organizations/requests/details` | Page | `DpaRequestDetailsResponse` |
| `dpa_request_details_response_sent` | `/organizations/requests/details?state=sent` | sent | `DpaRequestDetailsResponseSent` |
| `data_breach_reporting_overview` | `/organizations/breaches` | Page | `DataBreachReportingOverview` |
| `report_data_breach` | `/organizations/breaches/report` | Page | `ReportDataBreach` |
| `report_data_breach_submitted` | `/organizations/breaches/report?state=submitted` | submitted | `ReportDataBreachSubmitted` |
| `breach_incident_details` | `/organizations/breaches/details` | Page | `BreachIncidentDetails` |
| `finance_payments_overview` | `/organizations/payments` | Page | `FinancePaymentsOverview` |
| `invoice_details` | `/organizations/payments/invoice` | Page | `InvoiceDetails` |
| `payment_interface` | `/organizations/payments/checkout` | Page | `PaymentInterface` |
| `payment_interface_failed` | `/organizations/payments/checkout?state=failed` | failed | `PaymentInterfaceFailed` |
| `payment_interface_processing` | `/organizations/payments/checkout?state=processing` | processing | `PaymentInterfaceProcessing` |
| `payment_interface_succeeded` | `/organizations/payments/checkout?state=succeeded` | succeeded | `PaymentInterfaceSucceeded` |
| `payment_receipt` | `/organizations/payments/receipt` | Page | `PaymentReceipt` |
| `organization_profile_settings` | `/organizations/settings/profile` | Page | `OrganizationProfileSettings` |
| `users_access` | `/organizations/settings/users` | Page | `UsersAccess` |
| `users_access_invite_user` | `/organizations/settings/users?state=invite` | invite | `UsersAccessInviteUser` |
| `users_access_invitation_sent` | `/organizations/settings/users?state=sent` | sent | `UsersAccessInvitationSent` |
| `notification_preferences` | `/organizations/settings/notifications` | Page | `NotificationPreferences` |
| `notification_preferences_saved` | `/organizations/settings/notifications?state=saved` | saved | `NotificationPreferencesSaved` |
| `account_security` | `/organizations/settings/security` | Page | `AccountSecurity` |
| `account_security_password_updated` | `/organizations/settings/security?state=updated` | updated | `AccountSecurityPasswordUpdated` |
<!-- END SCREEN_MAPPING -->
