import { redirect } from "next/navigation";
import { isPortal } from "@/services/portal-auth.service";

export default async function Page({ searchParams }: { searchParams: Promise<{ portal?: string }> }) {
  const { portal } = await searchParams;
  redirect(isPortal(portal) ? ({ citizen: "/citizens/login", organization: "/organizations/login", admin: "/admin/login" })[portal] : "/citizens/login");
}
