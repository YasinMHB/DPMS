import {demoEnabled} from "@/lib/portal-mode";
import { CitizenLogin } from "@/features/citizens/screens/CitizenLogin";
import { CitizenAccountRegistration } from "@/features/citizens/screens/CitizenAccountRegistration";
import { AccountVerification } from "@/features/citizens/screens/AccountVerification";
import { ForgotPassword } from "@/features/citizens/screens/ForgotPassword";
import { PasswordReset } from "@/features/citizens/screens/PasswordReset";
import { CitizensDashboard } from "@/features/citizens/screens/CitizensDashboard";
import { FindRegisteredOrganizations } from "@/features/citizens/screens/FindRegisteredOrganizations";
import { OrganizationPublicProfile } from "@/features/citizens/screens/OrganizationPublicProfile";
import { OrganizationPrivacyPolicy } from "@/features/citizens/screens/OrganizationPrivacyPolicy";
import { PrivacyPolicyLibrary } from "@/features/citizens/screens/PrivacyPolicyLibrary";
import { SubmitAComplaintIntroduction } from "@/features/citizens/screens/SubmitAComplaintIntroduction";
import { ComplainantInformation } from "@/features/citizens/screens/ComplainantInformation";
import { SelectOrganization } from "@/features/citizens/screens/SelectOrganization";
import { ComplaintCategory } from "@/features/citizens/screens/ComplaintCategory";
import { IncidentDetails } from "@/features/citizens/screens/IncidentDetails";
import { ImpactOnAffectedPerson } from "@/features/citizens/screens/ImpactOnAffectedPerson";
import { SupportingEvidence } from "@/features/citizens/screens/SupportingEvidence";
import { RequestedAction } from "@/features/citizens/screens/RequestedAction";
import { DeclarationAndConsent } from "@/features/citizens/screens/DeclarationAndConsent";
import { ComplaintReview } from "@/features/citizens/screens/ComplaintReview";
import { SubmissionConfirmation } from "@/features/citizens/screens/SubmissionConfirmation";
import { MyComplaints } from "@/features/citizens/screens/MyComplaints";
import { ComplaintTrackingDetails } from "@/features/citizens/screens/ComplaintTrackingDetails";
import { AdditionalInformationResponse } from "@/features/citizens/screens/AdditionalInformationResponse";
import { ComplaintOutcomeFinalFeedback } from "@/features/citizens/screens/ComplaintOutcomeFinalFeedback";
import { NotificationsCenter } from "@/features/citizens/screens/NotificationsCenter";
import { CommunicationPreferences } from "@/features/citizens/screens/CommunicationPreferences";
import { MyProfile } from "@/features/citizens/screens/MyProfile";
import { AccountSettings } from "@/features/citizens/screens/AccountSettings";
import { HelpAndFrequentlyAskedQuestions } from "@/features/citizens/screens/HelpAndFrequentlyAskedQuestions";
import { ContactAndSupport } from "@/features/citizens/screens/ContactAndSupport";
import { CitizensPortalLoginInvalidCredentials } from "@/features/citizens/screens/CitizensPortalLoginInvalidCredentials";
import { CitizensPortalLoginMissingFields } from "@/features/citizens/screens/CitizensPortalLoginMissingFields";
import { CitizensPortalLoginServiceUnavailable } from "@/features/citizens/screens/CitizensPortalLoginServiceUnavailable";
import { CitizensPortalLoginVerificationRequired } from "@/features/citizens/screens/CitizensPortalLoginVerificationRequired";
import { CitizensPortalAccountVerificationInvalidCode } from "@/features/citizens/screens/CitizensPortalAccountVerificationInvalidCode";
import { CitizensPortalAccountVerificationVerified } from "@/features/citizens/screens/CitizensPortalAccountVerificationVerified";
import { CitizensPortalFindOrganizationsError } from "@/features/citizens/screens/CitizensPortalFindOrganizationsError";
import { CitizensPortalFindOrganizationsLoading } from "@/features/citizens/screens/CitizensPortalFindOrganizationsLoading";
import { CitizensPortalFindOrganizationsNoResults } from "@/features/citizens/screens/CitizensPortalFindOrganizationsNoResults";
import { CitizensPortalMyComplaintsEmpty } from "@/features/citizens/screens/CitizensPortalMyComplaintsEmpty";
import { CitizensPortalMyComplaintsError } from "@/features/citizens/screens/CitizensPortalMyComplaintsError";
import { CitizensPortalMyComplaintsLoading } from "@/features/citizens/screens/CitizensPortalMyComplaintsLoading";
import { CitizensPortalOrganizationPrivacyPolicyNoPublishedPolicy } from "@/features/citizens/screens/CitizensPortalOrganizationPrivacyPolicyNoPublishedPolicy";
import { CitizensPortalSelectOrganizationLoading } from "@/features/citizens/screens/CitizensPortalSelectOrganizationLoading";
import { CitizensPortalSelectOrganizationNoResults } from "@/features/citizens/screens/CitizensPortalSelectOrganizationNoResults";
import { CitizensPortalSelectOrganizationNotFound } from "@/features/citizens/screens/CitizensPortalSelectOrganizationNotFound";
import { notFound, redirect } from "next/navigation";
import { mockDatabase } from "@/data/mockDatabase";
import { CitizenInteractions } from "@/features/citizens/components/CitizenInteractions";
import { CitizenRouteGuard } from "@/features/citizens/components/CitizenRouteGuard";

