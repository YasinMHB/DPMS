"use client";
import type { ReactNode } from "react";
import { demoEnabled } from "@/lib/portal-mode";
import { CitizenInteractions as DemoCitizenInteractions } from "./DemoCitizenInteractions";
import { OriginalWorkspace } from "@/features/connected/workspace";
export function CitizenInteractions({ children }: { children: ReactNode }) {
  return demoEnabled() ? (
    <DemoCitizenInteractions>{children}</DemoCitizenInteractions>
  ) : (
    <OriginalWorkspace portal="citizens">{children}</OriginalWorkspace>
  );
}
