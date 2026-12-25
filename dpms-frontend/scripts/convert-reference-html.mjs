import fs from "node:fs";
import path from "node:path";

const sourceRoot = process.argv[2];
if (!sourceRoot) throw new Error("Pass the extracted Introduction Portal source directory.");
const outputRoot = path.resolve("src/features/introduction/screens");
fs.mkdirSync(outputRoot, { recursive: true });

const screens = [
  ["01_home_2", "HomeScreen"], ["02_about_dpa", "AboutScreen"], ["03_data_protection", "DataProtectionScreen"],
  ["04_services", "ServicesScreen"], ["05_resources_faqs", "ResourcesScreen"], ["06_news_updates", "NewsScreen"],
  ["07_news_article_detail", "NewsArticleScreen"], ["08_contact", "ContactScreen"],
  ["08b_contact_enquiry_submitted", "ContactSubmittedScreen"], ["09_verify_certificate", "CertificateDefaultScreen"],
  ["09b_verify_certificate_expired", "CertificateExpiredScreen"], ["09c_verify_certificate_suspended", "CertificateSuspendedScreen"],
  ["09d_verify_certificate_invalid_not_found", "CertificateInvalidScreen"], ["09e_verify_certificate_loading", "CertificateLoadingScreen"],
];

const routeMap = new Map([
  ["../01-home/Home.html", "/"], ["../02-about-dpa/AboutDPA.html", "/about"],
  ["../03-data-protection/DataProtection.html", "/data-protection"], ["../04-services/Services.html", "/services"],
  ["../05-resources-faqs/ResourcesFAQs.html", "/resources"], ["../06-news-updates/NewsUpdates.html", "/news"],
  ["../07-news-article-detail/NewsArticleDetail.html", "/news/preparing-your-organization-for-registration"],
  ["../08-contact/Contact.html", "/contact"], ["../09-verify-certificate/VerifyCertificate.html", "/verify-certificate"],
]);

