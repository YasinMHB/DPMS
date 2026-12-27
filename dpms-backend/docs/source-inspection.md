# Source inspection

Inspected the existing frontend instructions, mock data/types, services, validation, route registries, portal documentation and form components. Frontend and original files are preserved. Original ZIP: `../DPMS_Project_System/02_Templete Design.zip` (relative to workspace root); its existing extracted sibling directory was read. No archive extraction or edits were needed.

Found **184 original HTML files** across four portals. The count includes alternate UI states, not distinct entities. The table below records every source title. Actual form labels from the current frontend follow it, so field decisions can be traced to real files.

## Original source screens

| Source HTML relative to template directory | Title |
|---|---|
| Citizens Portal/stitch_somali_dpa_citizens_portal/01_citizen_login/code.html | Citizen Login — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/02_citizen_account_registration/code.html | Citizen Account Registration — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/03_account_verification/code.html | Account Verification — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/04_forgot_password/code.html | Forgot Password — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/05_password_reset/code.html | Password Reset — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/06_citizens_dashboard/code.html | Citizens Dashboard — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/07_find_registered_organizations/code.html | Find Registered Organizations — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/08_organization_public_profile/code.html | Organization Public Profile — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/09_organization_privacy_policy/code.html | Organization Privacy Policy — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/10_privacy_policy_library/code.html | Privacy Policy Library — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/11_submit_a_complaint_introduction/code.html | Submit a Complaint: Introduction — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/12_complainant_information/code.html | Complainant Information — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/13_select_organization/code.html | Select Organization — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/14_complaint_category/code.html | Complaint Category — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/15_incident_details/code.html | Incident Details — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/16_impact_on_affected_person/code.html | Impact on Affected Person — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/17_supporting_evidence/code.html | Supporting Evidence — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/18_requested_action/code.html | Requested Action — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/19_declaration_and_consent/code.html | Declaration and Consent — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/20_complaint_review/code.html | Complaint Review — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/21_submission_confirmation/code.html | Submission Confirmation — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/22_my_complaints/code.html | My Complaints — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/23_complaint_tracking_details/code.html | Complaint Tracking Details — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/24_additional_information_response/code.html | Additional Information Response — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/25_complaint_outcome_final_feedback/code.html | Complaint Outcome / Final Feedback — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/26_notifications_center/code.html | Notifications Center — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/27_communication_preferences/code.html | Communication Preferences — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/28_my_profile/code.html | My Profile — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/29_account_settings/code.html | Account Settings — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/30_help_and_frequently_asked_questions/code.html | Help and Frequently Asked Questions — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/31_contact_and_support/code.html | Contact and Support — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/citizens_portal_account_verification_invalid_code/code.html | Account Verification — Invalid Code — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/citizens_portal_account_verification_verified/code.html | Account Verification — Verified — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/citizens_portal_find_organizations_error/code.html | Find Registered Organizations — Error — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/citizens_portal_find_organizations_loading/code.html | Find Registered Organizations — Loading — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/citizens_portal_find_organizations_no_results/code.html | Find Registered Organizations — No Results — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/citizens_portal_login_invalid_credentials/code.html | Citizen Login — Invalid Credentials — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/citizens_portal_login_missing_fields/code.html | Citizen Login — Missing Fields — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/citizens_portal_login_service_unavailable/code.html | Citizen Login — Service Unavailable — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/citizens_portal_login_verification_required/code.html | Citizen Login — Verification Required — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/citizens_portal_my_complaints_empty/code.html | My Complaints — Empty — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/citizens_portal_my_complaints_error/code.html | My Complaints — Error — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/citizens_portal_my_complaints_loading/code.html | My Complaints — Loading — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/citizens_portal_organization_privacy_policy_no_published_policy/code.html | Organization Privacy Policy — No Published Policy — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/citizens_portal_select_organization_loading/code.html | Select Organization — Loading — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/citizens_portal_select_organization_not_found/code.html | Select Organization — Not Found — DPMS Citizens Portal |
| Citizens Portal/stitch_somali_dpa_citizens_portal/citizens_portal_select_organization_no_results/code.html | Select Organization — No Results — DPMS Citizens Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/01b_staff_sign_in_validation_error/code.html | Internal Staff Sign In – Validation Error — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/01c_staff_sign_in_account_locked/code.html | Internal Staff Sign In – Account Locked — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/01d_staff_sign_in_session_expired/code.html | Internal Staff Sign In – Session Expired — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/01_internal_staff_sign_in/code.html | Internal Staff Sign In — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/02b_two_factor_auth_invalid_code/code.html | Two-Factor Authentication – Invalid Code — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/02c_two_factor_auth_verified/code.html | Two-Factor Authentication – Verified — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/02_two_factor_authentication/code.html | Two-Factor Authentication — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/03b_password_recovery_validation_error/code.html | Password Recovery – Validation Error — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/03c_password_recovery_verify_code/code.html | Password Recovery – Verify Code — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/03d_password_recovery_set_new_password/code.html | Password Recovery – Set New Password — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/03e_password_recovery_confirmed/code.html | Password Recovery – Confirmed — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/03_password_recovery/code.html | Password Recovery — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/04_access_restricted/code.html | Access Restricted — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/05_admin_home_dashboard/code.html | Admin Home / Dashboard — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/06_organizations_directory/code.html | Organizations Directory — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/07_organization_administrative_record/code.html | Organization Administrative Record — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/08_organization_record_amendments/code.html | Organization Record Amendments — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/09_organization_submission_approval_queue/code.html | Organization Submission Approval Queue — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/10_registration_application_review_workspace/code.html | Registration Application Review Workspace — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/12b_request_more_info_validation_error/code.html | Request Additional Information – Validation Error — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/12c_request_more_info_sent_confirmation/code.html | Request Additional Information – Sent Confirmation — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/12_request_additional_information/code.html | Request Additional Information — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/15_application_decision_history/code.html | Application Decision History — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/18_certificate_details_verification/code.html | Certificate Details & Verification — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/19b_certificate_decision_return_missing_docs/code.html | Certificate Decision – Return Missing Docs — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/19c_certificate_decision_reject_application/code.html | Certificate Decision – Reject Application — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/19d_certificate_decision_hold_pending_fee/code.html | Certificate Decision – Hold Pending Fee — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/19e_certificate_issued_confirmation/code.html | Certificate Issued – Confirmation — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/19_certificate_issuance_decision_review/code.html | Certificate Issuance Decision Review — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/21_certificate_renewal_management/code.html | Certificate Renewal Management — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/24_complaint_intake_and_review_queue/code.html | Complaint Intake and Review Queue — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/25_complaint_details_and_review_workspace/code.html | Complaint Details and Review Workspace — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/28_investigation_workspace/code.html | Investigation Workspace — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/33_complaint_resolution_and_closure/code.html | Complaint Resolution and Closure — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/34_dpa_requests_overview/code.html | DPA Requests Overview — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/35b_create_dpa_request_validation_error/code.html | Create DPA Request – Validation Error — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/35c_create_dpa_request_sent_confirmation/code.html | Create DPA Request – Sent Confirmation — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/35_create_dpa_request/code.html | Create DPA Request — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/41_compliance_questionnaire_builder/code.html | Compliance Questionnaire Builder — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/44_compliance_submission_review/code.html | Compliance Submission Review — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/45_corrective_action_management/code.html | Corrective Action Management — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/50_data_breach_assessment_workspace/code.html | Data Breach Assessment Workspace — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/52_finance_invoice_management/code.html | Finance & Invoice Management — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/58_reports_centre_export/code.html | Reports Centre & Export — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/61b_create_internal_staff_user/code.html | Create Internal Staff User — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/61c_create_staff_user_validation_error/code.html | Create Staff User – Validation Error — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/61d_staff_user_created_confirmation/code.html | Staff User Created – Confirmation — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/61_internal_users_role_permissions/code.html | Internal Users & Role Permissions — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/66b_admin_settings_validation_error/code.html | Admin Settings – Validation Error — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/66c_admin_settings_configuration_saved/code.html | Admin Settings – Configuration Saved — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/66_admin_settings_workflow_config/code.html | Admin Settings & Workflow Configuration — DPMS Admin Portal |
| DPA admin Portal/stitch_somali_dpa_admin_portal/71_audit_log_overview/code.html | Audit Log Overview — DPMS Admin Portal |
| Introduction Portal/stitch_somalia_dpms_introduction_portal/01-home/Home.html | Somali Data Protection Authority — Public Information & Services |
| Introduction Portal/stitch_somalia_dpms_introduction_portal/01-home-variant/HomeVariant.html | Somali Data Protection Authority — Public Information & Services |
| Introduction Portal/stitch_somalia_dpms_introduction_portal/02-about-dpa/AboutDPA.html | About DPA — Somali Data Protection Authority |
| Introduction Portal/stitch_somalia_dpms_introduction_portal/03-data-protection/DataProtection.html | Data Protection — Somali Data Protection Authority |
| Introduction Portal/stitch_somalia_dpms_introduction_portal/04-services/Services.html | Services — Somali Data Protection Authority |
| Introduction Portal/stitch_somalia_dpms_introduction_portal/05-resources-faqs/ResourcesFAQs.html | Resources & FAQs — Somali Data Protection Authority |
| Introduction Portal/stitch_somalia_dpms_introduction_portal/06-news-updates/NewsUpdates.html | News & Updates — Somali Data Protection Authority |
| Introduction Portal/stitch_somalia_dpms_introduction_portal/07-news-article-detail/NewsArticleDetail.html | Article Detail — Somali Data Protection Authority |
| Introduction Portal/stitch_somalia_dpms_introduction_portal/08-contact/Contact.html | Contact — Somali Data Protection Authority |
| Introduction Portal/stitch_somalia_dpms_introduction_portal/08b-contact-enquiry-submitted/ContactEnquirySubmitted.html | Contact — Somali Data Protection Authority |
| Introduction Portal/stitch_somalia_dpms_introduction_portal/09-verify-certificate/VerifyCertificate.html | Verify a Certificate — Somali Data Protection Authority |
| Introduction Portal/stitch_somalia_dpms_introduction_portal/09b-verify-certificate-expired/VerifyCertificateExpired.html | Verify a Certificate — Somali Data Protection Authority |
| Introduction Portal/stitch_somalia_dpms_introduction_portal/09c-verify-certificate-suspended/VerifyCertificateSuspended.html | Verify a Certificate — Somali Data Protection Authority |
| Introduction Portal/stitch_somalia_dpms_introduction_portal/09d-verify-certificate-invalid-not-found/VerifyCertificateInvalidNotFound.html | Verify a Certificate — Somali Data Protection Authority |
| Introduction Portal/stitch_somalia_dpms_introduction_portal/09e-verify-certificate-loading/VerifyCertificateLoading.html | Verify a Certificate — Somali Data Protection Authority |
| Organizations Portal/stitch_somali_dpa_organization_portal/account_security/code.html | Account Security — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/account_security_password_updated/code.html | Account Security – Password Updated — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/account_verification/code.html | Account Verification — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/account_verification_invalid_code/code.html | Account Verification – Invalid Code — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/account_verification_verified/code.html | Account Verification – Verified — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/additional_information_response/code.html | Additional Information Response — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/additional_information_response_sent/code.html | Additional Information Response – Sent — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/application_status_tracker/code.html | Application Status Tracker — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/application_status_tracker_approved/code.html | Application Status Tracker – Approved — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/application_status_tracker_more_info_required/code.html | Application Status Tracker – More Info Required — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/application_status_tracker_rejected/code.html | Application Status Tracker – Rejected — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/breach_incident_details/code.html | Breach Incident Details — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/certificate_renewal/code.html | Certificate & Renewal — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/certificate_renewal_expired/code.html | Certificate & Renewal – Expired — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/certificate_renewal_pending_issuance/code.html | Certificate & Renewal – Pending Issuance — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/certificate_renewal_renewal_submitted/code.html | Certificate & Renewal – Renewal Submitted — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/certificate_renewal_suspended/code.html | Certificate & Renewal – Suspended — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/complaints_overview/code.html | Complaints Overview — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/complaint_details/code.html | Complaint Details — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/complaint_details_response_submitted/code.html | Complaint Details – Response Submitted — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/compliance_overview/code.html | Compliance Overview — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/compliance_questionnaire/code.html | Compliance Questionnaire — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/compliance_questionnaire_draft_saved/code.html | Compliance Questionnaire – Draft Saved — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/compliance_questionnaire_submitted/code.html | Compliance Questionnaire – Submitted — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/compliance_response_review/code.html | Compliance Response Review — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/compliance_response_review_version_1.0/code.html | Compliance Response Review – Version 1.0 — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/corrective_actions/code.html | Corrective Actions — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/corrective_actions_upload_evidence/code.html | Corrective Actions – Upload Evidence — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/create_organization_account/code.html | Create Organization Account — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/create_organization_account_account_created_successfully/code.html | Create Organization Account – Account Created Successfully — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/create_organization_account_validation_error/code.html | Create Organization Account – Validation Error — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/data_breach_reporting_overview/code.html | Data Breach Reporting Overview — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/dpa_requests_inbox/code.html | DPA Requests Inbox — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/dpa_request_details_response/code.html | DPA Request Details & Response — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/dpa_request_details_response_sent/code.html | DPA Request Details & Response – Sent — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/finance_payments_overview/code.html | Finance & Payments Overview — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/invoice_details/code.html | Invoice Details — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/notification_preferences/code.html | Notification Preferences — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/notification_preferences_saved/code.html | Notification Preferences – Saved — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/organization_dashboard/code.html | Organization Dashboard — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/organization_portal_welcome/code.html | Organization Portal Welcome — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/organization_portal_welcome_password_recovery/code.html | Organization Portal Welcome – Password Recovery — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/organization_profile_settings/code.html | Organization Profile Settings — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/organization_setup/code.html | Organization Setup — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/organization_setup_duplicate_organization/code.html | Organization Setup – Duplicate Organization — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/organization_setup_join_existing_organization/code.html | Organization Setup – Join Existing Organization — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/organization_setup_pending_approval/code.html | Organization Setup – Pending Approval — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/payment_interface/code.html | Payment Interface — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/payment_interface_failed/code.html | Payment Interface – Failed — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/payment_interface_processing/code.html | Payment Interface – Processing — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/payment_interface_succeeded/code.html | Payment Interface – Succeeded — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/payment_receipt/code.html | Payment Receipt — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/registration_details/code.html | Registration Details — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/registration_details_amendment_submitted/code.html | Registration Details – Amendment Submitted — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/registration_details_request_amendment/code.html | Registration Details – Request Amendment — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/registration_introduction/code.html | Registration Introduction — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/registration_review_confirmation/code.html | Registration Review & Confirmation — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/registration_review_confirmation_submitted/code.html | Registration Review & Confirmation – Submitted — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/registration_wizard_draft_saved/code.html | Registration Wizard – Draft Saved — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/registration_wizard_step_1/code.html | Registration Wizard – Step 1 — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/registration_wizard_step_2/code.html | Registration Wizard – Step 2 — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/registration_wizard_step_3/code.html | Registration Wizard – Step 3 — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/registration_wizard_step_4/code.html | Registration Wizard – Step 4 — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/registration_wizard_step_5/code.html | Registration Wizard – Step 5 — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/registration_wizard_step_6/code.html | Registration Wizard – Step 6 — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/report_data_breach/code.html | Report Data Breach — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/report_data_breach_submitted/code.html | Report Data Breach – Submitted — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/users_access/code.html | Users & Access — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/users_access_invitation_sent/code.html | Users & Access – Invitation Sent — Somali DPA DPMS |
| Organizations Portal/stitch_somali_dpa_organization_portal/users_access_invite_user/code.html | Users & Access – Invite User — Somali DPA DPMS |

