import fs from "node:fs";
import path from "node:path";

const sourceRoot = process.argv[2];
if (!sourceRoot) throw new Error("Pass the extracted Citizens Portal source directory.");
const outputRoot = path.resolve("src/features/citizens/screens");
fs.mkdirSync(outputRoot, { recursive: true });

const main = [
  ["01_citizen_login", "login"], ["02_citizen_account_registration", "register"], ["03_account_verification", "verify-account"],
  ["04_forgot_password", "forgot-password"], ["05_password_reset", "reset-password"], ["06_citizens_dashboard", "dashboard"],
  ["07_find_registered_organizations", "organizations"], ["08_organization_public_profile", "organizations/banadir-telecom"],
  ["09_organization_privacy_policy", "organizations/banadir-telecom/privacy-policy"], ["10_privacy_policy_library", "privacy-policies"],
  ["11_submit_a_complaint_introduction", "complaints/new"], ["12_complainant_information", "complaints/new/complainant"],
  ["13_select_organization", "complaints/new/organization"], ["14_complaint_category", "complaints/new/category"],
  ["15_incident_details", "complaints/new/details"], ["16_impact_on_affected_person", "complaints/new/impact"],
  ["17_supporting_evidence", "complaints/new/evidence"], ["18_requested_action", "complaints/new/action"],
  ["19_declaration_and_consent", "complaints/new/declaration"], ["20_complaint_review", "complaints/new/review"],
  ["21_submission_confirmation", "complaints/confirmation"], ["22_my_complaints", "complaints"],
  ["23_complaint_tracking_details", "complaints/CMP-2026-00418"], ["24_additional_information_response", "complaints/CMP-2026-00418/respond"],
  ["25_complaint_outcome_final_feedback", "complaints/CMP-2026-00418/outcome"], ["26_notifications_center", "notifications"],
  ["27_communication_preferences", "settings/notifications"], ["28_my_profile", "profile"], ["29_account_settings", "settings"],
  ["30_help_and_frequently_asked_questions", "help"], ["31_contact_and_support", "support"],
];
const variants = [
  ["citizens_portal_login_invalid_credentials", "login", "invalid"], ["citizens_portal_login_missing_fields", "login", "missing"],
  ["citizens_portal_login_service_unavailable", "login", "unavailable"], ["citizens_portal_login_verification_required", "login", "verification-required"],
  ["citizens_portal_account_verification_invalid_code", "verify-account", "invalid"], ["citizens_portal_account_verification_verified", "verify-account", "verified"],
  ["citizens_portal_find_organizations_error", "organizations", "error"], ["citizens_portal_find_organizations_loading", "organizations", "loading"],
  ["citizens_portal_find_organizations_no_results", "organizations", "no-results"], ["citizens_portal_my_complaints_empty", "complaints", "empty"],
  ["citizens_portal_my_complaints_error", "complaints", "error"], ["citizens_portal_my_complaints_loading", "complaints", "loading"],
  ["citizens_portal_organization_privacy_policy_no_published_policy", "organizations/banadir-telecom/privacy-policy", "no-policy"],
  ["citizens_portal_select_organization_loading", "complaints/new/organization", "loading"],
  ["citizens_portal_select_organization_no_results", "complaints/new/organization", "no-results"],
  ["citizens_portal_select_organization_not_found", "complaints/new/organization", "not-found"],
];

