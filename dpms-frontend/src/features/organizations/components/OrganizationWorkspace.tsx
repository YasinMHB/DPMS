"use client";
import type { ReactNode } from "react";
import { demoEnabled } from "@/lib/portal-mode";
import { OrganizationWorkspace as DemoOrganizationWorkspace } from "./DemoOrganizationWorkspace";
import { OriginalWorkspace } from "@/features/connected/workspace";
export function OrganizationWorkspace(props: {
  children: ReactNode;
  screen: string;
  state?: string;
}) {
  return demoEnabled() ? (
    <DemoOrganizationWorkspace {...props} />
  ) : (
    <OriginalWorkspace portal="organizations" screen={props.screen}>
      {props.children}
    </OriginalWorkspace>
  );
}