## Current frontend form fields

### src/features/admin/components/AdminAccountDialog.tsx

- {["Current password", "New password", "Confirm new password"][index]}

### src/features/admin/components/AdminActionDialog.tsx

- {action.prompt}

### src/features/admin/screens/Admin01bStaffSignInValidationError.tsx

- Work Email or Staff ID {getAdminSourceText("01b_staff_sign_in_validation_error", 0)}
- Password

### src/features/admin/screens/Admin01cStaffSignInAccountLocked.tsx

- Work Email or Staff ID
- Password

### src/features/admin/screens/Admin01dStaffSignInSessionExpired.tsx

- Work Email or Staff ID
- Password

### src/features/admin/screens/Admin01InternalStaffSignIn.tsx

- Work Email or Staff ID
- Password

### src/features/admin/screens/Admin02bTwoFactorAuthInvalidCode.tsx

- 6-Digit Verification Code Code mismatch. Please check your authenticator or request a fresh code.

### src/features/admin/screens/Admin02TwoFactorAuthentication.tsx

- 6-Digit Verification Code

### src/features/admin/screens/Admin03bPasswordRecoveryValidationError.tsx

- Work Email External or personal email domains are not permitted for internal staff recovery.

### src/features/admin/screens/Admin03cPasswordRecoveryVerifyCode.tsx

