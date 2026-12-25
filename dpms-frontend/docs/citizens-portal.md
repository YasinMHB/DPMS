# Citizens Portal

Phase 2 converts the 31 main Citizens Portal screens and 16 alternate states from the supplied HTML. The source markup, Tailwind classes, typography, icons and responsive layouts form the visual baseline. The original archive and source files remain unchanged.

## Run and test

From `dpms-frontend`, run `npm install` and `npm run dev`. Open [the citizen sign-in page](http://localhost:3000/citizens/login). Use `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` for validation.

The verified demo account is `halima.warsame@example.so` with password `Citizen123!`. The unverified account is `amina.nur@example.so` with the same password. The demo verification and password reset code is `123456`, configured in `src/data/mockDatabase.js`. Codes expire after the configured interval. No email or SMS is sent.

## Workflows

- Sign in, register, verify an account, request a password reset and sign out.
- Search and filter the organization directory, open a profile and read its published policy or no-policy state.
- Follow the complaint steps, save a session draft, select evidence names, review and submit a demo complaint, and inspect the complaint list and tracking screens.
- Open notifications, update communication preferences and profile information, and use the help and support screens.
- Alternate states can be inspected with the `state` query parameter shown in the screen mapping below.

## Demo limitations

Authentication and route guards run in the browser and are unsuitable for production authorization. Demo account changes, complaint details, preferences, and draft content live in memory and reset on a full reload. Session storage holds only a demo account ID and a submission reference. Passwords are never stored in browser storage. File selection records filenames for the current session and uploads no files. Support inquiries and additional-information responses are simulated. Policy sections retain the supplied placeholders for approved text.

Production authentication, password hashing, authorization, verification codes, sensitive complaint data, and file handling must be implemented securely on the server. The typed service layer is the integration point for the future API and Better Auth. PostgreSQL, Prisma and Express are not initialized here.

## Source screen mapping

<!-- BEGIN SCREEN_MAPPING -->
| Original folder | Route | State | Component |
|---|---|---|---|
| `01_citizen_login` | `/citizens/login` | Page | `CitizenLogin` |
| `02_citizen_account_registration` | `/citizens/register` | Page | `CitizenAccountRegistration` |
| `03_account_verification` | `/citizens/verify-account` | Page | `AccountVerification` |
| `04_forgot_password` | `/citizens/forgot-password` | Page | `ForgotPassword` |
| `05_password_reset` | `/citizens/reset-password` | Page | `PasswordReset` |
| `06_citizens_dashboard` | `/citizens/dashboard` | Page | `CitizensDashboard` |
| `07_find_registered_organizations` | `/citizens/organizations` | Page | `FindRegisteredOrganizations` |
| `08_organization_public_profile` | `/citizens/organizations/banadir-telecom` | Page | `OrganizationPublicProfile` |
| `09_organization_privacy_policy` | `/citizens/organizations/banadir-telecom/privacy-policy` | Page | `OrganizationPrivacyPolicy` |
| `10_privacy_policy_library` | `/citizens/privacy-policies` | Page | `PrivacyPolicyLibrary` |
| `11_submit_a_complaint_introduction` | `/citizens/complaints/new` | Page | `SubmitAComplaintIntroduction` |
| `12_complainant_information` | `/citizens/complaints/new/complainant` | Page | `ComplainantInformation` |
| `13_select_organization` | `/citizens/complaints/new/organization` | Page | `SelectOrganization` |
| `14_complaint_category` | `/citizens/complaints/new/category` | Page | `ComplaintCategory` |
| `15_incident_details` | `/citizens/complaints/new/details` | Page | `IncidentDetails` |
| `16_impact_on_affected_person` | `/citizens/complaints/new/impact` | Page | `ImpactOnAffectedPerson` |
| `17_supporting_evidence` | `/citizens/complaints/new/evidence` | Page | `SupportingEvidence` |
| `18_requested_action` | `/citizens/complaints/new/action` | Page | `RequestedAction` |
| `19_declaration_and_consent` | `/citizens/complaints/new/declaration` | Page | `DeclarationAndConsent` |
| `20_complaint_review` | `/citizens/complaints/new/review` | Page | `ComplaintReview` |
| `21_submission_confirmation` | `/citizens/complaints/confirmation` | Page | `SubmissionConfirmation` |
| `22_my_complaints` | `/citizens/complaints` | Page | `MyComplaints` |
| `23_complaint_tracking_details` | `/citizens/complaints/CMP-2026-00418` | Page | `ComplaintTrackingDetails` |
| `24_additional_information_response` | `/citizens/complaints/CMP-2026-00418/respond` | Page | `AdditionalInformationResponse` |
| `25_complaint_outcome_final_feedback` | `/citizens/complaints/CMP-2026-00418/outcome` | Page | `ComplaintOutcomeFinalFeedback` |
| `26_notifications_center` | `/citizens/notifications` | Page | `NotificationsCenter` |
| `27_communication_preferences` | `/citizens/settings/notifications` | Page | `CommunicationPreferences` |
| `28_my_profile` | `/citizens/profile` | Page | `MyProfile` |
| `29_account_settings` | `/citizens/settings` | Page | `AccountSettings` |
| `30_help_and_frequently_asked_questions` | `/citizens/help` | Page | `HelpAndFrequentlyAskedQuestions` |
| `31_contact_and_support` | `/citizens/support` | Page | `ContactAndSupport` |
| `citizens_portal_login_invalid_credentials` | `/citizens/login?state=invalid` | invalid | `CitizensPortalLoginInvalidCredentials` |
| `citizens_portal_login_missing_fields` | `/citizens/login?state=missing` | missing | `CitizensPortalLoginMissingFields` |
| `citizens_portal_login_service_unavailable` | `/citizens/login?state=unavailable` | unavailable | `CitizensPortalLoginServiceUnavailable` |
| `citizens_portal_login_verification_required` | `/citizens/login?state=verification-required` | verification-required | `CitizensPortalLoginVerificationRequired` |
| `citizens_portal_account_verification_invalid_code` | `/citizens/verify-account?state=invalid` | invalid | `CitizensPortalAccountVerificationInvalidCode` |
| `citizens_portal_account_verification_verified` | `/citizens/verify-account?state=verified` | verified | `CitizensPortalAccountVerificationVerified` |
| `citizens_portal_find_organizations_error` | `/citizens/organizations?state=error` | error | `CitizensPortalFindOrganizationsError` |
| `citizens_portal_find_organizations_loading` | `/citizens/organizations?state=loading` | loading | `CitizensPortalFindOrganizationsLoading` |
| `citizens_portal_find_organizations_no_results` | `/citizens/organizations?state=no-results` | no-results | `CitizensPortalFindOrganizationsNoResults` |
| `citizens_portal_my_complaints_empty` | `/citizens/complaints?state=empty` | empty | `CitizensPortalMyComplaintsEmpty` |
| `citizens_portal_my_complaints_error` | `/citizens/complaints?state=error` | error | `CitizensPortalMyComplaintsError` |
| `citizens_portal_my_complaints_loading` | `/citizens/complaints?state=loading` | loading | `CitizensPortalMyComplaintsLoading` |
| `citizens_portal_organization_privacy_policy_no_published_policy` | `/citizens/organizations/banadir-telecom/privacy-policy?state=no-policy` | no-policy | `CitizensPortalOrganizationPrivacyPolicyNoPublishedPolicy` |
| `citizens_portal_select_organization_loading` | `/citizens/complaints/new/organization?state=loading` | loading | `CitizensPortalSelectOrganizationLoading` |
| `citizens_portal_select_organization_no_results` | `/citizens/complaints/new/organization?state=no-results` | no-results | `CitizensPortalSelectOrganizationNoResults` |
| `citizens_portal_select_organization_not_found` | `/citizens/complaints/new/organization?state=not-found` | not-found | `CitizensPortalSelectOrganizationNotFound` |
<!-- END SCREEN_MAPPING -->

## Interaction limitations

The supplied service-unavailable, loading and error screens are directly accessible using their state URLs. They simulate source states without a live service. The source does not supply approved policy wording or an actual support delivery endpoint. Complaint tracking for newly submitted records uses the source tracking layout with demo values. The Organizations and DPA Admin portals remain deferred.
