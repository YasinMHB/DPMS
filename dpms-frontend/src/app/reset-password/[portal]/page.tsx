import { notFound } from "next/navigation";
import { PortalRecovery } from "@/features/auth/PortalRecovery";
import { isPortal } from "@/services/portal-auth.service";

export default async function Page({ params }: { params: Promise<{ portal: string }> }) {
  const { portal } = await params;
  if (!isPortal(portal)) notFound();
  return <PortalRecovery portal={portal} step="password" />;
}
