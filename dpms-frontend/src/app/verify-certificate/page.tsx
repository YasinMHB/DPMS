import { CertificateDefaultScreen } from "@/features/introduction/screens/CertificateDefaultScreen";
import { CertificateExpiredScreen } from "@/features/introduction/screens/CertificateExpiredScreen";
import { CertificateInvalidScreen } from "@/features/introduction/screens/CertificateInvalidScreen";
import { CertificateLoadingScreen } from "@/features/introduction/screens/CertificateLoadingScreen";
import { CertificateSuspendedScreen } from "@/features/introduction/screens/CertificateSuspendedScreen";
import { verifyCertificate } from "@/services/public-site.service";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ state?: string; ref?: string }>;
}) {
  const { state: requestedState, ref } = await searchParams;
  const result = ref ? verifyCertificate(ref) : undefined;
  const state = result ? result.kind === "found" ? result.certificate.status : "invalid" : requestedState;
  if (state === "expired") return <CertificateExpiredScreen />;
  if (state === "suspended") return <CertificateSuspendedScreen />;
  if (state === "invalid") return <CertificateInvalidScreen />;
  if (state === "loading") return <CertificateLoadingScreen />;
  return <CertificateDefaultScreen />;
}
