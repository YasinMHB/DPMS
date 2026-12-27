"use client";
import type { ReactNode } from "react";
import { demoEnabled } from "@/lib/portal-mode";
import { CitizenRouteGuard as DemoCitizenRouteGuard } from "./DemoCitizenRouteGuard";
export function CitizenRouteGuard({
  children,
  isPublic,
}: {
  children: ReactNode;
  isPublic: boolean;
}) {
  return demoEnabled() ? (
    <DemoCitizenRouteGuard isPublic={isPublic}>
      {children}
    </DemoCitizenRouteGuard>
  ) : (
    children
  );
}