const routes = [
  { route: "login", state: null, Screen: CitizenLogin },
  { route: "register", state: null, Screen: CitizenAccountRegistration },
  { route: "verify-account", state: null, Screen: AccountVerification },
  { route: "forgot-password", state: null, Screen: ForgotPassword },
  { route: "reset-password", state: null, Screen: PasswordReset },
  { route: "dashboard", state: null, Screen: CitizensDashboard },
  { route: "organizations", state: null, Screen: FindRegisteredOrganizations },
  { route: "organizations/banadir-telecom", state: null, Screen: OrganizationPublicProfile },
  { route: "organizations/banadir-telecom/privacy-policy", state: null, Screen: OrganizationPrivacyPolicy },
  { route: "privacy-policies", state: null, Screen: PrivacyPolicyLibrary },
  { route: "complaints/new", state: null, Screen: SubmitAComplaintIntroduction },
  { route: "complaints/new/complainant", state: null, Screen: ComplainantInformation },
  { route: "complaints/new/organization", state: null, Screen: SelectOrganization },
  { route: "complaints/new/category", state: null, Screen: ComplaintCategory },
  { route: "complaints/new/details", state: null, Screen: IncidentDetails },
  { route: "complaints/new/impact", state: null, Screen: ImpactOnAffectedPerson },
  { route: "complaints/new/evidence", state: null, Screen: SupportingEvidence },
  { route: "complaints/new/action", state: null, Screen: RequestedAction },
  { route: "complaints/new/declaration", state: null, Screen: DeclarationAndConsent },
  { route: "complaints/new/review", state: null, Screen: ComplaintReview },
  { route: "complaints/confirmation", state: null, Screen: SubmissionConfirmation },
  { route: "complaints", state: null, Screen: MyComplaints },
  { route: "complaints/CMP-2026-00418", state: null, Screen: ComplaintTrackingDetails },
  { route: "complaints/CMP-2026-00418/respond", state: null, Screen: AdditionalInformationResponse },
  { route: "complaints/CMP-2026-00418/outcome", state: null, Screen: ComplaintOutcomeFinalFeedback },
  { route: "notifications", state: null, Screen: NotificationsCenter },
  { route: "settings/notifications", state: null, Screen: CommunicationPreferences },
  { route: "profile", state: null, Screen: MyProfile },
  { route: "settings", state: null, Screen: AccountSettings },
  { route: "help", state: null, Screen: HelpAndFrequentlyAskedQuestions },
  { route: "support", state: null, Screen: ContactAndSupport },
  { route: "login", state: "invalid", Screen: CitizensPortalLoginInvalidCredentials },
  { route: "login", state: "missing", Screen: CitizensPortalLoginMissingFields },
  { route: "login", state: "unavailable", Screen: CitizensPortalLoginServiceUnavailable },
  { route: "login", state: "verification-required", Screen: CitizensPortalLoginVerificationRequired },
  { route: "verify-account", state: "invalid", Screen: CitizensPortalAccountVerificationInvalidCode },
  { route: "verify-account", state: "verified", Screen: CitizensPortalAccountVerificationVerified },
  { route: "organizations", state: "error", Screen: CitizensPortalFindOrganizationsError },
  { route: "organizations", state: "loading", Screen: CitizensPortalFindOrganizationsLoading },
  { route: "organizations", state: "no-results", Screen: CitizensPortalFindOrganizationsNoResults },
  { route: "complaints", state: "empty", Screen: CitizensPortalMyComplaintsEmpty },
  { route: "complaints", state: "error", Screen: CitizensPortalMyComplaintsError },
  { route: "complaints", state: "loading", Screen: CitizensPortalMyComplaintsLoading },
  { route: "organizations/banadir-telecom/privacy-policy", state: "no-policy", Screen: CitizensPortalOrganizationPrivacyPolicyNoPublishedPolicy },
  { route: "complaints/new/organization", state: "loading", Screen: CitizensPortalSelectOrganizationLoading },
  { route: "complaints/new/organization", state: "no-results", Screen: CitizensPortalSelectOrganizationNoResults },
  { route: "complaints/new/organization", state: "not-found", Screen: CitizensPortalSelectOrganizationNotFound }
];
const publicRoutes = new Set(["login", "register", "verify-account", "forgot-password", "reset-password", "organizations", "privacy-policies", "help", "support"]);

