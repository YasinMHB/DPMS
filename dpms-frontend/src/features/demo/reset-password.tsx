import { PortalRecovery } from "@/features/auth/PortalRecovery";
import { isPortal } from "@/services/portal-auth.service";

export default async function Page({ searchParams }: { searchParams: Promise<{ portal?: string }> }) {
  const { portal } = await searchParams;
  return <PortalRecovery key={portal} portal={isPortal(portal) ? portal : "citizen"} step="password" />;
}