- Recovery Code

### src/features/admin/screens/Admin03dPasswordRecoverySetNewPassword.tsx

- New Password
- Confirm New Password

### src/features/admin/screens/Admin03PasswordRecovery.tsx

- Work Email

### src/features/admin/screens/Admin08OrganizationRecordAmendments.tsx

- Decision Comments

### src/features/admin/screens/Admin10RegistrationApplicationReviewWorkspace.tsx

- Document Review Comments (Internal)

### src/features/admin/screens/Admin12bRequestMoreInfoValidationError.tsx

- Application Section 3. Organization Contact Information 5. Supporting Documents
- Affected Field or Document Specify the exact field or document requiring clarification.
- Explanation of Missing or Unclear Information Provide clear instructions (minimum 20 characters) for the organization.
- Internal Reviewer Notes (Not Visible to Organization)

### src/features/admin/screens/Admin12RequestAdditionalInformation.tsx

- Application Section 3. Organization Contact Information 5. Supporting Documents
- Affected Field or Document
- Explanation of Missing or Unclear Information Please provide a direct telephone number or dedicated extension for the Main Contact Person (Head of Data Compliance) rather than the general customer switchboard.
- Internal Reviewer Notes (Not Visible to Organization)

### src/features/admin/screens/Admin33ComplaintResolutionAndClosure.tsx

