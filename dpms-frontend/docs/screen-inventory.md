# 02 Template Design — Screen Inventory

**Source:** `02_Templete Design.zip` (read from a temporary extracted copy). Original ZIP and files are unchanged.
**Implementation phase:** All four portals have frontend demo screens. DPA Admin interaction limitations are documented in the admin interaction audit. Final integration remains deferred.

## Archive summary

| Portal | HTML screens | Screenshots | Other files |
|---|---:|---:|---:|
| Introduction Portal | 15 | 0 | 2 text references |
| Citizens Portal | 47 | 47 | 2 text references |
| DPA admin Portal | 52 | 52 | 2 text references |
| Organizations Portal | 70 | 70 | 2 text references |
| **Total** | **184** | **169** | **8 text references** |

The Introduction Portal includes nine primary page designs and alternate states. `01_home_1` and `01_home_2` are the same home page with the portal-access dropdown open and closed respectively; they map to one route and two UI states. The portal includes contact-submitted plus certificate loading, invalid, expired and suspended states. Its HTML uses inline Tailwind CDN configuration, Material Symbols, and Google Fonts references; no bundled image/font assets are present in this portal. The HTML also supplies portal dropdown and mobile navigation interactions, and certificate sample-state behavior.

## Intended route map

Routes for the later portals are provisional folder-based mappings until those portals are inspected in their own implementation phase.

