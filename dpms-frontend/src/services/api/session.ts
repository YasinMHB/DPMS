"use client";
import { useEffect, useSyncExternalStore } from "react";
import { ApiError, get, post } from "./client";
import type { Me } from "./types";
type State = {
  status: "loading" | "signed-in" | "signed-out" | "error";
  me: Me | null;
  error: unknown;
};
const initial: State = { status: "loading", me: null, error: null };
let state = initial,
  generation = 0,
  pending: Promise<void> | undefined;
const listeners = new Set<() => void>();
let broadcast: BroadcastChannel | undefined;
function update(next: State) {
  state = next;
  listeners.forEach((fn) => fn());
}
export async function refreshSession() {
  const current = ++generation;
  try {
    const me = await get<Me>("/me");
    if (current === generation)
      update({ status: "signed-in", me, error: null });
  } catch (error) {
    if (current === generation)
      update({
        status:
          error instanceof ApiError && error.status === 401
            ? "signed-out"
            : "error",
        me: null,
        error,
      });
  }
}
export function sessionChanged() {
  void refreshSession();
  broadcast?.postMessage("changed");
}
export async function signOut() {
  await post("/auth/sign-out");
  generation++;
  update({ status: "signed-out", me: null, error: null });
  broadcast?.postMessage("changed");
}
export function useSession() {
  const snapshot = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    () => state,
    () => initial,
  );
  useEffect(() => {
    if (!pending) {
      pending = refreshSession();
      void pending.finally(() => {
        pending = undefined;
      });
    }
    const focus = () => {
        void refreshSession();
      },
      visibility = () => {
        if (document.visibilityState === "visible") focus();
      };
    window.addEventListener("focus", focus);
    document.addEventListener("visibilitychange", visibility);
    if (typeof BroadcastChannel !== "undefined" && !broadcast) {
      broadcast = new BroadcastChannel("dpms-live-session");
      broadcast.onmessage = focus;
    }
    return () => {
      window.removeEventListener("focus", focus);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  return { ...snapshot, refresh: refreshSession };
}
