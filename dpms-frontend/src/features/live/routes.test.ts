import { afterEach, expect, it, vi } from "vitest";
import { liveRoute } from "./routes";
import { demoEnabled } from "@/lib/portal-mode";
afterEach(() => vi.unstubAllEnvs());
it("maps design bookmarks without choosing a fictional record", () => {
  expect(liveRoute("organizations", ["settings", "users"])).toBe("team");
  expect(liveRoute("admin", ["compliance", "builder"])).toBe("questionnaires");
  expect(liveRoute("citizens", ["complaints", "a-real-id"])).toBe(
    "complaints/a-real-id",
  );
});
it("defaults to live and limits explicit demo to development", () => {
  vi.stubEnv("NEXT_PUBLIC_DPMS_MODE", "");
  vi.stubEnv("NODE_ENV", "development");
  expect(demoEnabled()).toBe(false);
  vi.stubEnv("NEXT_PUBLIC_DPMS_MODE", "demo");
  expect(demoEnabled()).toBe(true);
  vi.stubEnv("NODE_ENV", "production");
  expect(demoEnabled()).toBe(false);
});
