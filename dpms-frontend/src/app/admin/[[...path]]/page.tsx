import { Admin01InternalStaffSignIn } from "@/features/admin/screens/Admin01InternalStaffSignIn";
import { Admin01bStaffSignInValidationError } from "@/features/admin/screens/Admin01bStaffSignInValidationError";
import { Admin01cStaffSignInAccountLocked } from "@/features/admin/screens/Admin01cStaffSignInAccountLocked";
import { Admin01dStaffSignInSessionExpired } from "@/features/admin/screens/Admin01dStaffSignInSessionExpired";
import { Admin02TwoFactorAuthentication } from "@/features/admin/screens/Admin02TwoFactorAuthentication";
import { Admin02bTwoFactorAuthInvalidCode } from "@/features/admin/screens/Admin02bTwoFactorAuthInvalidCode";
import { Admin02cTwoFactorAuthVerified } from "@/features/admin/screens/Admin02cTwoFactorAuthVerified";
import { Admin03PasswordRecovery } from "@/features/admin/screens/Admin03PasswordRecovery";
import { Admin03bPasswordRecoveryValidationError } from "@/features/admin/screens/Admin03bPasswordRecoveryValidationError";
import { Admin03cPasswordRecoveryVerifyCode } from "@/features/admin/screens/Admin03cPasswordRecoveryVerifyCode";
import { Admin03dPasswordRecoverySetNewPassword } from "@/features/admin/screens/Admin03dPasswordRecoverySetNewPassword";
import { Admin03ePasswordRecoveryConfirmed } from "@/features/admin/screens/Admin03ePasswordRecoveryConfirmed";
import { Admin04AccessRestricted } from "@/features/admin/screens/Admin04AccessRestricted";
import { Admin05AdminHomeDashboard } from "@/features/admin/screens/Admin05AdminHomeDashboard";
import { Admin06OrganizationsDirectory } from "@/features/admin/screens/Admin06OrganizationsDirectory";
import { Admin07OrganizationAdministrativeRecord } from "@/features/admin/screens/Admin07OrganizationAdministrativeRecord";
import { Admin08OrganizationRecordAmendments } from "@/features/admin/screens/Admin08OrganizationRecordAmendments";
import { Admin09OrganizationSubmissionApprovalQueue } from "@/features/admin/screens/Admin09OrganizationSubmissionApprovalQueue";
import { Admin10RegistrationApplicationReviewWorkspace } from "@/features/admin/screens/Admin10RegistrationApplicationReviewWorkspace";
import { Admin12RequestAdditionalInformation } from "@/features/admin/screens/Admin12RequestAdditionalInformation";
import { Admin12bRequestMoreInfoValidationError } from "@/features/admin/screens/Admin12bRequestMoreInfoValidationError";
import { Admin12cRequestMoreInfoSentConfirmation } from "@/features/admin/screens/Admin12cRequestMoreInfoSentConfirmation";
import { Admin15ApplicationDecisionHistory } from "@/features/admin/screens/Admin15ApplicationDecisionHistory";
import { Admin18CertificateDetailsVerification } from "@/features/admin/screens/Admin18CertificateDetailsVerification";
import { Admin19CertificateIssuanceDecisionReview } from "@/features/admin/screens/Admin19CertificateIssuanceDecisionReview";
import { Admin19bCertificateDecisionReturnMissingDocs } from "@/features/admin/screens/Admin19bCertificateDecisionReturnMissingDocs";
import { Admin19cCertificateDecisionRejectApplication } from "@/features/admin/screens/Admin19cCertificateDecisionRejectApplication";
import { Admin19dCertificateDecisionHoldPendingFee } from "@/features/admin/screens/Admin19dCertificateDecisionHoldPendingFee";
import { Admin19eCertificateIssuedConfirmation } from "@/features/admin/screens/Admin19eCertificateIssuedConfirmation";
import { Admin21CertificateRenewalManagement } from "@/features/admin/screens/Admin21CertificateRenewalManagement";
import { Admin24ComplaintIntakeAndReviewQueue } from "@/features/admin/screens/Admin24ComplaintIntakeAndReviewQueue";
import { Admin25ComplaintDetailsAndReviewWorkspace } from "@/features/admin/screens/Admin25ComplaintDetailsAndReviewWorkspace";
import { Admin28InvestigationWorkspace } from "@/features/admin/screens/Admin28InvestigationWorkspace";
import { Admin33ComplaintResolutionAndClosure } from "@/features/admin/screens/Admin33ComplaintResolutionAndClosure";
import { Admin34DpaRequestsOverview } from "@/features/admin/screens/Admin34DpaRequestsOverview";
import { Admin35CreateDpaRequest } from "@/features/admin/screens/Admin35CreateDpaRequest";
import { Admin35bCreateDpaRequestValidationError } from "@/features/admin/screens/Admin35bCreateDpaRequestValidationError";
import { Admin35cCreateDpaRequestSentConfirmation } from "@/features/admin/screens/Admin35cCreateDpaRequestSentConfirmation";
import { Admin41ComplianceQuestionnaireBuilder } from "@/features/admin/screens/Admin41ComplianceQuestionnaireBuilder";
import { Admin44ComplianceSubmissionReview } from "@/features/admin/screens/Admin44ComplianceSubmissionReview";
import { Admin45CorrectiveActionManagement } from "@/features/admin/screens/Admin45CorrectiveActionManagement";
import { Admin50DataBreachAssessmentWorkspace } from "@/features/admin/screens/Admin50DataBreachAssessmentWorkspace";
import { Admin52FinanceInvoiceManagement } from "@/features/admin/screens/Admin52FinanceInvoiceManagement";
import { Admin58ReportsCentreExport } from "@/features/admin/screens/Admin58ReportsCentreExport";
import { Admin61InternalUsersRolePermissions } from "@/features/admin/screens/Admin61InternalUsersRolePermissions";
import { Admin61bCreateInternalStaffUser } from "@/features/admin/screens/Admin61bCreateInternalStaffUser";
import { Admin61cCreateStaffUserValidationError } from "@/features/admin/screens/Admin61cCreateStaffUserValidationError";
import { Admin61dStaffUserCreatedConfirmation } from "@/features/admin/screens/Admin61dStaffUserCreatedConfirmation";
import { Admin66AdminSettingsWorkflowConfig } from "@/features/admin/screens/Admin66AdminSettingsWorkflowConfig";
import { Admin66bAdminSettingsValidationError } from "@/features/admin/screens/Admin66bAdminSettingsValidationError";
import { Admin66cAdminSettingsConfigurationSaved } from "@/features/admin/screens/Admin66cAdminSettingsConfigurationSaved";
import { Admin71AuditLogOverview } from "@/features/admin/screens/Admin71AuditLogOverview";
import { notFound, redirect } from "next/navigation";
import { AdminWorkspace } from "@/features/admin/components/AdminWorkspace";
const screens = [
  { route: "login", state: null, folder: "01_internal_staff_sign_in", Screen: Admin01InternalStaffSignIn },
  { route: "login", state: "invalid", folder: "01b_staff_sign_in_validation_error", Screen: Admin01bStaffSignInValidationError },
  { route: "login", state: "locked", folder: "01c_staff_sign_in_account_locked", Screen: Admin01cStaffSignInAccountLocked },
  { route: "login", state: "expired", folder: "01d_staff_sign_in_session_expired", Screen: Admin01dStaffSignInSessionExpired },
  { route: "two-factor", state: null, folder: "02_two_factor_authentication", Screen: Admin02TwoFactorAuthentication },
  { route: "two-factor", state: "invalid", folder: "02b_two_factor_auth_invalid_code", Screen: Admin02bTwoFactorAuthInvalidCode },
  { route: "two-factor", state: "verified", folder: "02c_two_factor_auth_verified", Screen: Admin02cTwoFactorAuthVerified },
  { route: "recovery", state: null, folder: "03_password_recovery", Screen: Admin03PasswordRecovery },
  { route: "recovery", state: "invalid", folder: "03b_password_recovery_validation_error", Screen: Admin03bPasswordRecoveryValidationError },
  { route: "recovery", state: "code", folder: "03c_password_recovery_verify_code", Screen: Admin03cPasswordRecoveryVerifyCode },
  { route: "recovery", state: "password", folder: "03d_password_recovery_set_new_password", Screen: Admin03dPasswordRecoverySetNewPassword },
  { route: "recovery", state: "confirmed", folder: "03e_password_recovery_confirmed", Screen: Admin03ePasswordRecoveryConfirmed },
  { route: "restricted", state: null, folder: "04_access_restricted", Screen: Admin04AccessRestricted },
  { route: "dashboard", state: null, folder: "05_admin_home_dashboard", Screen: Admin05AdminHomeDashboard },
  { route: "organizations", state: null, folder: "06_organizations_directory", Screen: Admin06OrganizationsDirectory },
  { route: "organizations/record", state: null, folder: "07_organization_administrative_record", Screen: Admin07OrganizationAdministrativeRecord },
  { route: "organizations/amendments", state: null, folder: "08_organization_record_amendments", Screen: Admin08OrganizationRecordAmendments },
  { route: "applications", state: null, folder: "09_organization_submission_approval_queue", Screen: Admin09OrganizationSubmissionApprovalQueue },
  { route: "applications/review", state: null, folder: "10_registration_application_review_workspace", Screen: Admin10RegistrationApplicationReviewWorkspace },
  { route: "applications/request-info", state: null, folder: "12_request_additional_information", Screen: Admin12RequestAdditionalInformation },
  { route: "applications/request-info", state: "invalid", folder: "12b_request_more_info_validation_error", Screen: Admin12bRequestMoreInfoValidationError },
  { route: "applications/request-info", state: "sent", folder: "12c_request_more_info_sent_confirmation", Screen: Admin12cRequestMoreInfoSentConfirmation },
  { route: "applications/history", state: null, folder: "15_application_decision_history", Screen: Admin15ApplicationDecisionHistory },
  { route: "certificates/details", state: null, folder: "18_certificate_details_verification", Screen: Admin18CertificateDetailsVerification },
  { route: "certificates/decision", state: null, folder: "19_certificate_issuance_decision_review", Screen: Admin19CertificateIssuanceDecisionReview },
  { route: "certificates/decision", state: "missing-docs", folder: "19b_certificate_decision_return_missing_docs", Screen: Admin19bCertificateDecisionReturnMissingDocs },
  { route: "certificates/decision", state: "rejected", folder: "19c_certificate_decision_reject_application", Screen: Admin19cCertificateDecisionRejectApplication },
  { route: "certificates/decision", state: "hold", folder: "19d_certificate_decision_hold_pending_fee", Screen: Admin19dCertificateDecisionHoldPendingFee },
  { route: "certificates/decision", state: "issued", folder: "19e_certificate_issued_confirmation", Screen: Admin19eCertificateIssuedConfirmation },
  { route: "certificates/renewals", state: null, folder: "21_certificate_renewal_management", Screen: Admin21CertificateRenewalManagement },
  { route: "complaints", state: null, folder: "24_complaint_intake_and_review_queue", Screen: Admin24ComplaintIntakeAndReviewQueue },
  { route: "complaints/review", state: null, folder: "25_complaint_details_and_review_workspace", Screen: Admin25ComplaintDetailsAndReviewWorkspace },
  { route: "complaints/investigation", state: null, folder: "28_investigation_workspace", Screen: Admin28InvestigationWorkspace },
  { route: "complaints/closure", state: null, folder: "33_complaint_resolution_and_closure", Screen: Admin33ComplaintResolutionAndClosure },
  { route: "requests", state: null, folder: "34_dpa_requests_overview", Screen: Admin34DpaRequestsOverview },
  { route: "requests/new", state: null, folder: "35_create_dpa_request", Screen: Admin35CreateDpaRequest },
  { route: "requests/new", state: "invalid", folder: "35b_create_dpa_request_validation_error", Screen: Admin35bCreateDpaRequestValidationError },
  { route: "requests/new", state: "sent", folder: "35c_create_dpa_request_sent_confirmation", Screen: Admin35cCreateDpaRequestSentConfirmation },
  { route: "compliance/builder", state: null, folder: "41_compliance_questionnaire_builder", Screen: Admin41ComplianceQuestionnaireBuilder },
  { route: "compliance/review", state: null, folder: "44_compliance_submission_review", Screen: Admin44ComplianceSubmissionReview },
  { route: "corrective-actions", state: null, folder: "45_corrective_action_management", Screen: Admin45CorrectiveActionManagement },
  { route: "breaches", state: null, folder: "50_data_breach_assessment_workspace", Screen: Admin50DataBreachAssessmentWorkspace },
  { route: "finance", state: null, folder: "52_finance_invoice_management", Screen: Admin52FinanceInvoiceManagement },
  { route: "reports", state: null, folder: "58_reports_centre_export", Screen: Admin58ReportsCentreExport },
  { route: "users", state: null, folder: "61_internal_users_role_permissions", Screen: Admin61InternalUsersRolePermissions },
  { route: "users/new", state: null, folder: "61b_create_internal_staff_user", Screen: Admin61bCreateInternalStaffUser },
  { route: "users/new", state: "invalid", folder: "61c_create_staff_user_validation_error", Screen: Admin61cCreateStaffUserValidationError },
  { route: "users/new", state: "created", folder: "61d_staff_user_created_confirmation", Screen: Admin61dStaffUserCreatedConfirmation },
  { route: "settings", state: null, folder: "66_admin_settings_workflow_config", Screen: Admin66AdminSettingsWorkflowConfig },
  { route: "settings", state: "invalid", folder: "66b_admin_settings_validation_error", Screen: Admin66bAdminSettingsValidationError },
  { route: "settings", state: "saved", folder: "66c_admin_settings_configuration_saved", Screen: Admin66cAdminSettingsConfigurationSaved },
  { route: "audit", state: null, folder: "71_audit_log_overview", Screen: Admin71AuditLogOverview }
];
export default async function Page({ params, searchParams }: { params: Promise<{ path?: string[] }>; searchParams: Promise<{ state?: string; ref?: string }> }) {
const [{ path = [] }, query] = await Promise.all([params, searchParams]); const route = path.join("/") || "login";
if (route === "recovery") redirect("/forgot-password?portal=admin");
if (route === "restricted") redirect("/admin/dashboard");
const screen = screens.find(x => x.route === route && x.state === query.state) ?? screens.find(x => x.route === route && x.state === null);
if (!screen) notFound(); return <AdminWorkspace screen={screen.folder} state={query.state} reference={query.ref}><screen.Screen /></AdminWorkspace>; }
