import {demoEnabled} from "@/lib/portal-mode";
import {OriginalWorkspace} from "@/features/connected/workspace";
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
  const result = demoEnabled() && ref ? verifyCertificate(ref) : undefined;
  const state = result ? result.kind === "found" ? result.certificate.status : "invalid" : requestedState;
  if (state === "expired") return <OriginalWorkspace portal={null}><CertificateExpiredScreen /></OriginalWorkspace>;
  if (state === "suspended") return <OriginalWorkspace portal={null}><CertificateSuspendedScreen /></OriginalWorkspace>;
  if (state === "invalid") return <OriginalWorkspace portal={null}><CertificateInvalidScreen /></OriginalWorkspace>;
  if (state === "loading") return <OriginalWorkspace portal={null}><CertificateLoadingScreen /></OriginalWorkspace>;
  return <OriginalWorkspace portal={null}><CertificateDefaultScreen /></OriginalWorkspace>;
}