| Original folder | Portal | Screen name | Next.js route | State or page | Implementation status |
|---|---|---|---|---|---|
| `01_citizen_login` | Citizens Portal | citizen login | `/citizens/login` | Page | Implemented (demo) |
| `02_citizen_account_registration` | Citizens Portal | citizen account registration | `/citizens/register` | Page | Implemented (demo) |
| `03_account_verification` | Citizens Portal | account verification | `/citizens/verify-account` | Page | Implemented (demo) |
| `04_forgot_password` | Citizens Portal | forgot password | `/citizens/forgot-password` | Page | Implemented (demo) |
| `05_password_reset` | Citizens Portal | password reset | `/citizens/reset-password` | Page | Implemented (demo) |
| `06_citizens_dashboard` | Citizens Portal | citizens dashboard | `/citizens/dashboard` | Page | Implemented (demo) |
| `07_find_registered_organizations` | Citizens Portal | find registered organizations | `/citizens/organizations` | Page | Implemented (demo) |
| `08_organization_public_profile` | Citizens Portal | organization public profile | `/citizens/organizations/banadir-telecom` | Page | Implemented (demo) |
| `09_organization_privacy_policy` | Citizens Portal | organization privacy policy | `/citizens/organizations/banadir-telecom/privacy-policy` | Page | Implemented (demo) |
| `10_privacy_policy_library` | Citizens Portal | privacy policy library | `/citizens/privacy-policies` | Page | Implemented (demo) |
| `11_submit_a_complaint_introduction` | Citizens Portal | submit a complaint introduction | `/citizens/complaints/new` | Page | Implemented (demo) |
| `12_complainant_information` | Citizens Portal | complainant information | `/citizens/complaints/new/complainant` | Page | Implemented (demo) |
| `13_select_organization` | Citizens Portal | select organization | `/citizens/complaints/new/organization` | Page | Implemented (demo) |
| `14_complaint_category` | Citizens Portal | complaint category | `/citizens/complaints/new/category` | Page | Implemented (demo) |
| `15_incident_details` | Citizens Portal | incident details | `/citizens/complaints/new/details` | Page | Implemented (demo) |
| `16_impact_on_affected_person` | Citizens Portal | impact on affected person | `/citizens/complaints/new/impact` | Page | Implemented (demo) |
| `17_supporting_evidence` | Citizens Portal | supporting evidence | `/citizens/complaints/new/evidence` | Page | Implemented (demo) |
| `18_requested_action` | Citizens Portal | requested action | `/citizens/complaints/new/action` | Page | Implemented (demo) |
| `19_declaration_and_consent` | Citizens Portal | declaration and consent | `/citizens/complaints/new/declaration` | Page | Implemented (demo) |
| `20_complaint_review` | Citizens Portal | complaint review | `/citizens/complaints/new/review` | Page | Implemented (demo) |
| `21_submission_confirmation` | Citizens Portal | submission confirmation | `/citizens/complaints/confirmation` | Page | Implemented (demo) |
| `22_my_complaints` | Citizens Portal | my complaints | `/citizens/complaints` | Page | Implemented (demo) |
| `23_complaint_tracking_details` | Citizens Portal | complaint tracking details | `/citizens/complaints/CMP-2026-00418` | Page | Implemented (demo) |
| `24_additional_information_response` | Citizens Portal | additional information response | `/citizens/complaints/CMP-2026-00418/respond` | Page | Implemented (demo) |
| `25_complaint_outcome_final_feedback` | Citizens Portal | complaint outcome final feedback | `/citizens/complaints/CMP-2026-00418/outcome` | Page | Implemented (demo) |
| `26_notifications_center` | Citizens Portal | notifications center | `/citizens/notifications` | Page | Implemented (demo) |
| `27_communication_preferences` | Citizens Portal | communication preferences | `/citizens/settings/notifications` | Page | Implemented (demo) |
| `28_my_profile` | Citizens Portal | my profile | `/citizens/profile` | Page | Implemented (demo) |
| `29_account_settings` | Citizens Portal | account settings | `/citizens/settings` | Page | Implemented (demo) |
| `30_help_and_frequently_asked_questions` | Citizens Portal | help and frequently asked questions | `/citizens/help` | Page | Implemented (demo) |
| `31_contact_and_support` | Citizens Portal | contact and support | `/citizens/support` | Page | Implemented (demo) |
| `citizens_portal_account_verification_invalid_code` | Citizens Portal | citizens portal account verification invalid code | `/citizens/verify-account?state=invalid` | invalid | Implemented (demo) |
| `citizens_portal_account_verification_verified` | Citizens Portal | citizens portal account verification verified | `/citizens/verify-account?state=verified` | verified | Implemented (demo) |
| `citizens_portal_find_organizations_error` | Citizens Portal | citizens portal find organizations error | `/citizens/organizations?state=error` | error | Implemented (demo) |
| `citizens_portal_find_organizations_loading` | Citizens Portal | citizens portal find organizations loading | `/citizens/organizations?state=loading` | loading | Implemented (demo) |
| `citizens_portal_find_organizations_no_results` | Citizens Portal | citizens portal find organizations no results | `/citizens/organizations?state=no-results` | no-results | Implemented (demo) |
| `citizens_portal_login_invalid_credentials` | Citizens Portal | citizens portal login invalid credentials | `/citizens/login?state=invalid` | invalid | Implemented (demo) |
| `citizens_portal_login_missing_fields` | Citizens Portal | citizens portal login missing fields | `/citizens/login?state=missing` | missing | Implemented (demo) |
| `citizens_portal_login_service_unavailable` | Citizens Portal | citizens portal login service unavailable | `/citizens/login?state=unavailable` | unavailable | Implemented (demo) |
| `citizens_portal_login_verification_required` | Citizens Portal | citizens portal login verification required | `/citizens/login?state=verification-required` | verification-required | Implemented (demo) |
| `citizens_portal_my_complaints_empty` | Citizens Portal | citizens portal my complaints empty | `/citizens/complaints?state=empty` | empty | Implemented (demo) |
| `citizens_portal_my_complaints_error` | Citizens Portal | citizens portal my complaints error | `/citizens/complaints?state=error` | error | Implemented (demo) |
| `citizens_portal_my_complaints_loading` | Citizens Portal | citizens portal my complaints loading | `/citizens/complaints?state=loading` | loading | Implemented (demo) |
| `citizens_portal_organization_privacy_policy_no_published_policy` | Citizens Portal | citizens portal organization privacy policy no published policy | `/citizens/organizations/banadir-telecom/privacy-policy?state=no-policy` | no-policy | Implemented (demo) |
| `citizens_portal_select_organization_loading` | Citizens Portal | citizens portal select organization loading | `/citizens/complaints/new/organization?state=loading` | loading | Implemented (demo) |
| `citizens_portal_select_organization_not_found` | Citizens Portal | citizens portal select organization not found | `/citizens/complaints/new/organization?state=not-found` | not-found | Implemented (demo) |
| `citizens_portal_select_organization_no_results` | Citizens Portal | citizens portal select organization no results | `/citizens/complaints/new/organization?state=no-results` | no-results | Implemented (demo) |
| `01b_staff_sign_in_validation_error` | DPA admin Portal | staff sign in validation error | `/admin/login?state=invalid` | invalid | Implemented (demo) |
| `01c_staff_sign_in_account_locked` | DPA admin Portal | staff sign in account locked | `/admin/login?state=locked` | locked | Implemented (demo) |
| `01d_staff_sign_in_session_expired` | DPA admin Portal | staff sign in session expired | `/admin/login?state=expired` | expired | Implemented (demo) |
| `01_internal_staff_sign_in` | DPA admin Portal | internal staff sign in | `/admin/login` | Page | Implemented (demo) |
| `02b_two_factor_auth_invalid_code` | DPA admin Portal | two factor auth invalid code | `/admin/two-factor?state=invalid` | invalid | Implemented (demo) |
| `02c_two_factor_auth_verified` | DPA admin Portal | two factor auth verified | `/admin/two-factor?state=verified` | verified | Implemented (demo) |
| `02_two_factor_authentication` | DPA admin Portal | two factor authentication | `/admin/two-factor` | Page | Implemented (demo) |
| `03b_password_recovery_validation_error` | DPA admin Portal | password recovery validation error | `/admin/recovery?state=invalid` | invalid | Implemented (demo) |
| `03c_password_recovery_verify_code` | DPA admin Portal | password recovery verify code | `/admin/recovery?state=code` | code | Implemented (demo) |
| `03d_password_recovery_set_new_password` | DPA admin Portal | password recovery set new password | `/admin/recovery?state=password` | password | Implemented (demo) |
| `03e_password_recovery_confirmed` | DPA admin Portal | password recovery confirmed | `/admin/recovery?state=confirmed` | confirmed | Implemented (demo) |
| `03_password_recovery` | DPA admin Portal | password recovery | `/admin/recovery` | Page | Implemented (demo) |
| `04_access_restricted` | DPA admin Portal | access restricted | `/admin/restricted` | Page | Implemented (demo) |
| `05_admin_home_dashboard` | DPA admin Portal | admin home dashboard | `/admin/dashboard` | Page | Implemented (demo) |
| `06_organizations_directory` | DPA admin Portal | organizations directory | `/admin/organizations` | Page | Implemented (demo) |
| `07_organization_administrative_record` | DPA admin Portal | organization administrative record | `/admin/organizations/record` | Page | Implemented (demo) |
| `08_organization_record_amendments` | DPA admin Portal | organization record amendments | `/admin/organizations/amendments` | Page | Implemented (demo) |
| `09_organization_submission_approval_queue` | DPA admin Portal | organization submission approval queue | `/admin/applications` | Page | Implemented (demo) |
| `10_registration_application_review_workspace` | DPA admin Portal | registration application review workspace | `/admin/applications/review` | Page | Implemented (demo) |
| `12b_request_more_info_validation_error` | DPA admin Portal | request more info validation error | `/admin/applications/request-info?state=invalid` | invalid | Implemented (demo) |
| `12c_request_more_info_sent_confirmation` | DPA admin Portal | request more info sent confirmation | `/admin/applications/request-info?state=sent` | sent | Implemented (demo) |
| `12_request_additional_information` | DPA admin Portal | request additional information | `/admin/applications/request-info` | Page | Implemented (demo) |
| `15_application_decision_history` | DPA admin Portal | application decision history | `/admin/applications/history` | Page | Implemented (demo) |
| `18_certificate_details_verification` | DPA admin Portal | certificate details verification | `/admin/certificates/details` | Page | Implemented (demo) |
| `19b_certificate_decision_return_missing_docs` | DPA admin Portal | certificate decision return missing docs | `/admin/certificates/decision?state=missing-docs` | missing-docs | Implemented (demo) |
| `19c_certificate_decision_reject_application` | DPA admin Portal | certificate decision reject application | `/admin/certificates/decision?state=rejected` | rejected | Implemented (demo) |
| `19d_certificate_decision_hold_pending_fee` | DPA admin Portal | certificate decision hold pending fee | `/admin/certificates/decision?state=hold` | hold | Implemented (demo) |
| `19e_certificate_issued_confirmation` | DPA admin Portal | certificate issued confirmation | `/admin/certificates/decision?state=issued` | issued | Implemented (demo) |
| `19_certificate_issuance_decision_review` | DPA admin Portal | certificate issuance decision review | `/admin/certificates/decision` | Page | Implemented (demo) |
| `21_certificate_renewal_management` | DPA admin Portal | certificate renewal management | `/admin/certificates/renewals` | Page | Implemented (demo) |
| `24_complaint_intake_and_review_queue` | DPA admin Portal | complaint intake and review queue | `/admin/complaints` | Page | Implemented (demo) |
| `25_complaint_details_and_review_workspace` | DPA admin Portal | complaint details and review workspace | `/admin/complaints/review` | Page | Implemented (demo) |
| `28_investigation_workspace` | DPA admin Portal | investigation workspace | `/admin/complaints/investigation` | Page | Implemented (demo) |
| `33_complaint_resolution_and_closure` | DPA admin Portal | complaint resolution and closure | `/admin/complaints/closure` | Page | Implemented (demo) |
| `34_dpa_requests_overview` | DPA admin Portal | dpa requests overview | `/admin/requests` | Page | Implemented (demo) |
| `35b_create_dpa_request_validation_error` | DPA admin Portal | create dpa request validation error | `/admin/requests/new?state=invalid` | invalid | Implemented (demo) |
| `35c_create_dpa_request_sent_confirmation` | DPA admin Portal | create dpa request sent confirmation | `/admin/requests/new?state=sent` | sent | Implemented (demo) |
| `35_create_dpa_request` | DPA admin Portal | create dpa request | `/admin/requests/new` | Page | Implemented (demo) |
| `41_compliance_questionnaire_builder` | DPA admin Portal | compliance questionnaire builder | `/admin/compliance/builder` | Page | Implemented (demo) |
| `44_compliance_submission_review` | DPA admin Portal | compliance submission review | `/admin/compliance/review` | Page | Implemented (demo) |
| `45_corrective_action_management` | DPA admin Portal | corrective action management | `/admin/corrective-actions` | Page | Implemented (demo) |
| `50_data_breach_assessment_workspace` | DPA admin Portal | data breach assessment workspace | `/admin/breaches` | Page | Implemented (demo) |
| `52_finance_invoice_management` | DPA admin Portal | finance invoice management | `/admin/finance` | Page | Implemented (demo) |
| `58_reports_centre_export` | DPA admin Portal | reports centre export | `/admin/reports` | Page | Implemented (demo) |
| `61b_create_internal_staff_user` | DPA admin Portal | create internal staff user | `/admin/users/new` | Page | Implemented (demo) |
| `61c_create_staff_user_validation_error` | DPA admin Portal | create staff user validation error | `/admin/users/new?state=invalid` | invalid | Implemented (demo) |
| `61d_staff_user_created_confirmation` | DPA admin Portal | staff user created confirmation | `/admin/users/new?state=created` | created | Implemented (demo) |
| `61_internal_users_role_permissions` | DPA admin Portal | internal users role permissions | `/admin/users` | Page | Implemented (demo) |
| `66b_admin_settings_validation_error` | DPA admin Portal | admin settings validation error | `/admin/settings?state=invalid` | invalid | Implemented (demo) |
| `66c_admin_settings_configuration_saved` | DPA admin Portal | admin settings configuration saved | `/admin/settings?state=saved` | saved | Implemented (demo) |
| `66_admin_settings_workflow_config` | DPA admin Portal | admin settings workflow config | `/admin/settings` | Page | Implemented (demo) |
| `71_audit_log_overview` | DPA admin Portal | audit log overview | `/admin/audit` | Page | Implemented (demo) |
| `01_home_1` | Introduction Portal | home 1 | `/` | Home; portal dropdown open | Complete |
| `01_home_2` | Introduction Portal | home 2 | `/` | Home; portal dropdown closed | Complete |
| `02_about_dpa` | Introduction Portal | about dpa | `/about` | Page | Complete |
| `03_data_protection` | Introduction Portal | data protection | `/data-protection` | Page | Complete |
| `04_services` | Introduction Portal | services | `/services` | Page | Complete |
| `05_resources_faqs` | Introduction Portal | resources faqs | `/resources` | Page | Complete |
| `06_news_updates` | Introduction Portal | news updates | `/news` | Page | Complete |
| `07_news_article_detail` | Introduction Portal | news article detail | `/news/[slug]` | Page | Complete |
| `08b_contact_enquiry_submitted` | Introduction Portal | contact enquiry submitted | `/contact?state=submitted` | Submitted confirmation | Complete |
| `08_contact` | Introduction Portal | contact | `/contact` | Page | Complete |
| `09b_verify_certificate_expired` | Introduction Portal | verify certificate expired | `/verify-certificate?state=expired` | Expired result | Complete |
| `09c_verify_certificate_suspended` | Introduction Portal | verify certificate suspended | `/verify-certificate?state=suspended` | Suspended result | Complete |
| `09d_verify_certificate_invalid_not_found` | Introduction Portal | verify certificate invalid not found | `/verify-certificate?state=invalid` | Invalid/not found result | Complete |
| `09e_verify_certificate_loading` | Introduction Portal | verify certificate loading | `/verify-certificate?state=loading` | Loading | Complete |
| `09_verify_certificate` | Introduction Portal | verify certificate | `/verify-certificate` | Page | Complete |
| `account_security` | Organizations Portal | account security | `/organizations/settings/security` | Page | Implemented (demo) |
| `account_security_password_updated` | Organizations Portal | account security password updated | `/organizations/settings/security?state=updated` | updated | Implemented (demo) |
| `account_verification` | Organizations Portal | account verification | `/organizations/verify` | Page | Implemented (demo) |
| `account_verification_invalid_code` | Organizations Portal | account verification invalid code | `/organizations/verify?state=invalid` | invalid | Implemented (demo) |
| `account_verification_verified` | Organizations Portal | account verification verified | `/organizations/verify?state=verified` | verified | Implemented (demo) |
| `additional_information_response` | Organizations Portal | additional information response | `/organizations/registration/respond` | Page | Implemented (demo) |
| `additional_information_response_sent` | Organizations Portal | additional information response sent | `/organizations/registration/respond?state=sent` | sent | Implemented (demo) |
| `application_status_tracker` | Organizations Portal | application status tracker | `/organizations/registration/status` | Page | Implemented (demo) |
| `application_status_tracker_approved` | Organizations Portal | application status tracker approved | `/organizations/registration/status?state=approved` | approved | Implemented (demo) |
| `application_status_tracker_more_info_required` | Organizations Portal | application status tracker more info required | `/organizations/registration/status?state=more-info` | more-info | Implemented (demo) |
| `application_status_tracker_rejected` | Organizations Portal | application status tracker rejected | `/organizations/registration/status?state=rejected` | rejected | Implemented (demo) |
| `breach_incident_details` | Organizations Portal | breach incident details | `/organizations/breaches/details` | Page | Implemented (demo) |
| `certificate_renewal` | Organizations Portal | certificate renewal | `/organizations/certificate` | Page | Implemented (demo) |
| `certificate_renewal_expired` | Organizations Portal | certificate renewal expired | `/organizations/certificate?state=expired` | expired | Implemented (demo) |
| `certificate_renewal_pending_issuance` | Organizations Portal | certificate renewal pending issuance | `/organizations/certificate?state=pending` | pending | Implemented (demo) |
| `certificate_renewal_renewal_submitted` | Organizations Portal | certificate renewal renewal submitted | `/organizations/certificate?state=submitted` | submitted | Implemented (demo) |
| `certificate_renewal_suspended` | Organizations Portal | certificate renewal suspended | `/organizations/certificate?state=suspended` | suspended | Implemented (demo) |
| `complaints_overview` | Organizations Portal | complaints overview | `/organizations/complaints` | Page | Implemented (demo) |
| `complaint_details` | Organizations Portal | complaint details | `/organizations/complaints/details` | Page | Implemented (demo) |
| `complaint_details_response_submitted` | Organizations Portal | complaint details response submitted | `/organizations/complaints/details?state=sent` | sent | Implemented (demo) |
| `compliance_overview` | Organizations Portal | compliance overview | `/organizations/compliance` | Page | Implemented (demo) |
| `compliance_questionnaire` | Organizations Portal | compliance questionnaire | `/organizations/compliance/questionnaire` | Page | Implemented (demo) |
| `compliance_questionnaire_draft_saved` | Organizations Portal | compliance questionnaire draft saved | `/organizations/compliance/questionnaire?state=saved` | saved | Implemented (demo) |
| `compliance_questionnaire_submitted` | Organizations Portal | compliance questionnaire submitted | `/organizations/compliance/questionnaire?state=submitted` | submitted | Implemented (demo) |
| `compliance_response_review` | Organizations Portal | compliance response review | `/organizations/compliance/review` | Page | Implemented (demo) |
| `compliance_response_review_version_1.0` | Organizations Portal | compliance response review version 1.0 | `/organizations/compliance/review?state=v1` | v1 | Implemented (demo) |
| `corrective_actions` | Organizations Portal | corrective actions | `/organizations/corrective-actions` | Page | Implemented (demo) |
| `corrective_actions_upload_evidence` | Organizations Portal | corrective actions upload evidence | `/organizations/corrective-actions?state=upload` | upload | Implemented (demo) |
| `create_organization_account` | Organizations Portal | create organization account | `/organizations/register` | Page | Implemented (demo) |
| `create_organization_account_account_created_successfully` | Organizations Portal | create organization account account created successfully | `/organizations/register?state=created` | created | Implemented (demo) |
| `create_organization_account_validation_error` | Organizations Portal | create organization account validation error | `/organizations/register?state=invalid` | invalid | Implemented (demo) |
| `data_breach_reporting_overview` | Organizations Portal | data breach reporting overview | `/organizations/breaches` | Page | Implemented (demo) |
| `dpa_requests_inbox` | Organizations Portal | dpa requests inbox | `/organizations/requests` | Page | Implemented (demo) |
| `dpa_request_details_response` | Organizations Portal | dpa request details response | `/organizations/requests/details` | Page | Implemented (demo) |
| `dpa_request_details_response_sent` | Organizations Portal | dpa request details response sent | `/organizations/requests/details?state=sent` | sent | Implemented (demo) |
| `finance_payments_overview` | Organizations Portal | finance payments overview | `/organizations/payments` | Page | Implemented (demo) |
| `invoice_details` | Organizations Portal | invoice details | `/organizations/payments/invoice` | Page | Implemented (demo) |
| `notification_preferences` | Organizations Portal | notification preferences | `/organizations/settings/notifications` | Page | Implemented (demo) |
| `notification_preferences_saved` | Organizations Portal | notification preferences saved | `/organizations/settings/notifications?state=saved` | saved | Implemented (demo) |
| `organization_dashboard` | Organizations Portal | organization dashboard | `/organizations/dashboard` | Page | Implemented (demo) |
| `organization_portal_welcome` | Organizations Portal | organization portal welcome | `/organizations/login` | Page | Implemented (demo) |
| `organization_portal_welcome_password_recovery` | Organizations Portal | organization portal welcome password recovery | `/organizations/login?state=recovery` | recovery | Implemented (demo) |
| `organization_profile_settings` | Organizations Portal | organization profile settings | `/organizations/settings/profile` | Page | Implemented (demo) |
| `organization_setup` | Organizations Portal | organization setup | `/organizations/setup` | Page | Implemented (demo) |
| `organization_setup_duplicate_organization` | Organizations Portal | organization setup duplicate organization | `/organizations/setup?state=duplicate` | duplicate | Implemented (demo) |
| `organization_setup_join_existing_organization` | Organizations Portal | organization setup join existing organization | `/organizations/setup?state=join` | join | Implemented (demo) |
| `organization_setup_pending_approval` | Organizations Portal | organization setup pending approval | `/organizations/setup?state=pending` | pending | Implemented (demo) |
| `payment_interface` | Organizations Portal | payment interface | `/organizations/payments/checkout` | Page | Implemented (demo) |
| `payment_interface_failed` | Organizations Portal | payment interface failed | `/organizations/payments/checkout?state=failed` | failed | Implemented (demo) |
| `payment_interface_processing` | Organizations Portal | payment interface processing | `/organizations/payments/checkout?state=processing` | processing | Implemented (demo) |
| `payment_interface_succeeded` | Organizations Portal | payment interface succeeded | `/organizations/payments/checkout?state=succeeded` | succeeded | Implemented (demo) |
| `payment_receipt` | Organizations Portal | payment receipt | `/organizations/payments/receipt` | Page | Implemented (demo) |
| `registration_details` | Organizations Portal | registration details | `/organizations/registration/details` | Page | Implemented (demo) |
| `registration_details_amendment_submitted` | Organizations Portal | registration details amendment submitted | `/organizations/registration/details?state=submitted` | submitted | Implemented (demo) |
| `registration_details_request_amendment` | Organizations Portal | registration details request amendment | `/organizations/registration/details?state=amend` | amend | Implemented (demo) |
| `registration_introduction` | Organizations Portal | registration introduction | `/organizations/registration` | Page | Implemented (demo) |
| `registration_review_confirmation` | Organizations Portal | registration review confirmation | `/organizations/registration/review` | Page | Implemented (demo) |
| `registration_review_confirmation_submitted` | Organizations Portal | registration review confirmation submitted | `/organizations/registration/review?state=submitted` | submitted | Implemented (demo) |
| `registration_wizard_draft_saved` | Organizations Portal | registration wizard draft saved | `/organizations/registration/wizard/1?state=saved` | saved | Implemented (demo) |
| `registration_wizard_step_1` | Organizations Portal | registration wizard step 1 | `/organizations/registration/wizard/1` | Page | Implemented (demo) |
| `registration_wizard_step_2` | Organizations Portal | registration wizard step 2 | `/organizations/registration/wizard/2` | Page | Implemented (demo) |
| `registration_wizard_step_3` | Organizations Portal | registration wizard step 3 | `/organizations/registration/wizard/3` | Page | Implemented (demo) |
| `registration_wizard_step_4` | Organizations Portal | registration wizard step 4 | `/organizations/registration/wizard/4` | Page | Implemented (demo) |
| `registration_wizard_step_5` | Organizations Portal | registration wizard step 5 | `/organizations/registration/wizard/5` | Page | Implemented (demo) |
| `registration_wizard_step_6` | Organizations Portal | registration wizard step 6 | `/organizations/registration/wizard/6` | Page | Implemented (demo) |
| `report_data_breach` | Organizations Portal | report data breach | `/organizations/breaches/report` | Page | Implemented (demo) |
| `report_data_breach_submitted` | Organizations Portal | report data breach submitted | `/organizations/breaches/report?state=submitted` | submitted | Implemented (demo) |
| `users_access` | Organizations Portal | users access | `/organizations/settings/users` | Page | Implemented (demo) |
| `users_access_invitation_sent` | Organizations Portal | users access invitation sent | `/organizations/settings/users?state=sent` | sent | Implemented (demo) |
| `users_access_invite_user` | Organizations Portal | users access invite user | `/organizations/settings/users?state=invite` | invite | Implemented (demo) |

## Phase 1 scope and assumptions

- Implement the Introduction Portal as nine routes: `/`, `/about`, `/data-protection`, `/services`, `/resources`, `/news`, `/news/[slug]`, `/contact`, and `/verify-certificate`.
- Preserve home dropdown open/closed as one shared header interaction, not separate pages.
- Contact submitted state and certificate result states use the same page component with state derived from interaction or URL.
- Portal entry points remain links to their intended portals; the other portal interfaces are not implemented in phase 1.
- The template contains sample certificate numbers and sample news copy. These will be clearly marked fictional/demo content; no actual certificate validation or official announcement is claimed.
- Official address, telephone, email, statutory powers, leadership, and live statistics are not established by supplied sources and will remain marked placeholders.
- PostgreSQL remains the chosen future backend direction from the prior project baseline; this phase uses only local mock services and no backend.

## Source handling

The HTML, CSS class tokens, embedded JS, state folders, and screenshots are design references. Any conflicting “Figma-only/no code” directions in source text files are subordinate to the current pasted implementation request. Original files remain untouched.
