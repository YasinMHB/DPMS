import fs from "node:fs";
import path from "node:path";
import { normalizeOrganizationNavigation } from "./normalize-organization-navigation.mjs";

const source = process.argv[2];
if (!source) throw new Error("Pass the extracted Organizations Portal directory.");
const output = path.resolve("src/features/organizations/screens");
fs.mkdirSync(output, { recursive: true });

// Each row maps an original folder to its route and optional source state.
const mapping = `
organization_portal_welcome|login
organization_portal_welcome_password_recovery|login|recovery
create_organization_account|register
create_organization_account_validation_error|register|invalid
create_organization_account_account_created_successfully|register|created
account_verification|verify
account_verification_invalid_code|verify|invalid
account_verification_verified|verify|verified
organization_setup|setup
organization_setup_duplicate_organization|setup|duplicate
organization_setup_join_existing_organization|setup|join
organization_setup_pending_approval|setup|pending
registration_introduction|registration
registration_wizard_step_1|registration/wizard/1
registration_wizard_step_2|registration/wizard/2
registration_wizard_step_3|registration/wizard/3
registration_wizard_step_4|registration/wizard/4
registration_wizard_step_5|registration/wizard/5
registration_wizard_step_6|registration/wizard/6
registration_wizard_draft_saved|registration/wizard/1|saved
registration_review_confirmation|registration/review
registration_review_confirmation_submitted|registration/review|submitted
application_status_tracker|registration/status
application_status_tracker_approved|registration/status|approved
application_status_tracker_more_info_required|registration/status|more-info
application_status_tracker_rejected|registration/status|rejected
additional_information_response|registration/respond
additional_information_response_sent|registration/respond|sent
organization_dashboard|dashboard
registration_details|registration/details
registration_details_request_amendment|registration/details|amend
registration_details_amendment_submitted|registration/details|submitted
certificate_renewal|certificate
certificate_renewal_expired|certificate|expired
certificate_renewal_suspended|certificate|suspended
certificate_renewal_pending_issuance|certificate|pending
certificate_renewal_renewal_submitted|certificate|submitted
compliance_overview|compliance
compliance_questionnaire|compliance/questionnaire
compliance_questionnaire_draft_saved|compliance/questionnaire|saved
compliance_questionnaire_submitted|compliance/questionnaire|submitted
compliance_response_review|compliance/review
compliance_response_review_version_1.0|compliance/review|v1
corrective_actions|corrective-actions
corrective_actions_upload_evidence|corrective-actions|upload
complaints_overview|complaints
complaint_details|complaints/details
complaint_details_response_submitted|complaints/details|sent
dpa_requests_inbox|requests
dpa_request_details_response|requests/details
dpa_request_details_response_sent|requests/details|sent
data_breach_reporting_overview|breaches
report_data_breach|breaches/report
report_data_breach_submitted|breaches/report|submitted
breach_incident_details|breaches/details
finance_payments_overview|payments
invoice_details|payments/invoice
payment_interface|payments/checkout
payment_interface_failed|payments/checkout|failed
payment_interface_processing|payments/checkout|processing
payment_interface_succeeded|payments/checkout|succeeded
payment_receipt|payments/receipt
organization_profile_settings|settings/profile
users_access|settings/users
users_access_invite_user|settings/users|invite
users_access_invitation_sent|settings/users|sent
notification_preferences|settings/notifications
notification_preferences_saved|settings/notifications|saved
account_security|settings/security
account_security_password_updated|settings/security|updated
`.trim().split("\n").map((line) => {
  const [folder, route, state] = line.split("|");
  return { folder, route, ...(state ? { state } : {}), component: folder.split(/[^a-zA-Z0-9]+/).map((s) => s[0].toUpperCase() + s.slice(1)).join("") };
});

const numbered = {
  "01": "login", "02": "register", "03": "verify", "04": "setup", "05": "registration",
  "06": "registration/wizard/1", "07": "registration/review", "08": "registration/status",
  "09": "registration/respond", "10": "dashboard", "11": "registration/details", "12": "certificate",
  "13": "compliance", "14": "compliance/questionnaire", "15": "compliance/review", "16": "corrective-actions",
  "17": "complaints", "18": "complaints/details", "19": "requests", "20": "requests/details",
  "21": "breaches", "22": "breaches/report", "23": "breaches/details", "24": "payments",
  "25": "payments/invoice", "26": "payments/checkout", "27": "payments/receipt",
  "28": "settings/profile", "29": "settings/users", "30": "settings/notifications", "31": "settings/security",
};
function hrefFor(href) {
  if (href === "../01-home/Home.html") return "/";
  if (href === "../05-resources-faqs/ResourcesFAQs.html") return "/resources";
  const number = href.match(/^\.\.\/org-(\d{2})-/)?.[1];
  if (number && numbered[number]) return "/organizations/" + numbered[number];
  return ({ "#compliance": "/organizations/compliance", "#complaints": "/organizations/complaints",
    "#dpa-requests": "/organizations/requests", "#settings": "/organizations/settings/profile",
    "#recover-password": "/forgot-password?portal=organization" })[href] ?? href;
}

