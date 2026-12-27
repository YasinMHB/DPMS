import type { Portal } from "@/services/api/types";
/** Compatibility with existing design bookmarks; record IDs stay in the URL. */
export function liveRoute(portal: Portal, path: string[]) {
  const route = path.join("/") || "dashboard";
  const aliases: Record<string, string> =
    portal === "organizations"
      ? {
          "settings/profile": "profile",
          "settings/users": "team",
          "settings/security": "settings",
          certificate: "certificates",
        }
      : portal === "admin"
        ? {
            "compliance/builder": "questionnaires",
            restricted: "dashboard",
            finance: "invoices",
          }
        : {};
  return aliases[route] ?? route;
}
