import { describe, expect, it } from "vitest";
import { cleanValues, mergeDraft, localDateTime, type Field } from "./ui";
describe("live form values", () => {
  it("keeps unchecked booleans, exact decimals and nullable unknowns", () => {
    const fields: Field[] = [
      { name: "count", label: "Count", type: "number", nullable: true },
      { name: "amount", label: "Amount", type: "number", decimal: true },
      { name: "consent", label: "Consent", type: "checkbox" },
      { name: "optional", label: "Optional" },
    ];
    expect(
      cleanValues(
        { count: "", amount: "100.50", consent: false, optional: "" },
        fields,
      ),
    ).toEqual({ count: null, amount: "100.50", consent: false });
  });
  it("parses list text after editing, trimming duplicates", () => {
    expect(
      cleanValues({ channels: "Email, Website, Email, " }, [
        { name: "channels", label: "Channels", type: "list" },
      ]),
    ).toEqual({ channels: ["Email", "Website"] });
  });
  it("replaces the current step so cleared optional data is removed", () => {
    expect(
      mergeDraft({ website: "https://old.example", name: "Saved" }, {}, [
        { name: "website", label: "Website" },
      ]),
    ).toEqual({ name: "Saved" });
  });
  it("round trips an existing instant through the local datetime control", () => {
    const iso = "2026-12-01T10:15:00.000Z";
    expect(new Date(localDateTime(iso)).toISOString()).toBe(iso);
  });
});