for (const { folder, component } of mapping) {
  const html = fs.readFileSync(path.join(source, folder, "code.html"), "utf8");
  const bodyClass = html.match(/<body\b[^>]*class="([^"]*)"/i)?.[1] ?? "";
  let body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1];
  if (!body) throw new Error("Missing body for " + folder);
  body = body.replace(/<!--[\s\S]*?-->/g, "").replace(/<script\b[\s\S]*?<\/script>/gi, "");
  body = body.replace(/\sclass=/gi, " className=").replace(/\sfor=/gi, " htmlFor=")
    .replace(/\stabindex=/gi, " tabIndex=").replace(/\smaxlength=/gi, " maxLength=")
    .replace(/\sminlength=/gi, " minLength=").replace(/\sinputmode=/gi, " inputMode=")
    .replace(/\sautocomplete=/gi, " autoComplete=").replace(/\sreadonly(?=[\s>])/gi, " readOnly")
    .replace(/\scolspan=/gi, " colSpan=").replace(/\srowspan=/gi, " rowSpan=")
    .replace(/\sstyle="font-size: 84px;"/g, " style={{ fontSize: '84px' }}");
  // Preserve action descriptions as inert data for the React interaction controller.
  body = body.replace(/\son(click|change|submit|input)="([^"]*)"/gi, (_, event, action) => ` data-org-${event.toLowerCase()}="${action}"`);
  body = body.replace(/\shref="([^"]*)"/gi, (_, href) => ` href="${hrefFor(href)}"`);
  body = body.replace(/<form\b([^>]*)>/gi, (_, attrs) => `<form${attrs.replace(/\saction="([^"]*)"/gi, ' data-org-destination="$1"')}>`);
  body = body.replace(/<input\b([^>]*?)(?<!\/)\s*>/gi, (_, attrs) =>
    `<input${attrs.replace(/\svalue=/gi, " defaultValue=").replace(/\schecked(?=[\s>]|$)/gi, " defaultChecked")} />`);
  body = body.replace(/<img\b([^>]*?)(?<!\/)\s*>/gi, "<img$1 />")
    .replace(/<br\b([^>]*?)(?<!\/)\s*>/gi, "<br$1 />").replace(/<hr\b([^>]*?)(?<!\/)\s*>/gi, "<hr$1 />");
  body = body.replace(/\s(rows|cols|maxLength|minLength)="(\d+)"/gi, " $1={$2}");
  const values = {
    "Amina Hassan": "organizationAccounts[0].name",
    "amina.hassan@samplefinance.so": "organizationAccounts[0].email",
    "Sample Financial Services Ltd.": "organizations[4].name",
    "Sample Finance Somalia": "organizationPortal.tradingName",
    "REG-SO-2019-4418": "organizationPortal.registrationNumber",
    "LIC-2024-88210": "organizationPortal.licenseNumber",
    "INV-2026-104": "organizationPortal.invoiceId",
    "REQ-2026-041": "organizationPortal.requestId",
    "BR-2026-004": "organizationPortal.breachId",
    "CMP-2026-112": "organizationPortal.complaintId",
  };
  let usesDatabase = false;
  for (const [literal, property] of Object.entries(values)) {
    const expression = "mockDatabase." + property;
    if (body.includes(">" + literal + "<")) {
      body = body.replaceAll(">" + literal + "<", ">{" + expression + "}<");
      usesDatabase = true;
    }
    if (body.includes(' defaultValue="' + literal + '"')) {
      body = body.replaceAll(' defaultValue="' + literal + '"', " defaultValue={" + expression + "}");
      usesDatabase = true;
    }
  }
  if (folder.startsWith("organization_portal_welcome")) {
    body = body.replace(/(id="signin-pass"[^>]*?) defaultValue="[^"]*"/, "$1 defaultValue={mockDatabase.organizationAccounts[0].password}");
    usesDatabase = true;
  }
  body = body.replace(/<a\b([^>]*href="(?:\/[^"]*)")([^>]*)>([\s\S]*?)<\/a>/gi, "<Link$1$2>$3</Link>");
  const content = `"use client";
/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */
${body.includes("<Link") ? 'import Link from "next/link";' : ""}
${usesDatabase ? 'import { mockDatabase } from "@/data/mockDatabase";' : ""}
export function ${component}() {
  return <div className={${JSON.stringify("organizations-portal " + bodyClass)}}>${body}</div>;
}
`;
  fs.writeFileSync(path.join(output, component + ".tsx"), content);
}
fs.writeFileSync(path.join(output, "registry.json"), JSON.stringify(mapping, null, 2) + "\n");
const routeDir = path.resolve("src/app/organizations/[[...path]]");
fs.mkdirSync(routeDir, { recursive: true });
const imports = mapping.map(({ component }) => `import { ${component} } from "@/features/organizations/screens/${component}";`).join("\n");
const routes = mapping.map(({ route, state, folder, component }) =>
  `  { route: ${JSON.stringify(route)}, state: ${JSON.stringify(state ?? null)}, folder: ${JSON.stringify(folder)}, Screen: ${component} }`).join(",\n");
fs.writeFileSync(path.join(routeDir, "page.tsx"), `${imports}
import { notFound, redirect } from "next/navigation";
import { OrganizationWorkspace } from "@/features/organizations/components/OrganizationWorkspace";
const screens = [
${routes}
];
export default async function Page({ params, searchParams }: {
  params: Promise<{ path?: string[] }>; searchParams: Promise<{ state?: string }>;
}) {
  const [{ path = [] }, query] = await Promise.all([params, searchParams]);
  const route = path.length ? path.join("/") : "login";
  if (route === "forgot-password" || route === "reset-password") redirect("/" + route + "?portal=organization");
  const screen = screens.find((item) => item.route === route && item.state === query.state)
    ?? screens.find((item) => item.route === route && item.state === null);
  if (!screen) notFound();
  return <OrganizationWorkspace screen={screen.folder} state={query.state}><screen.Screen /></OrganizationWorkspace>;
}
`);
normalizeOrganizationNavigation(output);
await import("./connect-portal-screens.mjs");
console.log("Converted", mapping.length, "organization screens.");