const sourceRoutes = new Map([
  ["CitizenLogin.html", "/citizens/login"], ["CitizenRegistration.html", "/citizens/register"],
  ["AccountVerification.html", "/citizens/verify-account"], ["ForgotPassword.html", "/citizens/forgot-password"],
  ["PasswordReset.html", "/citizens/reset-password"], ["CitizensDashboard.html", "/citizens/dashboard"],
  ["FindOrganizations.html", "/citizens/organizations"], ["OrganizationProfile.html", "/citizens/organizations/banadir-telecom"],
  ["OrganizationPrivacyPolicy.html", "/citizens/organizations/banadir-telecom/privacy-policy"], ["PrivacyPolicyLibrary.html", "/citizens/privacy-policies"],
  ["SubmitComplaintIntro.html", "/citizens/complaints/new"], ["ComplainantInformation.html", "/citizens/complaints/new/complainant"],
  ["SelectOrganization.html", "/citizens/complaints/new/organization"], ["ComplaintCategory.html", "/citizens/complaints/new/category"],
  ["IncidentDetails.html", "/citizens/complaints/new/details"], ["ImpactOnPerson.html", "/citizens/complaints/new/impact"],
  ["SupportingEvidence.html", "/citizens/complaints/new/evidence"], ["RequestedAction.html", "/citizens/complaints/new/action"],
  ["DeclarationConsent.html", "/citizens/complaints/new/declaration"], ["ComplaintReview.html", "/citizens/complaints/new/review"],
  ["SubmissionConfirmation.html", "/citizens/complaints/confirmation"], ["MyComplaints.html", "/citizens/complaints"],
  ["ComplaintDetails.html", "/citizens/complaints/CMP-2026-00418"], ["AdditionalInfoResponse.html", "/citizens/complaints/CMP-2026-00418/respond"],
  ["ComplaintOutcome.html", "/citizens/complaints/CMP-2026-00418/outcome"], ["NotificationsCenter.html", "/citizens/notifications"],
  ["CommunicationPreferences.html", "/citizens/settings/notifications"], ["MyProfile.html", "/citizens/profile"],
  ["AccountSettings.html", "/citizens/settings"], ["HelpFaqs.html", "/citizens/help"], ["ContactSupport.html", "/citizens/support"],
]);

const componentForFolder = new Map([...main, ...variants].map(([folder]) => [folder, folder.replace(/^\d+[a-z]?_/, "").split(/[^A-Za-z0-9]+/).map((part) => part[0]?.toUpperCase() + part.slice(1)).join("")]));

