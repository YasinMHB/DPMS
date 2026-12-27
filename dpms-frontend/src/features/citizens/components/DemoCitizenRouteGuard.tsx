"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { getCurrentCitizen } from "@/services/citizen.service";

const subscribe = (callback: () => void) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};
const hasCitizen = () => Boolean(getCurrentCitizen());
const serverSnapshot = () => false;

export function CitizenRouteGuard({ isPublic, children }: { isPublic: boolean; children: ReactNode }) {
  const router = useRouter();
  const authenticated = useSyncExternalStore(subscribe, hasCitizen, serverSnapshot);

  useEffect(() => {
    if (!isPublic && !authenticated) router.replace("/citizens/login");
  }, [authenticated, isPublic, router]);

  return isPublic || authenticated ? children : null;
}