- Recorded Outcome Resolved — Corrective Action Completed Resolved — Organization Explanation Accepted Closed — Insufficient Evidence
- Related Corrective Action
- Resolution Summary (Internal Record) Organization confirmed removal of exposed customer CSV archive and submitted verified access-control evidence.
- Citizen Feedback Summary (Subject to Disclosure Rules) {getAdminSourceText("33_complaint_resolution_and_closure", 3)}

### src/features/admin/screens/Admin35bCreateDpaRequestValidationError.tsx

- Organization Premier Bank Somalia {getAdminSourceText("35b_create_dpa_request_validation_error", 1)}
- Related Case Reference
- Request Subject Request subject is required for formal DPA correspondence.
- Questions & Required Evidence Include at least one numbered question or evidence item.

### src/features/admin/screens/Admin35CreateDpaRequest.tsx

- Organization Premier Bank Somalia {getAdminSourceText("35_create_dpa_request", 1)}
- Related Case Reference
- Request Subject
- Questions & Required Evidence 1. Confirm whether customer contact data was shared with any third-party SMS aggregator. 2. Provide copies of consent policies and processor agreements.

### src/features/admin/screens/Admin41ComplianceQuestionnaireBuilder.tsx

- Questionnaire Title
- Instructions for Organizations Complete all required sections and attach supporting policy documents where requested. Submitting a revised version routes to DPA review.