function jsxBody(folder, component) {
  const html = fs.readFileSync(path.join(sourceRoot, folder, "code.html"), "utf8");
  const bodyTag = html.match(/<body\b([^>]*)>/i)?.[1] ?? "";
  let body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1];
  if (!body) throw new Error(`No body found in ${folder}`);
  body = body.replace(/<!--[\s\S]*?-->/g, "").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  body = body.replace(/\sclass=/g, " className=").replace(/\sfor=/g, " htmlFor=")
    .replace(/\stabindex=/gi, " tabIndex=").replace(/\smaxlength=/gi, " maxLength=")
    .replace(/\sreadonly(?=[\s>])/gi, " readOnly").replace(/\sautofocus(?=[\s>])/gi, " autoFocus")
    .replace(/\sautocomplete=/gi, " autoComplete=").replace(/\sinputmode=/gi, " inputMode=").replace(/\scolspan=/gi, " colSpan=")
    .replace(/\srowspan=/gi, " rowSpan=").replace(/\snovalidate(?=[\s>])/gi, " noValidate");
  body = body.replace(/style="font-variation-settings: &#39;FILL&#39; 1;"/g, `style={{ fontVariationSettings: "'FILL' 1" }}`)
    .replace(/<option value>/g, '<option value="">');
  body = body.replace(/\b(rows|cols|maxLength)="(\d+)"/gi, "$1={$2}")
    .replace(/<input\b([^>]*?)(?<!\/)\s*>/gi, (tag, attrs) => `<input${attrs.replace(/\svalue=/i, " defaultValue=").replace(/\schecked(?=[\s>])/i, " defaultChecked")}${attrs.endsWith(" ") ? "" : ""} />`)
    .replace(/<img\b([^>]*?)(?<!\/)\s*>/gi, "<img$1 />").replace(/<br\b([^>]*?)(?<!\/)\s*>/gi, "<br$1 />").replace(/<hr\b([^>]*?)(?<!\/)\s*>/gi, "<hr$1 />");
  body = body.replace(/href="\.\.\/[^\"]+\.html"/gi, (match) => {
    const file = match.split("/").pop().replace(/"$/, "");
    const route = sourceRoutes.get(file);
    return route ? `href="${route}"` : match;
  });
  body = body.replace('href="#forgot-password"', 'href="/citizens/forgot-password"').replace('href="#create-account"', 'href="/citizens/register"').replace('href="#account-verification"', 'href="/citizens/verify-account"');
  const hashRoutes = {
    "#privacy-policies": "/citizens/privacy-policies", "#notifications": "/citizens/notifications",
    "#help-guidance": "/citizens/help", "#faqs": "/citizens/help", "#contact-support": "/citizens/support",
    "#my-profile": "/citizens/profile", "#communication-preferences": "/citizens/settings/notifications",
    "#account-settings": "/citizens/settings", "#org-profile": "/citizens/organizations/banadir-telecom",
    "#complaint-details": "/citizens/complaints/CMP-2026-00418", "#step-2-complainant-info": "/citizens/complaints/new/complainant",
  };
  for (const [hash, route] of Object.entries(hashRoutes)) body = body.replaceAll(`href="${hash}"`, `href="${route}"`);
  body = body.replace(/>(Halima Warsame|Banadir Telecom Services|CMP-2026-00418|CMP-2026-00391|CMP-2026-00274)</g, (_, value) => `>{${value === "Halima Warsame" ? "mockDatabase.users[0].name" : value === "Banadir Telecom Services" ? 'mockDatabase.organizations[0].name' : `mockDatabase.complaints.find((item) => item.reference === "${value}")?.reference`}}<`);
  body = body.replace(/(<button\b[^>]*id="open-drawer-btn"[^>]*)(?=>)/i, "$1 onClick={() => setDrawerOpen(true)}")
    .replace(/(<button\b[^>]*id="close-drawer-btn"[^>]*)(?=>)/i, "$1 onClick={() => setDrawerOpen(false)}")
    .replace(/(<button\b[^>]*data-state-btn="([^"]+)"[^>]*)(?=>)/gi, (_, before, state) => `${before} onClick={() => router.push("/citizens/login?state=${state}")}`)
    .replace(/(<button\b[^>]*data-dir-state="([^"]+)"[^>]*)(?=>)/gi, (_, before, state) => `${before} onClick={() => router.push("/citizens/organizations?state=${state}")}`)
    .replace(/(<button\b[^>]*data-cmp-state="([^"]+)"[^>]*)(?=>)/gi, (_, before, state) => `${before} onClick={() => router.push("/citizens/complaints?state=${state}")}`)
    .replace(/(<button\b[^>]*data-v-state="([^"]+)"[^>]*)(?=>)/gi, (_, before, state) => `${before} onClick={() => router.push("/citizens/verify-account?state=${state}")}`);
  body = body.replace(/(<div\b[^>]*id="drawer-backdrop") hidden/i, "$1 hidden={!drawerOpen} onClick={() => setDrawerOpen(false)}");
  const sidebar = body.match(/<aside\b(?=[^>]*id="portal-sidebar")([^>]*)>/i);
  if (sidebar) {
    const className = sidebar[1].match(/className="([^"]+)"/i)?.[1];
    if (className) body = body.replace(sidebar[0], sidebar[0].replace(`className="${className}"`, `className={drawerOpen ? "${className.replace("-translate-x-full", "").trim()}" : "${className}"}`));
  }
  const isLogin = folder === "01_citizen_login" || folder.startsWith("citizens_portal_login_");
  if (isLogin) {
    body = body.replace(/<form\b([^>]*)>/, (tag, attrs) => `<form${attrs} onSubmit={handleLogin}>`);
    if (folder !== "01_citizen_login") body = body.replace('<input type="email"', '<input id="login-email" type="email"');
    body = body.replace(/(<input\b[^>]*id="login-password"[^>]*?)type="password"/, '$1type={showPassword ? "text" : "password"}');
    body = body.replace(/(<button\b[^>]*id="toggle-password"[^>]*)(?=>)/, "$1 onClick={() => setShowPassword((value) => !value)}");
    body = body.replace(/(<button\b(?![^>]*id="toggle-password")[^>]*aria-label="Show password"[^>]*)(?=>)/, '$1 onClick={() => setShowPassword((value) => !value)}');
    body = body.replace(/(<span\b[^>]*id="toggle-password-icon"[^>]*>)[^<]+<\/span>/, '$1{showPassword ? "visibility_off" : "visibility"}</span>');
  }
  if (folder === "02_citizen_account_registration") body = body.replace('<form id="reg-form"', '<form id="reg-form" onSubmit={handleRegistration}').replace(/(<div\b[^>]*id="reg-alert") hidden/i, "$1 hidden={!registrationError}").replace(/(<[^>]+id="reg-alert-msg"[^>]*>)[\s\S]*?(<\/[^>]+>)/, "$1{registrationError}$2");
  const isVerification = folder === "03_account_verification" || folder === "citizens_portal_account_verification_invalid_code";
  if (isVerification) {
    body = body.replace(/<form\b([^>]*)>/, (tag, attrs) => `<form${attrs} onSubmit={handleVerification}>`);
    if (folder !== "03_account_verification") body = body.replace('<input type="text"', '<input id="v-code" type="text"');
    body = body.replace(/(<button\b[^>]*id="resend-btn"[^>]*)(?=>)/, "$1 onClick={() => setResent(true)}").replace(/(<p\b[^>]*id="resend-note") hidden/i, "$1 hidden={!resent}");
  }
  if (folder === "04_forgot_password") body = body.replace('<form id="fp-form"', '<form id="fp-form" onSubmit={handleForgotPassword}').replace(/(<[^>]+id="fp-confirm") hidden/i, "$1 hidden={!resetRequested}");
  if (folder === "05_password_reset") {
    body = body.replace('<form id="pr-form"', '<form id="pr-form" hidden={resetSuccess} onSubmit={handleResetPassword}');
    body = body.replace(/(<form id="pr-form"[^>]*>)/, '$1<label className="flex flex-col gap-1.5"><span className="font-label text-label-md text-on-surface">Verification code</span><input id="pr-code" type="text" required inputMode="numeric" maxLength={6} placeholder="Enter your 6-digit verification code" className="w-full rounded border border-outline-strong bg-surface px-3 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" /></label>');
    body = body.replace(/(<[^>]+id="pr-success") hidden/i, "$1 hidden={!resetSuccess}");
    body = body.replace(/(<[^>]+id="pr-error") hidden/i, "$1 hidden={!resetError}").replace(/(<[^>]+id="pr-error-msg"[^>]*>)[\s\S]*?(<\/[^>]+>)/, "$1{resetError}$2");
  }
  if (folder === "24_additional_information_response") body = body.replace('<form id="resp-form"', '<form id="resp-form" onSubmit={handleAdditionalInfo}').replace(/(<[^>]+id="resp-confirm") hidden/i, "$1 hidden={!submitted}");
  if (folder === "27_communication_preferences") body = body.replace('<form id="pref-form"', '<form id="pref-form" onSubmit={handlePreferences}').replace(/(<[^>]+id="pref-saved") hidden/i, "$1 hidden={!submitted}");
  const organizationSlugs = {
    "Banadir Telecom Services": "banadir-telecom", "Horn Commercial Bank": "horn-commercial-bank",
    "Mogadishu Health Clinic": "mogadishu-health-clinic", "Somali National University": "somali-national-university",
  };
  if (folder === "26_notifications_center") {
    body = body.replace(/<article\b[\s\S]*?<\/article>/gi, (article) => {
      const reference = article.match(/CMP-2026-\d{5}/)?.[0];
      return reference ? article.replace(/href="\/citizens\/complaints\/CMP-2026-00418/g, `href="/citizens/complaints/${reference}`) : article;
    });
  }
  body = body.replace(/<article\b[\s\S]*?<\/article>/gi, (card) => {
    const name = card.match(/data-name="([^"]+)"/)?.[1];
    const slug = name && organizationSlugs[name];
    return slug ? card.replaceAll("/citizens/organizations/banadir-telecom", `/citizens/organizations/${slug}`) : card;
  });
  body = body.replace(/<tr\b[\s\S]*?<\/tr>/gi, (row) => {
    const name = row.match(/data-org="([^"]+)"/)?.[1];
    const slug = name && organizationSlugs[name];
    const reference = row.match(/CMP-2026-\d{5}/)?.[0];
    if (slug) row = row.replaceAll("/citizens/organizations/banadir-telecom", `/citizens/organizations/${slug}`);
    if (reference) row = row.replaceAll("/citizens/complaints/CMP-2026-00418", `/citizens/complaints/${reference}`);
    return row;
  });
  body = body.replace(/>Horn Commercial Bank</g, ">{mockDatabase.organizations[1].name}<")
    .replace(/>Mogadishu Health Clinic</g, ">{mockDatabase.organizations[2].name}<")
    .replace(/>Somali National University</g, ">{mockDatabase.organizations[3].name}<");
  const bodyClass = bodyTag.match(/class="([^"]+)"/)?.[1] ?? "";
  const behaviors = {
    "01_citizen_login": `const [showPassword, setShowPassword] = useState(false);\n  function handleLogin(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); const email = (document.getElementById("login-email") as HTMLInputElement | null)?.value ?? ""; const password = (document.getElementById("login-password") as HTMLInputElement | null)?.value ?? ""; if (!email.trim() || !password.trim()) { router.push("/citizens/login?state=missing"); return; } const result = loginCitizen(email, password); if (!result.ok) { router.push(result.reason === "verification-required" ? "/citizens/login?state=verification-required" : "/citizens/login?state=invalid"); return; } router.push("/citizens/dashboard"); }`,
    "02_citizen_account_registration": `const [registrationError, setRegistrationError] = useState("");\n  function handleRegistration(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); const name = (document.getElementById("reg-name") as HTMLInputElement | null)?.value ?? ""; const email = (document.getElementById("reg-email") as HTMLInputElement | null)?.value ?? ""; const phone = (document.getElementById("reg-phone") as HTMLInputElement | null)?.value ?? ""; const password = (document.getElementById("reg-password") as HTMLInputElement | null)?.value ?? ""; const confirm = (document.getElementById("reg-confirm") as HTMLInputElement | null)?.value ?? ""; const acknowledged = (document.getElementById("reg-ack") as HTMLInputElement | null)?.checked ?? false; if (!name || !email || !phone || !password) { setRegistrationError("Please complete all required fields before continuing."); return; } if (password !== confirm) { setRegistrationError("Passwords do not match. Please re-enter both password fields."); return; } if (!acknowledged) { setRegistrationError("Please confirm the required privacy acknowledgment checkbox to create your account."); return; } const result = registerCitizen({ name, email, phone, password }); if (result.ok) router.push("/citizens/verify-account"); else setRegistrationError("An account already exists for this email address."); }`,
    "03_account_verification": `const [resent, setResent] = useState(false);\n  function handleVerification(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); const code = (document.getElementById("v-code") as HTMLInputElement | null)?.value ?? ""; router.push(verifyCitizenCode(code) ? "/citizens/verify-account?state=verified" : "/citizens/verify-account?state=invalid"); }`,
    "04_forgot_password": `const [resetRequested, setResetRequested] = useState(false);\n  function handleForgotPassword(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); const email = (document.getElementById("fp-email") as HTMLInputElement | null)?.value ?? ""; requestCitizenPasswordReset(email); setResetRequested(true); }`,
    "05_password_reset": `const [resetSuccess, setResetSuccess] = useState(false);\n  const [resetError, setResetError] = useState("");\n  function handleResetPassword(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); const code = (document.getElementById("pr-code") as HTMLInputElement | null)?.value ?? ""; const password = (document.getElementById("pr-new") as HTMLInputElement | null)?.value ?? ""; const confirm = (document.getElementById("pr-confirm") as HTMLInputElement | null)?.value ?? ""; if (password.length < 8) { setResetError("Password must be at least 8 characters long."); return; } if (password !== confirm) { setResetError("Passwords do not match. Please check both fields."); return; } if (resetCitizenPassword(code, password)) setResetSuccess(true); else setResetError("The verification code is incorrect or expired."); }`,
    "24_additional_information_response": `const [submitted, setSubmitted] = useState(false);\n  function handleAdditionalInfo(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); setSubmitted(true); }`,
    "27_communication_preferences": `const [submitted, setSubmitted] = useState(false);\n  function handlePreferences(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); setSubmitted(true); }`,
  }[isLogin ? "01_citizen_login" : isVerification ? "03_account_verification" : folder] ?? "";
  body = body.replace(/(<a\b[^>]*aria-label="Sign Out"[^>]*)(?=>)/i, "$1 onClick={() => logoutCitizen()}");
  body = body.replace(/<a\b([^>]*\bhref="\/citizens[^"]*"[^>]*)>([\s\S]*?)<\/a>/gi, "<Link$1>$2</Link>");
  const content = body + behaviors;
  const services = ["loginCitizen", "registerCitizen", "verifyCitizenCode", "requestCitizenPasswordReset", "resetCitizenPassword", "searchOrganizations", "logoutCitizen"].filter((name) => content.includes(name));
  const imports = [
    content.includes("useState") || content.includes("drawerOpen") ? 'import { useState } from "react";' : "",
    content.includes("router.") ? 'import { useRouter } from "next/navigation";' : "",
    content.includes("<Link") ? 'import Link from "next/link";' : "",
    content.includes("mockDatabase.") ? 'import { mockDatabase } from "@/data/mockDatabase";' : "",
    services.length ? `import { ${services.join(", ")} } from "@/services/citizen.service";` : "",
  ].filter(Boolean).join("\n");
  const hooks = [content.includes("router.") ? "const router = useRouter();" : "", content.includes("drawerOpen") ? "const [drawerOpen, setDrawerOpen] = useState(false);" : ""].filter(Boolean).join("\n  ");
  return `"use client";\n/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */\n${imports}\n\nexport function ${component}() {\n  ${hooks}\n  ${behaviors}\n  return <div className={"citizens-portal " + ${JSON.stringify(bodyClass)}}>${body}</div>;\n}\n`;
}

const registry = [];
for (const [folder, route] of main) {
  const component = componentForFolder.get(folder);
  fs.writeFileSync(path.join(outputRoot, `${component}.tsx`), jsxBody(folder, component));
  registry.push({ folder, route, component });
}
for (const [folder, route, state] of variants) {
  const component = componentForFolder.get(folder);
  fs.writeFileSync(path.join(outputRoot, `${component}.tsx`), jsxBody(folder, component));
  registry.push({ folder, route, state, component });
}
fs.writeFileSync(path.join(outputRoot, "registry.json"), `${JSON.stringify(registry, null, 2)}\n`);
const routePage = registry.map(({ component }) => `import { ${component} } from "@/features/citizens/screens/${component}";`).join("\n");
const routeRows = registry.map(({ route, state, component }) => `{ route: ${JSON.stringify(route)}, state: ${JSON.stringify(state ?? null)}, Screen: ${component} }`).join(",\n  ");
const appRoute = path.resolve("src/app/citizens/[[...path]]");
fs.mkdirSync(appRoute, { recursive: true });
fs.writeFileSync(path.join(appRoute, "page.tsx"), `${routePage}\nimport { notFound } from "next/navigation";\nimport { CitizenRouteGuard } from "@/features/citizens/components/CitizenRouteGuard";\n\nconst routes = [\n  ${routeRows}\n];\nconst publicRoutes = new Set(["login", "register", "verify-account", "forgot-password", "reset-password", "organizations", "privacy-policies", "help", "support"]);\n\nexport default async function Page({ params, searchParams }: { params: Promise<{ path?: string[] }>; searchParams: Promise<{ state?: string }> }) {\n  const [{ path = [] }, query] = await Promise.all([params, searchParams]);\n  let route = path.join("/");\n  if (path[0] === "organizations" && path.length === 2) route = "organizations/banadir-telecom";\n  if (path[0] === "organizations" && path.length === 3 && path[2] === "privacy-policy") route = "organizations/banadir-telecom/privacy-policy";\n  if (path[0] === "complaints" && path.length === 2 && path[1] !== "new" && path[1] !== "confirmation") route = "complaints/CMP-2026-00418";\n  if (path[0] === "complaints" && path.length === 3 && path[2] === "respond") route = "complaints/CMP-2026-00418/respond";\n  if (path[0] === "complaints" && path.length === 3 && path[2] === "outcome") route = "complaints/CMP-2026-00418/outcome";\n  const match = routes.find((item) => item.route === route && item.state === query.state) ?? routes.find((item) => item.route === route && item.state === null);\n  if (!match) notFound();\n  const isPublic = publicRoutes.has(path[0] ?? "") || path[0] === "organizations";\n  return <CitizenRouteGuard isPublic={isPublic}><match.Screen /></CitizenRouteGuard>;\n}\n`);
const pageFile = path.join(appRoute, "page.tsx");
let pageSource = fs.readFileSync(pageFile, "utf8");
pageSource = pageSource.replace('import { CitizenRouteGuard }', 'import { CitizenInteractions } from "@/features/citizens/components/CitizenInteractions";\nimport { CitizenRouteGuard }');
pageSource = pageSource.replace('let route = path.join("/");', 'let route = path.length ? path.join("/") : "login";');
pageSource = pageSource.replace('import { notFound } from "next/navigation";', 'import { notFound } from "next/navigation";\nimport { mockDatabase } from "@/data/mockDatabase";');
pageSource = pageSource.replace('let route = path.length ? path.join("/") : "login";', `let route = path.length ? path.join("/") : "login";
  const organization = path[0] === "organizations" && path[1]
    ? mockDatabase.organizations.find((item) => item.slug === path[1]) : undefined;
  if (path[0] === "organizations" && path.length > 1 && !organization) notFound();
  const state = organization && path[2] === "privacy-policy" && !organization.hasPublishedPrivacyPolicy ? "no-policy" : query.state;`);
pageSource = pageSource.replace('item.state === query.state', 'item.state === state');
pageSource = pageSource.replace("<match.Screen />", "<CitizenInteractions><match.Screen /></CitizenInteractions>");
fs.writeFileSync(pageFile, pageSource);
