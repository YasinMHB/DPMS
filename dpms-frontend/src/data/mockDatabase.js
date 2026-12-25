// Fictional, public-site demo content only. No real government records or people.
export const mockDatabase = {
  settings: { demoVerificationCode: "123456", demoPasswordResetCode: "123456", codeLength: 6, codeExpiryMinutes: 10 },
  users: [
    { id: "USR-CIT-001", name: "Halima Warsame", email: "halima.warsame@example.so", password: "Citizen123!", phone: "+252 61 555 0142", role: "citizen", status: "active", emailVerified: true, phoneVerified: true },
    { id: "USR-CIT-002", name: "Amina Nur", email: "amina.nur@example.so", password: "Citizen123!", phone: "+252610000002", role: "citizen", status: "active", emailVerified: false, phoneVerified: false },
  ],
  organizations: [
    { id: "ORG-001", slug: "banadir-telecom", name: "Banadir Telecom Services", type: "Telecommunications company", sector: "Telecommunications", registrationNumber: "DPA-REG-2025-00184", status: "Registered", hasPublishedPrivacyPolicy: true, location: "Mogadishu, Somalia" },
    { id: "ORG-002", slug: "horn-commercial-bank", name: "Horn Commercial Bank", type: "Bank/Financial institution", sector: "Financial Services", registrationNumber: "DPA-REG-2025-00217", status: "Registered", hasPublishedPrivacyPolicy: true, location: "Mogadishu, Somalia" },
    { id: "ORG-003", slug: "mogadishu-health-clinic", name: "Mogadishu Health Clinic", type: "Hospital/Healthcare institution", sector: "Healthcare", registrationNumber: "DPA-REG-2026-00062", status: "Registered", hasPublishedPrivacyPolicy: false, location: "Mogadishu, Somalia" },
    { id: "ORG-004", slug: "somali-national-university", name: "Somali National University", type: "University/Educational institution", sector: "Higher Education", registrationNumber: "DPA-REG-2026-00073", status: "Registered", hasPublishedPrivacyPolicy: true, location: "Mogadishu, Somalia" },
  ],
  privacyPolicies: [
    { id: "POL-001", organizationId: "ORG-001", title: "Customer Personal Data Privacy Policy", publishedAt: "2026-09-01", version: "v2.1", status: "published" },
    { id: "POL-002", organizationId: "ORG-002", title: "Customer Personal Data Privacy Policy", publishedAt: "2026-08-12", version: "v1.2", status: "published" },
    { id: "POL-004", organizationId: "ORG-004", title: "Student Personal Data Privacy Policy", publishedAt: "2026-07-03", version: "v1.0", status: "published" },
  ],
  complaints: [
    { id: "CMP-2026-00418", citizenId: "USR-CIT-001", organizationId: "ORG-001", category: "Shared without authorization", status: "Awaiting Information", submittedAt: "2026-12-08", reference: "CMP-2026-00418" },
    { id: "CMP-2026-00391", citizenId: "USR-CIT-001", organizationId: "ORG-002", category: "Not adequately protected", status: "Under Review", submittedAt: "2026-11-24", reference: "CMP-2026-00391" },
    { id: "CMP-2026-00274", citizenId: "USR-CIT-001", organizationId: "ORG-003", category: "Accessed without authorization", status: "Outcome Communicated", submittedAt: "2026-10-12", reference: "CMP-2026-00274" },
  ],
  notifications: [
    { id: "NOT-001", userId: "USR-CIT-001", title: "Complaint status updated", complaintId: "CMP-2026-00418", read: false },
    { id: "NOT-002", userId: "USR-CIT-001", title: "Additional information requested", complaintId: "CMP-2026-00391", read: false },
  ],
  certificates: [
    { id: "cert-valid", certificateNumber: "DPA 20260001482", organizationName: "Sample Financial Services Ltd.", issuedAt: "2026-01-15", expiresAt: "2027-01-14", status: "active", verificationReference: "VER-2026-88412" },
    { id: "cert-expired", certificateNumber: "DPA 20240000819", organizationName: "Sample Logistics Group", issuedAt: "2024-03-01", expiresAt: "2025-02-28", status: "expired", verificationReference: "VER-2026-88413" },
    { id: "cert-suspended", certificateNumber: "DPA 20250001104", organizationName: "Sample Telecom Provider", issuedAt: "2025-05-10", expiresAt: "2026-05-09", status: "suspended", verificationReference: "VER-2026-88414" },
  ],
  newsArticles: [
    { id: "registration-preparation", slug: "preparing-your-organization-for-registration", title: "Preparing your organization for DPMS registration", category: "Guidance", date: "2026-06-18", excerpt: "A practical overview of the information organizations may need when preparing a registration submission.", body: "This sample article is illustrative content for the frontend prototype. Organizations should review the current registration guidance and prepare accurate organization details and supporting documents before starting a submission." },
    { id: "privacy-awareness", slug: "personal-data-awareness", title: "Understanding personal data in everyday services", category: "Awareness", date: "2026-05-30", excerpt: "Learn how personal information can appear in common digital and offline interactions.", body: "This sample article is illustrative content. Personal data can include information that identifies a person directly or in combination with other details. Handle information carefully and ask questions when a service's use of information is unclear." },
    { id: "portal-update", slug: "dpms-public-services-preview", title: "DPMS public services preview", category: "Service update", date: "2026-05-12", excerpt: "A preview of the public information and service pathways represented in this prototype.", body: "This is a clearly marked demo item, not an official announcement. It demonstrates how a public update may appear in the Introduction Portal." },
  ],
  faqs: [
    { question: "What is the DPMS?", answer: "The Data Protection Management System is a proposed digital platform for the Somali Data Protection Authority's public information and services." },
    { question: "How can an organization begin registration?", answer: "Use the Organization Portal entry point to review the registration workflow. This prototype does not submit an actual application." },
    { question: "How can I verify a certificate?", answer: "Open the public certificate verification page and enter the certificate reference. Results in this prototype use fictional sample records." },
    { question: "How do I submit a personal data complaint?", answer: "The Citizen Portal is the intended pathway for complaint submission and progress tracking. This Introduction Portal only links to that separate portal." },
  ],
  services: [
    { id: "register-organization", title: "Register an Organization", description: "Start or continue a registration for a data controller or processor.", audience: "Organizations", icon: "building" },
    { id: "verify-certificate", title: "Verify a Certificate", description: "Check the status shown for a certificate reference.", audience: "Public", icon: "badge" },
    { id: "submit-complaint", title: "Submit a Complaint", description: "Access the citizen complaint intake and tracking service.", audience: "Citizens", icon: "message" },
    { id: "report-breach", title: "Report a Data Breach", description: "Open the organization service for breach reporting.", audience: "Organizations", icon: "shield" },
  ],
};
