"use client";
import type { ReactNode } from "react";
import { demoEnabled } from "@/lib/portal-mode";
import { AdminWorkspace as DemoAdminWorkspace } from "./DemoAdminWorkspace";
import { OriginalWorkspace } from "@/features/connected/workspace";
export function AdminWorkspace(props: {
  children: ReactNode;
  screen: string;
  state?: string;
  reference?: string;
}) {
  return demoEnabled() ? (
    <DemoAdminWorkspace {...props} />
  ) : (
    <OriginalWorkspace portal="admin" screen={props.screen}>
      {props.children}
    </OriginalWorkspace>
  );
}
