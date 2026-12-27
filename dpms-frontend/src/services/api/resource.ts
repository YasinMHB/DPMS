"use client";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { ApiError, get } from "./client";
export type ResourceState<T> = {
  status: "loading" | "ready" | "error";
  data: T | null;
  error: unknown;
};
export function createResource<T>(path: string | null) {
  const initial: ResourceState<T> = {
    status: "loading",
    data: null,
    error: null,
  };
  let state = initial,
    controller: AbortController | undefined,
    generation = 0;
  const listeners = new Set<() => void>();
  const update = (next: ResourceState<T>) => {
    state = next;
    listeners.forEach((fn) => fn());
  };
  return {
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    snapshot: () => state,
    serverSnapshot: () => initial,
    async load() {
      if (!path) return;
      controller?.abort();
      controller = new AbortController();
      const current = ++generation,
        signal = controller.signal;
      update({ status: "loading", data: state.data, error: null });
      try {
        const data = await get<T>(path, signal);
        if (current === generation && !signal.aborted)
          update({ status: "ready", data, error: null });
      } catch (error) {
        if (current === generation && !signal.aborted)
          update({ status: "error", data: null, error });
      }
    },
    cancel() {
      generation++;
      controller?.abort();
    },
  };
}
export function useResource<T>(path: string | null) {
  const resource = useMemo(() => createResource<T>(path), [path]);
  const value = useSyncExternalStore(
    resource.subscribe,
    resource.snapshot,
    resource.serverSnapshot,
  );
  useEffect(() => {
    void resource.load();
    return () => resource.cancel();
  }, [resource]);
  return { ...value, reload: resource.load };
}
export function isSessionError(error: unknown) {
  return error instanceof ApiError && error.status === 401;
}