### src/features/admin/screens/Admin44ComplianceSubmissionReview.tsx

- Review Comments

### src/features/admin/screens/Admin50DataBreachAssessmentWorkspace.tsx

- Report completeness verified
- Containment evidence reviewed
- Follow-up questions issued

### src/features/admin/screens/Admin61bCreateInternalStaffUser.tsx

- Full Name
- Official Work Email
- Role Family DPA Officer Admin Super Admin
- Assigned Department / Queue Compliance & Inspections Registration & Licensing Complaints & Investigations
- Require mandatory Two-Factor Authentication (2FA) on first sign-in and record provisioning in the Audit Log.

### src/features/admin/screens/Admin61cCreateStaffUserValidationError.tsx

- Full Name Individual staff member's full legal name is required.
- Official Work Email {getAdminSourceText("61c_create_staff_user_validation_error", 1)}
- Role Family DPA Officer Admin Super Admin
- Assigned Department / Queue Compliance & Inspections
- Require mandatory Two-Factor Authentication (2FA) on first sign-in and record provisioning in the Audit Log.

### src/features/admin/screens/Admin66bAdminSettingsValidationError.tsx

- DPA Request Response Window (Days) Response window must be at least 1 business day.
- Audit Log Retention (Years) Minimum statutory audit retention is 5 years.

### src/features/auth/PortalRecovery.tsx

- Registered email
- Verification Code
- New Password
- Confirm New Password

### src/features/citizens/screens/AccountSettings.tsx

- Current password
- New password

### src/features/citizens/screens/AccountVerification.tsx

- Verification code

### src/features/citizens/screens/AdditionalInformationResponse.tsx

- Your response

### src/features/citizens/screens/CitizenAccountRegistration.tsx

- Full name
- Email address
- Phone number Used for account verification and permitted complaint updates.
- Password
- Confirm password
- I acknowledge the Citizens Portal privacy notice and understand that my account details are handled for DPMS service access (subject to DPA-approved wording) .

### src/features/citizens/screens/CitizenLogin.tsx

- Email address or account identifier mail Please enter your registered email address or account identifier.
- Password

### src/features/citizens/screens/CitizensPortalAccountVerificationInvalidCode.tsx

- Verification code

### src/features/citizens/screens/CitizensPortalFindOrganizationsNoResults.tsx

- Organization name search
- Organization type All types
- Sector (Public) All sectors
- Public registration status All approved statuses

### src/features/citizens/screens/CitizensPortalLoginInvalidCredentials.tsx

- Email address or account identifier mail
- Password

### src/features/citizens/screens/CitizensPortalLoginMissingFields.tsx

- Email address or account identifier mail Please enter your registered email address or account identifier.
- Password

### src/features/citizens/screens/CitizensPortalLoginServiceUnavailable.tsx

