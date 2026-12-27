import { mockDatabase } from "@/data/mockDatabase";
import { adminSourceData } from "@/data/admin-source-data";
import { list, object, text } from "./dom";
import type { Context } from "./types";
/** Design text identifies template slots only; it is never a business-data fallback. */
export function capturePlaceholders(root: HTMLElement) {
  const tokens = new Set<string>();
  const visit = (value: unknown) => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== "object") return;
    for (const [key, child] of Object.entries(value)) {
      if (
        /^(name|email|phone|reference|registrationNumber|certificateNumber|fileName|address|submittedAt|issuedAt|expiresAt)$/i.test(
          key,
        ) &&
        typeof child === "string" &&
        child.length > 3
      )
        tokens.add(child);
      if (child && typeof child === "object") visit(child);
    }
  };
  visit(mockDatabase);
  for (const group of Object.values(object(mockDatabase))) {
    for (const row of list(group)) {
      for (const key of [
        "name",
        "email",
        "phone",
        "reference",
        "registrationNumber",
        "certificateNumber",
      ]) {
        const value = text(row[key]);
        if (value.length > 3) tokens.add(value);
      }
    }
  }
  for (const values of Object.values(adminSourceData))
    for (const value of values) if (value.length > 3) tokens.add(value);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT),
    slots: Array<{ node: Text; value: string }> = [];
  while (walker.nextNode()) {
    const node = walker.currentNode as Text,
      str = node.textContent?.trim() ?? "";
    if (!str || node.parentElement?.closest("script,style,textarea,option"))
      continue;
    if (
      tokens.has(str) ||
      (/^[\d,]+[+%]?$/.test(str) &&
        /(?:font-(?:admin-)?headline|text-(?:admin-)?headline)/.test(
          node.parentElement?.className ?? "",
        )) ||
      /^\d+\s+(?:verified|flagged|pending reviews?|new)$/i.test(str) ||
      /(?:illustrative sample|sample data|configurable limit|\[configurable|placeholder|\bTBD\b)/i.test(
        str,
      ) ||
      /^(?:REG|APP|CMP|CERT|INV|BR|REQ)-20\d\d-/.test(str) ||
      /^\d{4}-\d{2}-\d{2}/.test(str) ||
      /^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(str) ||
      /\.pdf(?:\s|$)/i.test(str) ||
      (/^(?:Paid|Active|Approved|Verified|Issued|Uploaded|Succeeded)$/i.test(
        str,
      ) &&
        !node.parentElement?.closest("button,a") &&
        !!node.parentElement?.closest('main [class*="rounded"]'))
    )
      slots.push({ node, value: str });
  }
  return slots;
}
export function clearUnboundPlaceholders(
  c: Context,
  slots: ReturnType<typeof capturePlaceholders>,
) {
  const raw = JSON.stringify(c.record ?? {});
  for (const { node, value } of slots) {
    if (!node.isConnected || node.textContent?.trim() !== value) continue;
    if (raw.includes(JSON.stringify(value))) continue;
    const parent = node.parentElement;
    if (parent?.closest("[data-api-bound]")) continue;
    if (parent?.closest("header,aside,footer")) {
      if (/@/.test(value)) node.textContent = c.me?.user.email ?? "";
      else if (!/^(?:REG|APP|CMP|CERT|INV|BR|REQ)-/.test(value))
        node.textContent = c.me?.user.name ?? "";
      continue;
    }
    if (parent?.closest("main")) node.textContent = "—";
  }
}