export default async function Page({ params, searchParams }: { params: Promise<{ path?: string[] }>; searchParams: Promise<{ state?: string }> }) {
  const [{ path = [] }, query] = await Promise.all([params, searchParams]);
  let route = path.length ? path.join("/") : "login";
    if (route === "forgot-password") redirect("/forgot-password?portal=citizen");
  if (route === "reset-password") redirect("/reset-password?portal=citizen");
  const organization = path[0] === "organizations" && path[1]
    ? mockDatabase.organizations.find((item) => item.slug === path[1]) : undefined;
  if (demoEnabled() && path[0] === "organizations" && path.length > 1 && !organization) notFound();
  const state = demoEnabled() && organization && path[2] === "privacy-policy" && !organization.hasPublishedPrivacyPolicy ? "no-policy" : query.state;
  if (path[0] === "organizations" && path.length === 2) route = "organizations/banadir-telecom";
  if (path[0] === "organizations" && path.length === 3 && path[2] === "privacy-policy") route = "organizations/banadir-telecom/privacy-policy";
  if (path[0] === "complaints" && path.length === 2 && path[1] !== "new" && path[1] !== "confirmation") route = "complaints/CMP-2026-00418";
  if (path[0] === "complaints" && path.length === 3 && path[2] === "respond") route = "complaints/CMP-2026-00418/respond";
  if (path[0] === "complaints" && path.length === 3 && path[2] === "outcome") route = "complaints/CMP-2026-00418/outcome";
  const match = routes.find((item) => item.route === route && item.state === state) ?? routes.find((item) => item.route === route && item.state === null);
  if (!match) notFound();
  const isPublic = publicRoutes.has(path[0] ?? "") || path[0] === "organizations";
  return <CitizenRouteGuard isPublic={isPublic}><CitizenInteractions><match.Screen /></CitizenInteractions></CitizenRouteGuard>;
}