- Email address or account identifier mail
- Password

### src/features/citizens/screens/CitizensPortalLoginVerificationRequired.tsx

- Email address or account identifier mail
- Password

### src/features/citizens/screens/CitizensPortalSelectOrganizationNoResults.tsx

- Search registered organizations search

### src/features/citizens/screens/CitizensPortalSelectOrganizationNotFound.tsx

- Search registered organizations search

### src/features/citizens/screens/CommunicationPreferences.tsx

- Preferred contact method
- Email
- Phone
- SMS
- Email address
- Phone / SMS number
- Notification preferences
- Complaint submission acknowledgments
- Permitted complaint status updates
- Requests for additional information
- Final feedback notifications

### src/features/citizens/screens/ComplainantInformation.tsx

- Full name
- Phone number
- Email address
- City / District
- Preferred contact method
- Email
- Phone
- SMS
- Are you submitting on behalf of another person?
- No, I am submitting for myself
- Yes, on behalf of another person
- Relationship to affected person

### src/features/citizens/screens/ComplaintCategory.tsx

- Complaint Category Choices
- Personal information shared without authorization
- Personal information accessed without authorization
- Personal information exposed or leaked
- Personal information collected improperly
- Personal information used for an unexpected purpose
- Personal information not adequately protected
- Other
- Please explain the category

### src/features/citizens/screens/ContactAndSupport.tsx

- Topic
- Message

### src/features/citizens/screens/DeclarationAndConsent.tsx

- Accuracy Declaration: I declare that the information provided in this complaint is accurate and complete to the best of my knowledge (pending final DPA-approved declaration wording) .
- Review Acknowledgment: I acknowledge that the Somali Data Protection Authority may review this complaint and request further details or supporting evidence if needed.
- Full name
- Date
- Signature or typed confirmation

### src/features/citizens/screens/FindRegisteredOrganizations.tsx

- Organization name search
- Organization type All types Telecommunications company Bank/Financial institution Hospital/Healthcare institution University/Educational institution
- Sector (Public) All sectors Telecommunications Financial Services Healthcare Higher Education
- Public registration status All approved statuses Registered (Public)

### src/features/citizens/screens/ForgotPassword.tsx

- Email address or account identifier

### src/features/citizens/screens/ImpactOnAffectedPerson.tsx

- Select all impacts that apply
- Unwanted calls/messages
- Financial loss
- Identity misuse
- Loss of privacy
- Reputation damage
- Other
- Is the incident still happening?
- Yes
- No
- Not sure
- Have you contacted the organization?
- Yes
- No
- Description of the organization's response

### src/features/citizens/screens/IncidentDetails.tsx

- Incident date
- Date complainant became aware
- Location / Channel
- Website
- Mobile application
- Physical office
- Telephone/SMS
- Social media
- Other
- Personal information involved
- Full name
- Phone number
- Email address
- National ID
- Financial information
- Medical information
- Location information
- Photographs/Videos
- Other
- Description of what happened
- How the complainant discovered it

### src/features/citizens/screens/MyProfile.tsx

- Full name
- Email address
- Phone number
- City / District

### src/features/citizens/screens/PasswordReset.tsx

- Verification code
- New password
- Confirm new password

### src/features/citizens/screens/PrivacyPolicyLibrary.tsx

- Search by organization search
- Organization type All organizations Telecommunications company Bank/Financial institution University/Educational institution

### src/features/citizens/screens/RequestedAction.tsx

- Select requested actions
- Investigate the incident
- Ask the organization to explain
- Help stop unauthorized use or sharing
- Request corrective action
- Other
- Additional comments (optional)

### src/features/citizens/screens/SelectOrganization.tsx

- Search registered organizations search
- {mockDatabase.organizations[0].name} Telecommunications company · Registered (Public) · Sample Data Selected
- {mockDatabase.organizations[1].name} Bank/Financial institution · Registered (Public) · Sample Data
- {mockDatabase.organizations[2].name} Hospital/Healthcare institution · Registered (Public) · Sample Data

### src/features/citizens/screens/SupportingEvidence.tsx

- Types of evidence provided
- Screenshots
- Emails
- SMS messages
- Documents
- Website links
- Other evidence
- Website links (optional)
- Additional explanation

### src/features/integration/ConnectedWorkflows.tsx

- Response for {editing}

### src/features/introduction/screens/CertificateDefaultScreen.tsx

- Certificate ID / Reference badge

### src/features/introduction/screens/CertificateExpiredScreen.tsx

- Certificate ID / Reference badge

### src/features/introduction/screens/CertificateInvalidScreen.tsx

