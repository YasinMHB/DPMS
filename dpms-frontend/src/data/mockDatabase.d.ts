export type CertificateStatus = "active" | "expired" | "suspended";
export interface DemoCertificate {
  id: string;
  certificateNumber: string;
  organizationName: string;
  issuedAt: string;
  expiresAt: string;
  status: CertificateStatus;
  verificationReference: string;
}
export interface DemoNewsArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  body: string;
}
export interface DemoFaq { question: string; answer: string }
export interface DemoService { id: string; title: string; description: string; audience: string; icon: string }
export interface DemoCitizen { id: string; name: string; email: string; password: string; phone: string; location?: string; preferences?: { method: string; updates: boolean[] }; role: "citizen"; status: string; emailVerified: boolean; phoneVerified: boolean }
export interface DemoOrganization { id: string; slug: string; name: string; type: string; sector: string; registrationNumber: string; status: string; hasPublishedPrivacyPolicy: boolean; location: string }
export interface DemoComplaint { id: string; citizenId: string; organizationId: string; category: string; status: string; submittedAt: string; reference: string; details?: { steps: Record<string, { value: string; checked?: boolean; label?: string }[]>; evidenceNames: string[] }; response?: string }
export interface DemoNotification { id: string; userId: string; title: string; complaintId: string; read: boolean }
export interface MockDatabase {
  settings: { demoVerificationCode: string; demoPasswordResetCode: string; codeLength: number; codeExpiryMinutes: number };
  users: DemoCitizen[];
  organizations: DemoOrganization[];
  privacyPolicies: { id: string; organizationId: string; title: string; publishedAt: string; version: string; status: string }[];
  complaints: DemoComplaint[];
  notifications: DemoNotification[];
  certificates: DemoCertificate[];
  newsArticles: DemoNewsArticle[];
  faqs: DemoFaq[];
  services: DemoService[];
}
export const mockDatabase: MockDatabase;
