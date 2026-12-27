import { PortalRecovery } from "@/features/auth/PortalRecovery";
import { isPortal } from "@/services/portal-auth.service";

export default async function Page({ searchParams }: { searchParams: Promise<{ portal?: string; step?: string }> }) {
  const { portal, step } = await searchParams;
  return <PortalRecovery key={portal + ":" + step} portal={isPortal(portal) ? portal : "citizen"} step={step === "code" ? "code" : "email"} />;
}