- Certificate ID / Reference badge

### src/features/introduction/screens/CertificateLoadingScreen.tsx

- Certificate ID / Reference badge

### src/features/introduction/screens/CertificateSuspendedScreen.tsx

- Certificate ID / Reference badge

### src/features/introduction/screens/ContactScreen.tsx

- Full name
- Email address
- Enquiry topic General public information Organization registration guidance Certificate verification question Website accessibility
- Message

### src/features/organizations/components/OrganizationPasswordRecovery.tsx

- Work email setEmail(e.target.value)} className={inputClass} />
- Recovery code setCode(e.target.value)} className={inputClass} />
- New password setPassword(e.target.value)} className={inputClass} />
- Confirm password setConfirm(e.target.value)} className={inputClass} />

### src/features/organizations/screens/AccountSecurity.tsx

- Current Password
- New Password

### src/features/organizations/screens/AccountSecurityPasswordUpdated.tsx

- Current Password
- New Password

### src/features/organizations/screens/AccountVerification.tsx

- 6-Digit Verification Code

### src/features/organizations/screens/AccountVerificationInvalidCode.tsx

- 6-Digit Verification Code

### src/features/organizations/screens/AccountVerificationVerified.tsx

- 6-Digit Verification Code

### src/features/organizations/screens/AdditionalInformationResponse.tsx

- Written Explanation * We have attached a high-resolution scan of our operating license (valid through 2027-01-14). Customer personal data is hosted on our primary banking infrastructure with encrypted backups.

### src/features/organizations/screens/AdditionalInformationResponseSent.tsx

- Written Explanation * We have attached a high-resolution scan of our operating license (valid through 2027-01-14). Customer personal data is hosted on our primary banking infrastructure with encrypted backups.

### src/features/organizations/screens/ComplianceQuestionnaire.tsx

- Yes
- No
- Annually (Mandatory)
- Bi-annually
- Onboarding only
- Not yet formalised
- Encryption at rest (AES-256)
- Role-based access control (RBAC)
- Multi-factor authentication (MFA)
- Automated retention & purge
- Q4 · Short Text Designated Data Protection Officer Name
- Q5 · Numeric Standard Customer Data Retention (Months)
- Describe your procedure for handling Data Subject Access & Erasure Requests:

### src/features/organizations/screens/ComplianceQuestionnaireDraftSaved.tsx

- Yes
- No
- Annually (Mandatory)
- Bi-annually
- Onboarding only
- Not yet formalised
- Encryption at rest (AES-256)
- Role-based access control (RBAC)
- Multi-factor authentication (MFA)
- Automated retention & purge
- Q4 · Short Text Designated Data Protection Officer Name
- Q5 · Numeric Standard Customer Data Retention (Months)
- Describe your procedure for handling Data Subject Access & Erasure Requests:

### src/features/organizations/screens/ComplianceQuestionnaireSubmitted.tsx

- Yes
- No
- Annually (Mandatory)
- Bi-annually
- Onboarding only
- Not yet formalised
- Encryption at rest (AES-256)
- Role-based access control (RBAC)
- Multi-factor authentication (MFA)
- Automated retention & purge
- Q4 · Short Text Designated Data Protection Officer Name
- Q5 · Numeric Standard Customer Data Retention (Months)
- Describe your procedure for handling Data Subject Access & Erasure Requests:

### src/features/organizations/screens/CreateOrganizationAccount.tsx

- Full name *
- Work email *
- Phone number *
- Organization name *
- Password * visibility
- Confirm password * visibility
- I confirm that I am authorized to create a DPMS account on behalf of this organization and acknowledge the portal terms of use.

### src/features/organizations/screens/CreateOrganizationAccountValidationError.tsx

- Full name *
- Work email * Enter a valid organization work email.
- Phone number *
- Organization name *
- Password * visibility
- Confirm password * visibility Passwords do not match.
- I confirm that I am authorized to create a DPMS account on behalf of this organization and acknowledge the portal terms of use.

### src/features/organizations/screens/NotificationPreferences.tsx

- DPA Requests & Official Notices Immediate email & SMS alerts for statutory requests.
- Compliance Cycle Reminders Reminders 14 days and 3 days before questionnaire due dates.
- Certificate Expiry & Invoices Annual renewal and payment receipt notifications.

### src/features/organizations/screens/NotificationPreferencesSaved.tsx

- DPA Requests & Official Notices Immediate email & SMS alerts for statutory requests.
- Compliance Cycle Reminders Reminders 14 days and 3 days before questionnaire due dates.
- Certificate Expiry & Invoices Annual renewal and payment receipt notifications.

