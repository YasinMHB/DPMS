import { CertificateDefaultScreen } from "@/features/introduction/screens/CertificateDefaultScreen";
import { CertificateExpiredScreen } from "@/features/introduction/screens/CertificateExpiredScreen";
import { CertificateInvalidScreen } from "@/features/introduction/screens/CertificateInvalidScreen";
import { CertificateLoadingScreen } from "@/features/introduction/screens/CertificateLoadingScreen";
import { CertificateSuspendedScreen } from "@/features/introduction/screens/CertificateSuspendedScreen";
export default async function Page({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  if (state === "expired") return <CertificateExpiredScreen />;
  if (state === "suspended") return <CertificateSuspendedScreen />;
  if (state === "invalid") return <CertificateInvalidScreen />;
  if (state === "loading") return <CertificateLoadingScreen />;
  return <CertificateDefaultScreen />;
}
