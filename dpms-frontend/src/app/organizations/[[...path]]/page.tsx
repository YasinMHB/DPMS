import { demoEnabled } from "@/lib/portal-mode";
import { OrganizationPortalWelcome } from "@/features/organizations/screens/OrganizationPortalWelcome";
import { OrganizationPortalWelcomePasswordRecovery } from "@/features/organizations/screens/OrganizationPortalWelcomePasswordRecovery";
import { CreateOrganizationAccount } from "@/features/organizations/screens/CreateOrganizationAccount";
import { CreateOrganizationAccountValidationError } from "@/features/organizations/screens/CreateOrganizationAccountValidationError";
import { CreateOrganizationAccountAccountCreatedSuccessfully } from "@/features/organizations/screens/CreateOrganizationAccountAccountCreatedSuccessfully";
import { AccountVerification } from "@/features/organizations/screens/AccountVerification";
import { AccountVerificationInvalidCode } from "@/features/organizations/screens/AccountVerificationInvalidCode";
import { AccountVerificationVerified } from "@/features/organizations/screens/AccountVerificationVerified";
import { OrganizationSetup } from "@/features/organizations/screens/OrganizationSetup";
import { OrganizationSetupDuplicateOrganization } from "@/features/organizations/screens/OrganizationSetupDuplicateOrganization";
import { OrganizationSetupJoinExistingOrganization } from "@/features/organizations/screens/OrganizationSetupJoinExistingOrganization";
import { OrganizationSetupPendingApproval } from "@/features/organizations/screens/OrganizationSetupPendingApproval";
import { RegistrationIntroduction } from "@/features/organizations/screens/RegistrationIntroduction";
import { RegistrationWizardStep1 } from "@/features/organizations/screens/RegistrationWizardStep1";
import { RegistrationWizardStep2 } from "@/features/organizations/screens/RegistrationWizardStep2";
import { RegistrationWizardStep3 } from "@/features/organizations/screens/RegistrationWizardStep3";
import { RegistrationWizardStep4 } from "@/features/organizations/screens/RegistrationWizardStep4";
import { RegistrationWizardStep5 } from "@/features/organizations/screens/RegistrationWizardStep5";
import { RegistrationWizardStep6 } from "@/features/organizations/screens/RegistrationWizardStep6";
import { RegistrationWizardDraftSaved } from "@/features/organizations/screens/RegistrationWizardDraftSaved";
import { RegistrationReviewConfirmation } from "@/features/organizations/screens/RegistrationReviewConfirmation";
import { RegistrationReviewConfirmationSubmitted } from "@/features/organizations/screens/RegistrationReviewConfirmationSubmitted";
import { ApplicationStatusTracker } from "@/features/organizations/screens/ApplicationStatusTracker";
import { ApplicationStatusTrackerApproved } from "@/features/organizations/screens/ApplicationStatusTrackerApproved";
import { ApplicationStatusTrackerMoreInfoRequired } from "@/features/organizations/screens/ApplicationStatusTrackerMoreInfoRequired";
import { ApplicationStatusTrackerRejected } from "@/features/organizations/screens/ApplicationStatusTrackerRejected";
import { AdditionalInformationResponse } from "@/features/organizations/screens/AdditionalInformationResponse";
import { AdditionalInformationResponseSent } from "@/features/organizations/screens/AdditionalInformationResponseSent";
import { OrganizationDashboard } from "@/features/organizations/screens/OrganizationDashboard";
import { RegistrationDetails } from "@/features/organizations/screens/RegistrationDetails";
import { RegistrationDetailsRequestAmendment } from "@/features/organizations/screens/RegistrationDetailsRequestAmendment";
import { RegistrationDetailsAmendmentSubmitted } from "@/features/organizations/screens/RegistrationDetailsAmendmentSubmitted";
import { CertificateRenewal } from "@/features/organizations/screens/CertificateRenewal";
import { CertificateRenewalExpired } from "@/features/organizations/screens/CertificateRenewalExpired";
import { CertificateRenewalSuspended } from "@/features/organizations/screens/CertificateRenewalSuspended";
import { CertificateRenewalPendingIssuance } from "@/features/organizations/screens/CertificateRenewalPendingIssuance";
import { CertificateRenewalRenewalSubmitted } from "@/features/organizations/screens/CertificateRenewalRenewalSubmitted";
import { ComplianceOverview } from "@/features/organizations/screens/ComplianceOverview";
import { ComplianceQuestionnaire } from "@/features/organizations/screens/ComplianceQuestionnaire";
import { ComplianceQuestionnaireDraftSaved } from "@/features/organizations/screens/ComplianceQuestionnaireDraftSaved";
import { ComplianceQuestionnaireSubmitted } from "@/features/organizations/screens/ComplianceQuestionnaireSubmitted";
import { ComplianceResponseReview } from "@/features/organizations/screens/ComplianceResponseReview";
import { ComplianceResponseReviewVersion10 } from "@/features/organizations/screens/ComplianceResponseReviewVersion10";
import { CorrectiveActions } from "@/features/organizations/screens/CorrectiveActions";
import { CorrectiveActionsUploadEvidence } from "@/features/organizations/screens/CorrectiveActionsUploadEvidence";
import { ComplaintsOverview } from "@/features/organizations/screens/ComplaintsOverview";
import { ComplaintDetails } from "@/features/organizations/screens/ComplaintDetails";
import { ComplaintDetailsResponseSubmitted } from "@/features/organizations/screens/ComplaintDetailsResponseSubmitted";
import { DpaRequestsInbox } from "@/features/organizations/screens/DpaRequestsInbox";
import { DpaRequestDetailsResponse } from "@/features/organizations/screens/DpaRequestDetailsResponse";
import { DpaRequestDetailsResponseSent } from "@/features/organizations/screens/DpaRequestDetailsResponseSent";
import { DataBreachReportingOverview } from "@/features/organizations/screens/DataBreachReportingOverview";
import { ReportDataBreach } from "@/features/organizations/screens/ReportDataBreach";
import { ReportDataBreachSubmitted } from "@/features/organizations/screens/ReportDataBreachSubmitted";
import { BreachIncidentDetails } from "@/features/organizations/screens/BreachIncidentDetails";
import { FinancePaymentsOverview } from "@/features/organizations/screens/FinancePaymentsOverview";
import { InvoiceDetails } from "@/features/organizations/screens/InvoiceDetails";
import { PaymentInterface } from "@/features/organizations/screens/PaymentInterface";
import { PaymentInterfaceFailed } from "@/features/organizations/screens/PaymentInterfaceFailed";
import { PaymentInterfaceProcessing } from "@/features/organizations/screens/PaymentInterfaceProcessing";
import { PaymentInterfaceSucceeded } from "@/features/organizations/screens/PaymentInterfaceSucceeded";
import { PaymentReceipt } from "@/features/organizations/screens/PaymentReceipt";
import { OrganizationProfileSettings } from "@/features/organizations/screens/OrganizationProfileSettings";
import { UsersAccess } from "@/features/organizations/screens/UsersAccess";
import { UsersAccessInviteUser } from "@/features/organizations/screens/UsersAccessInviteUser";
import { UsersAccessInvitationSent } from "@/features/organizations/screens/UsersAccessInvitationSent";
import { NotificationPreferences } from "@/features/organizations/screens/NotificationPreferences";
import { NotificationPreferencesSaved } from "@/features/organizations/screens/NotificationPreferencesSaved";
import { AccountSecurity } from "@/features/organizations/screens/AccountSecurity";
import { AccountSecurityPasswordUpdated } from "@/features/organizations/screens/AccountSecurityPasswordUpdated";
import { notFound, redirect } from "next/navigation";
import { OrganizationWorkspace } from "@/features/organizations/components/OrganizationWorkspace";
const screens = [
  {
    route: "login",
    state: null,
    folder: "organization_portal_welcome",
    Screen: OrganizationPortalWelcome,
  },
  {
    route: "login",
    state: "recovery",
    folder: "organization_portal_welcome_password_recovery",
    Screen: OrganizationPortalWelcomePasswordRecovery,
  },
  {
    route: "register",
    state: null,
    folder: "create_organization_account",
    Screen: CreateOrganizationAccount,
  },
  {
    route: "register",
    state: "invalid",
    folder: "create_organization_account_validation_error",
    Screen: CreateOrganizationAccountValidationError,
  },
  {
    route: "register",
    state: "created",
    folder: "create_organization_account_account_created_successfully",
    Screen: CreateOrganizationAccountAccountCreatedSuccessfully,
  },
  {
    route: "verify",
    state: null,
    folder: "account_verification",
    Screen: AccountVerification,
  },
  {
    route: "verify",
    state: "invalid",
    folder: "account_verification_invalid_code",
    Screen: AccountVerificationInvalidCode,
  },
  {
    route: "verify",
    state: "verified",
    folder: "account_verification_verified",
    Screen: AccountVerificationVerified,
  },
  {
    route: "setup",
    state: null,
    folder: "organization_setup",
    Screen: OrganizationSetup,
  },
  {
    route: "setup",
    state: "duplicate",
    folder: "organization_setup_duplicate_organization",
    Screen: OrganizationSetupDuplicateOrganization,
  },
  {
    route: "setup",
    state: "join",
    folder: "organization_setup_join_existing_organization",
    Screen: OrganizationSetupJoinExistingOrganization,
  },
  {
    route: "setup",
    state: "pending",
    folder: "organization_setup_pending_approval",
    Screen: OrganizationSetupPendingApproval,
  },
  {
    route: "registration",
    state: null,
    folder: "registration_introduction",
    Screen: RegistrationIntroduction,
  },
  {
    route: "registration/wizard/1",
    state: null,
    folder: "registration_wizard_step_1",
    Screen: RegistrationWizardStep1,
  },
  {
    route: "registration/wizard/2",
    state: null,
    folder: "registration_wizard_step_2",
    Screen: RegistrationWizardStep2,
  },
  {
    route: "registration/wizard/3",
    state: null,
    folder: "registration_wizard_step_3",
    Screen: RegistrationWizardStep3,
  },
  {
    route: "registration/wizard/4",
    state: null,
    folder: "registration_wizard_step_4",
    Screen: RegistrationWizardStep4,
  },
  {
    route: "registration/wizard/5",
    state: null,
    folder: "registration_wizard_step_5",
    Screen: RegistrationWizardStep5,
  },
  {
    route: "registration/wizard/6",
    state: null,
    folder: "registration_wizard_step_6",
    Screen: RegistrationWizardStep6,
  },
  {
    route: "registration/wizard/1",
    state: "saved",
    folder: "registration_wizard_draft_saved",
    Screen: RegistrationWizardDraftSaved,
  },
  {
    route: "registration/review",
    state: null,
    folder: "registration_review_confirmation",
    Screen: RegistrationReviewConfirmation,
  },
  {
    route: "registration/review",
    state: "submitted",
    folder: "registration_review_confirmation_submitted",
    Screen: RegistrationReviewConfirmationSubmitted,
  },
  {
    route: "registration/status",
    state: null,
    folder: "application_status_tracker",
    Screen: ApplicationStatusTracker,
  },
  {
    route: "registration/status",
    state: "approved",
    folder: "application_status_tracker_approved",
    Screen: ApplicationStatusTrackerApproved,
  },
  {
    route: "registration/status",
    state: "more-info",
    folder: "application_status_tracker_more_info_required",
    Screen: ApplicationStatusTrackerMoreInfoRequired,
  },
  {
    route: "registration/status",
    state: "rejected",
    folder: "application_status_tracker_rejected",
    Screen: ApplicationStatusTrackerRejected,
  },
  {
    route: "registration/respond",
    state: null,
    folder: "additional_information_response",
    Screen: AdditionalInformationResponse,
  },
  {
    route: "registration/respond",
    state: "sent",
    folder: "additional_information_response_sent",
    Screen: AdditionalInformationResponseSent,
  },
  {
    route: "dashboard",
    state: null,
    folder: "organization_dashboard",
    Screen: OrganizationDashboard,
  },
  {
    route: "registration/details",
    state: null,
    folder: "registration_details",
    Screen: RegistrationDetails,
  },
  {
    route: "registration/details",
    state: "amend",
    folder: "registration_details_request_amendment",
    Screen: RegistrationDetailsRequestAmendment,
  },
  {
    route: "registration/details",
    state: "submitted",
    folder: "registration_details_amendment_submitted",
    Screen: RegistrationDetailsAmendmentSubmitted,
  },
  {
    route: "certificate",
    state: null,
    folder: "certificate_renewal",
    Screen: CertificateRenewal,
  },
  {
    route: "certificate",
    state: "expired",
    folder: "certificate_renewal_expired",
    Screen: CertificateRenewalExpired,
  },
  {
    route: "certificate",
    state: "suspended",
    folder: "certificate_renewal_suspended",
    Screen: CertificateRenewalSuspended,
  },
  {
    route: "certificate",
    state: "pending",
    folder: "certificate_renewal_pending_issuance",
    Screen: CertificateRenewalPendingIssuance,
  },
  {
    route: "certificate",
    state: "submitted",
    folder: "certificate_renewal_renewal_submitted",
    Screen: CertificateRenewalRenewalSubmitted,
  },
  {
    route: "compliance",
    state: null,
    folder: "compliance_overview",
    Screen: ComplianceOverview,
  },
  {
    route: "compliance/questionnaire",
    state: null,
    folder: "compliance_questionnaire",
    Screen: ComplianceQuestionnaire,
  },
  {
    route: "compliance/questionnaire",
    state: "saved",
    folder: "compliance_questionnaire_draft_saved",
    Screen: ComplianceQuestionnaireDraftSaved,
  },
  {
    route: "compliance/questionnaire",
    state: "submitted",
    folder: "compliance_questionnaire_submitted",
    Screen: ComplianceQuestionnaireSubmitted,
  },
  {
    route: "compliance/review",
    state: null,
    folder: "compliance_response_review",
    Screen: ComplianceResponseReview,
  },
  {
    route: "compliance/review",
    state: "v1",
    folder: "compliance_response_review_version_1.0",
    Screen: ComplianceResponseReviewVersion10,
  },
  {
    route: "corrective-actions",
    state: null,
    folder: "corrective_actions",
    Screen: CorrectiveActions,
  },
  {
    route: "corrective-actions",
    state: "upload",
    folder: "corrective_actions_upload_evidence",
    Screen: CorrectiveActionsUploadEvidence,
  },
  {
    route: "complaints",
    state: null,
    folder: "complaints_overview",
    Screen: ComplaintsOverview,
  },
  {
    route: "complaints/details",
    state: null,
    folder: "complaint_details",
    Screen: ComplaintDetails,
  },
  {
    route: "complaints/details",
    state: "sent",
    folder: "complaint_details_response_submitted",
    Screen: ComplaintDetailsResponseSubmitted,
  },
  {
    route: "requests",
    state: null,
    folder: "dpa_requests_inbox",
    Screen: DpaRequestsInbox,
  },
  {
    route: "requests/details",
    state: null,
    folder: "dpa_request_details_response",
    Screen: DpaRequestDetailsResponse,
  },
  {
    route: "requests/details",
    state: "sent",
    folder: "dpa_request_details_response_sent",
    Screen: DpaRequestDetailsResponseSent,
  },
  {
    route: "breaches",
    state: null,
    folder: "data_breach_reporting_overview",
    Screen: DataBreachReportingOverview,
  },
  {
    route: "breaches/report",
    state: null,
    folder: "report_data_breach",
    Screen: ReportDataBreach,
  },
  {
    route: "breaches/report",
    state: "submitted",
    folder: "report_data_breach_submitted",
    Screen: ReportDataBreachSubmitted,
  },
  {
    route: "breaches/details",
    state: null,
    folder: "breach_incident_details",
    Screen: BreachIncidentDetails,
  },
  {
    route: "payments",
    state: null,
    folder: "finance_payments_overview",
    Screen: FinancePaymentsOverview,
  },
  {
    route: "payments/invoice",
    state: null,
    folder: "invoice_details",
    Screen: InvoiceDetails,
  },
  {
    route: "payments/checkout",
    state: null,
    folder: "payment_interface",
    Screen: PaymentInterface,
  },
  {
    route: "payments/checkout",
    state: "failed",
    folder: "payment_interface_failed",
    Screen: PaymentInterfaceFailed,
  },
  {
    route: "payments/checkout",
    state: "processing",
    folder: "payment_interface_processing",
    Screen: PaymentInterfaceProcessing,
  },
  {
    route: "payments/checkout",
    state: "succeeded",
    folder: "payment_interface_succeeded",
    Screen: PaymentInterfaceSucceeded,
  },
  {
    route: "payments/receipt",
    state: null,
    folder: "payment_receipt",
    Screen: PaymentReceipt,
  },
  {
    route: "settings/profile",
    state: null,
    folder: "organization_profile_settings",
    Screen: OrganizationProfileSettings,
  },
  {
    route: "settings/users",
    state: null,
    folder: "users_access",
    Screen: UsersAccess,
  },
  {
    route: "settings/users",
    state: "invite",
    folder: "users_access_invite_user",
    Screen: UsersAccessInviteUser,
  },
  {
    route: "settings/users",
    state: "sent",
    folder: "users_access_invitation_sent",
    Screen: UsersAccessInvitationSent,
  },
  {
    route: "settings/notifications",
    state: null,
    folder: "notification_preferences",
    Screen: NotificationPreferences,
  },
  {
    route: "settings/notifications",
    state: "saved",
    folder: "notification_preferences_saved",
    Screen: NotificationPreferencesSaved,
  },
  {
    route: "settings/security",
    state: null,
    folder: "account_security",
    Screen: AccountSecurity,
  },
  {
    route: "settings/security",
    state: "updated",
    folder: "account_security_password_updated",
    Screen: AccountSecurityPasswordUpdated,
  },
];
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<{ state?: string }>;
}) {
  const [{ path = [] }, query] = await Promise.all([params, searchParams]);
  const route = path.length ? path.join("/") : "login";
  if (route === "forgot-password")
    redirect("/forgot-password?portal=organization");
  if (route === "reset-password")
    redirect("/reset-password?portal=organization");
  const state =
    !demoEnabled() && route.startsWith("payments/checkout")
      ? undefined
      : query.state;
  const screen =
    screens.find((item) => item.route === route && item.state === state) ??
    screens.find((item) => item.route === route && item.state === null);
  if (!screen) notFound();
  return (
    <OrganizationWorkspace screen={screen.folder} state={state}>
      <screen.Screen />
    </OrganizationWorkspace>
  );
}