### src/features/organizations/screens/OrganizationPortalWelcome.tsx

- Work email
- Password Forgot password? visibility

### src/features/organizations/screens/OrganizationPortalWelcomePasswordRecovery.tsx

- Work email
- Password Forgot password? visibility

### src/features/organizations/screens/OrganizationSetup.tsx

- Legal organization name{" "} *
- Organization registration number{" "} *
- Organization type * Bank/Financial Institution Government Institution Private Company Hospital/Healthcare Institution University/Educational Institution NGO Telecommunications Company Other

### src/features/organizations/screens/OrganizationSetupDuplicateOrganization.tsx

- Legal organization name *
- Organization registration number *
- Organization type * Bank/Financial Institution Government Institution Private Company Hospital/Healthcare Institution University/Educational Institution NGO Telecommunications Company Other

### src/features/organizations/screens/PaymentInterface.tsx

- Government Bank Transfer (EFT / Swift Reference)
- Mobile Money Gateway (EVC Plus / Zaad / Sahal — Placeholder)
- Corporate Card (Visa / Mastercard)

### src/features/organizations/screens/RegistrationWizardDraftSaved.tsx

- Legal organization name *
- Trading name (if different)
- Organization registration number *
- Organization type * Bank/Financial Institution Government Institution Private Company Hospital/Healthcare Institution University/Educational Institution NGO Telecommunications Company Other
- Sector *
- Organization license number *
- License issue date *
- License expiry date *
- Organization website

### src/features/organizations/screens/RegistrationWizardStep1.tsx

- Legal organization name *
- Trading name (if different)
- Organization registration number *
- Organization type * Bank/Financial Institution Government Institution Private Company Hospital/Healthcare Institution University/Educational Institution NGO Telecommunications Company Other
- Sector *
- Organization license number *
- License issue date *
- License expiry date *
- Organization website

### src/features/organizations/screens/RegistrationWizardStep2.tsx

- Country *
- State / Region *
- District *
- City *
- Street / Building Address *

### src/features/organizations/screens/RegistrationWizardStep3.tsx

- Official organization email *
- Official phone *
- Alternative phone
- Main contact full name *
- Position *
- Contact email *
- Contact phone *

### src/features/organizations/screens/RegistrationWizardStep4.tsx

- Data Controller
- Data Processor
- Both
- Description of main activities * Retail banking, customer account onboarding, and domestic payment processing services.
- Yes
- No
- Description of how the organization handles personal information * Customer identity, contact, and transaction records are encrypted at rest, access-controlled by role, and retained under internal security policy.

### src/features/organizations/screens/RegistrationWizardStep5.tsx

- Additional document names

### src/features/organizations/screens/RegistrationWizardStep6.tsx

- I declare that all information and supporting documents provided in this application are accurate and complete.
- I acknowledge that the Somali Data Protection Authority may review this application and verify submitted records.
- I acknowledge that the DPA may request further information or supporting documents during review.
- Full name *
- Position *
- Signature (Typed Full Name) *
- Date *

### src/features/organizations/screens/ReportDataBreach.tsx

- Incident Discovery Date & Time *
- Estimated Affected Individuals *
- Incident Summary & Root Cause * Unauthorized access attempt on branch reporting workstation; session terminated and credentials rotated within 20 minutes.
- Immediate Containment & Mitigation Actions * Account locked, endpoint isolated from core banking network, forensic log preserved.

### src/features/organizations/screens/ReportDataBreachSubmitted.tsx

- Incident Discovery Date & Time *
- Estimated Affected Individuals *
- Incident Summary & Root Cause * Unauthorized access attempt on branch reporting workstation; session terminated and credentials rotated within 20 minutes.
- Immediate Containment & Mitigation Actions * Account locked, endpoint isolated from core banking network, forensic log preserved.

## Decisions

Loading, invalid-code, empty-table, processing and success variants remain UI states. Reports and dashboards aggregate operational records. FAQs, service cards, headings and layout remain static. Staff workflow settings lack a confirmed persistence contract and remain deferred. No one-table-per-screen design. Original mock passwords and predictable codes are not copied into the database.


## Stage 7 update

The Stage 7 implementation maps the organization questionnaire seven types directly. The admin builder Date control uses SHORT_TEXT with format DATE; its Explanatory Response maps to LONG_TEXT, while the organization numeric input uses NUMBER. Breach discovery/count/summary/mitigation fields map to typed data, with unknown incident time/count/root cause supported. No frontend source was edited for API integration. See [implemented contracts](compliance-breaches.md).