function convertBody(folder, component) {
  const html = fs.readFileSync(path.join(sourceRoot, folder, "code.html"), "utf8");
  const bodyTag = html.match(/<body\b([^>]*)>/i)?.[1] ?? "";
  let body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1];
  if (!body) throw new Error(`No body found for ${folder}`);
  body = body.replace(/<!--[\s\S]*?-->/g, "");
  body = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  body = body.replace(/\sclass=/g, " className=").replace(/\sfor=/g, " htmlFor=").replace(/\stabindex=/gi, " tabIndex=").replace(/\smaxlength=/gi, " maxLength=").replace(/\sreadonly(?=[\s>])/gi, " readOnly").replace(/\sautofocus(?=[\s>])/gi, " autoFocus");
  body = body.replace(/\b(rows|cols)="(\d+)"/gi, "$1={$2}");
  for (const [from, to] of routeMap) body = body.replaceAll(`href="${from}`, `href="${to}`);
  body = body.replace(/<input\b([^>]*?)(?<!\/)\s*>/gi, "<input$1 />").replace(/<img\b([^>]*?)(?<!\/)\s*>/gi, "<img$1 />").replace(/<br\b([^>]*?)(?<!\/)\s*>/gi, "<br$1 />").replace(/<hr\b([^>]*?)(?<!\/)\s*>/gi, "<hr$1 />");
  body = body.replace(/(<button\b[^>]*id="portal-access-btn"[^>]*)(aria-expanded)="(?:true|false)"/i, "$1$2={portalOpen}").replace(/(<button\b[^>]*id="portal-access-btn"[^>]*)(?=>)/i, '$1 onClick={() => setPortalOpen((open) => !open)}');
  body = body.replace(/(<ul\b[^>]*id="menu-portal-access") hidden/i, "$1 hidden={!portalOpen}").replace(/(<ul\b[^>]*id="menu-portal-access")(?=\sclassName)/i, "$1 hidden={!portalOpen}");
  body = body.replace(/(<button\b[^>]*id="mobile-menu-btn"[^>]*)(aria-expanded)="(?:true|false)"/i, "$1$2={mobileOpen}").replace(/(<button\b[^>]*id="mobile-menu-btn"[^>]*)(?=>)/i, '$1 onClick={() => setMobileOpen((open) => !open)}');
  body = body.replace(/(<div\b[^>]*id="mobile-nav-drawer") hidden/i, "$1 hidden={!mobileOpen}").replace(/(<div\b[^>]*id="mobile-nav-drawer")(?=\sclassName)/i, "$1 hidden={!mobileOpen}");
  body = body.replace(/\bvalue="(DPA [^"]+)"/g, 'defaultValue="$1"');
  if (folder === "08_contact") body = body.replace('<form id="contact-form"', '<form id="contact-form" onSubmit={handleContactSubmit}');
  if (folder === "09_verify_certificate") body = body.replace('<form id="verify-form"', '<form id="verify-form" onSubmit={handleCertificateSubmit}');
  const bodyClass = bodyTag.match(/class="([^"]+)"/)?.[1]?.replaceAll(" ", " ") ?? "";
  const declarations = folder === "08_contact"
    ? 'const router = useRouter();\n  function handleContactSubmit(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); router.push("/contact?state=submitted"); }'
    : folder === "09_verify_certificate"
      ? 'const router = useRouter();\n  function handleCertificateSubmit(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); const value = (document.getElementById("cert-input") as HTMLInputElement | null)?.value.trim().toUpperCase() ?? ""; const result = verifyCertificate(value); router.push("/verify-certificate?state=loading"); window.setTimeout(() => router.push(result.kind === "found" ? "/verify-certificate?ref=" + encodeURIComponent(result.certificate.verificationReference) : "/verify-certificate?state=invalid"), 300); }'
      : "";
  const needsRouter = folder === "08_contact" || folder === "09_verify_certificate";
  const certificateRef = folder === "09_verify_certificate" ? "DPA 20260001482" : folder === "09b_verify_certificate_expired" ? "DPA 20240000819" : folder === "09c_verify_certificate_suspended" ? "DPA 20250001104" : null;
  const certificateImport = certificateRef ? `import { getCertificateByNumber, verifyCertificate } from "@/services/public-site.service";\n` : "";
  const certificateLookup = certificateRef ? `const certificate = getCertificateByNumber("${certificateRef}");` : "";
  if (certificateRef) {
    for (const [literal, key] of [["Sample Financial Services Ltd.", "organizationName"], ["Sample Logistics Group", "organizationName"], ["Sample Telecom Provider", "organizationName"], ["DPA 20260001482", "certificateNumber"], ["DPA 20240000819", "certificateNumber"], ["DPA 20250001104", "certificateNumber"], ["2026-01-15", "issuedAt"], ["2024-03-01", "issuedAt"], ["2025-05-10", "issuedAt"], ["2027-01-14", "expiresAt"], ["2025-02-28", "expiresAt"], ["2026-05-09", "expiresAt"], ["VER-2026-88412", "verificationReference"], ["VER-2026-88413", "verificationReference"], ["VER-2026-88414", "verificationReference"]]) body = body.replace(`>${literal}</span>`, `>{certificate?.${key}}</span>`);
  }
  const componentSource = `"use client";\n/* eslint @next/next/no-html-link-for-pages: off, @next/next/no-img-element: off */\nimport { useState } from "react";\n${needsRouter ? 'import { useRouter } from "next/navigation";\n' : ""}${certificateImport}\nexport function ${component}() {\n  ${certificateLookup}\n  const [portalOpen, setPortalOpen] = useState(false);\n  const [mobileOpen, setMobileOpen] = useState(false);\n  ${declarations}\n  return <div className="${bodyClass}">${body}</div>;\n}\n`;
  return componentSource;
}

for (const [folder, component] of screens) {
  const output = path.join(outputRoot, `${component}.tsx`);
  fs.writeFileSync(output, convertBody(folder, component));
}

// The open-menu home source is a reference state for the shared React dropdown.
fs.writeFileSync(path.join(outputRoot, "SOURCE_STATES.md"), "The original `01_home_1` and `01_home_2` files are preserved as one Home route with the exact source markup and the Portal Access dropdown implemented as React state. Contact and certificate alternate result screens are separate converted components used by their route state handlers.\n");
await import("./normalize-portal-entry-links.mjs");
await import("./connect-certificate-screens.mjs");
