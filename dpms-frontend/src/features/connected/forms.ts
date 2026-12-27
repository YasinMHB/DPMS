import type { Context } from "./types";
import {
  controls,
  scalarFields,
  fillFields,
  readFields,
  radio,
  checks,
  normal,
  words,
  object,
  list,
  text,
} from "./dom";
import type { Values } from "@/services/api/types";
export const registrationNames: Record<number, string[]> = {
  1: [
    "organizationName",
    "tradingName",
    "registrationNumber",
    "organizationType",
    "sector",
    "licenseNumber",
    "licenseIssuedAt",
    "licenseExpiresAt",
    "website",
  ],
  2: ["country", "region", "district", "city", "streetAddress"],
  3: [
    "email",
    "phone",
    "alternativePhone",
    "contactName",
    "contactPosition",
    "contactEmail",
    "contactPhone",
  ],
  4: ["mainActivities", "personalInformationHandling"],
  6: ["declarantName", "declarantPosition", "signature", "declarationDate"],
};
const citizenNames: Record<string, string[]> = {
  complainant: [
    "complainantName",
    "complainantPhone",
    "complainantEmail",
    "complainantLocation",
    "representativeRelationship",
  ],
  details: [
    "incidentDate",
    "awarenessDate",
    "otherChannel",
    "otherPersonalData",
    "incidentDescription",
    "discoveredHow",
  ],
  impact: ["impactDescription", "organizationContactResponse"],
  action: ["otherRequestedAction", "additionalComments"],
  declaration: ["declarantName", "declarationDate", "signature"],
};
export function setupDraft(c: Context) {
  const draft = object(c.record?.draft),
    step = Number(c.route.match(/registration\/wizard\/(\d)/)?.[1]);
  if (c.portal === "organizations" && step) {
    c.formFields = scalarFields(c.root, registrationNames[step] ?? []);
    fillFields(c.root, c.formFields, draft);
    if (step === 4) {
      radio(
        c.root,
        "dp-role",
        draft.dataProtectionRole === "CONTROLLER"
          ? "Data Controller"
          : draft.dataProtectionRole === "PROCESSOR"
            ? "Data Processor"
            : draft.dataProtectionRole === "BOTH"
              ? "Both"
              : "",
      );
      radio(
        c.root,
        "handles-pi",
        draft.handlesPersonalInformation === true
          ? "Yes"
          : draft.handlesPersonalInformation === false
            ? "No"
            : "",
      );
    }
    if (step === 6)
      Array.from(
        c.root.querySelectorAll<HTMLInputElement>("main input[type=checkbox]"),
      ).forEach((el, i) => {
        el.name =
          [
            "accuracyDeclaration",
            "reviewAcknowledged",
            "furtherInformationAcknowledged",
          ][i] ?? "";
        el.dataset.apiField = el.name;
        el.checked = draft[el.name] === true;
        c.formFields.push(['[data-api-field="' + el.name + '"]', el.name]);
      });
    return;
  }
  if (c.portal === "citizens" && c.route.startsWith("complaints/new/")) {
    const step = c.route.split("/").at(-1)!;
    c.formFields = scalarFields(c.root, citizenNames[step] ?? []);
    fillFields(c.root, c.formFields, draft);
    if (step === "complainant") {
      if (!draft.complainantName && c.me) {
        const f = c.root.querySelector<HTMLInputElement>(
          '[data-api-field="complainantName"]',
        );
        if (f) f.value = c.me.user.name;
        const email = c.root.querySelector<HTMLInputElement>(
          '[data-api-field="complainantEmail"]',
        );
        if (email) email.value = c.me.user.email;
      }
      radio(c.root, "contact-method", text(draft.preferredContact) || "Email");
      radio(c.root, "on-behalf", draft.onBehalfOfAnother ? "Yes" : "No");
    }
    if (step === "details") {
      const sets = Array.from(c.root.querySelectorAll("main fieldset"));
      checks(
        sets[0] ?? c.root,
        "input[type=checkbox]",
        Array.isArray(draft.channels) ? (draft.channels as string[]) : [],
      );
      checks(
        sets[1] ?? c.root,
        "input[type=checkbox]",
        Array.isArray(draft.personalDataCategories)
          ? (draft.personalDataCategories as string[])
          : [],
      );
    }
    if (step === "impact") {
      const sets = Array.from(c.root.querySelectorAll("main fieldset"));
      checks(
        sets[0] ?? c.root,
        "input[type=checkbox]",
        Array.isArray(draft.impactTypes) ? (draft.impactTypes as string[]) : [],
      );
      radio(c.root, "still-happening", draft.ongoing ? "Yes" : "No");
      radio(
        c.root,
        "contacted-org",
        draft.contactedOrganization ? "Yes" : "No",
      );
    }
    if (step === "action")
      checks(
        c.root,
        "main input[type=checkbox]",
        Array.isArray(draft.requestedActions)
          ? (draft.requestedActions as string[])
          : [],
      );
    if (step === "declaration")
      Array.from(
        c.root.querySelectorAll<HTMLInputElement>("main input[type=checkbox]"),
      ).forEach((el, i) => {
        const key = i === 0 ? "accuracyDeclaration" : "reviewAcknowledged";
        el.dataset.apiField = key;
        el.checked = draft[key] === true;
      });
  }
}
export function readDraft(c: Context): Values {
  const draft = readFields(
    c.root,
    c.formFields,
    object(c.record?.draft) as Values,
  );
  draft.documentIds = c.selectedDocs;
  const step = Number(c.route.match(/registration\/wizard\/(\d)/)?.[1]);
  if (c.portal === "organizations" && step === 4) {
    const role = normal(radio(c.root, "dp-role"));
    if (role)
      draft.dataProtectionRole =
        role === "datacontroller"
          ? "CONTROLLER"
          : role === "dataprocessor"
            ? "PROCESSOR"
            : "BOTH";
    const handles = radio(c.root, "handles-pi");
    if (handles) draft.handlesPersonalInformation = normal(handles) === "yes";
  }
  if (c.portal === "citizens") {
    const part = c.route.split("/").at(-1);
    if (part === "complainant") {
      draft.preferredContact = radio(c.root, "contact-method").toUpperCase();
      draft.onBehalfOfAnother = normal(radio(c.root, "on-behalf")) === "yes";
    }
    if (part === "category") {
      const cat = c.root.querySelector<HTMLInputElement>(
        "main input[type=radio]:checked",
      );
      if (cat) draft.categoryId = cat.value;
      const extra = c.root.querySelector<HTMLTextAreaElement>("main textarea");
      if (extra?.value) draft.categoryExplanation = extra.value;
    }
    if (part === "organization") {
      const el = c.root.querySelector<HTMLInputElement>(
        'input[name="selected-org"]:checked',
      );
      if (el) {
        draft.organizationId = el.value;
        draft.reportedOrganizationName =
          el.dataset.apiName ??
          words(el.closest("label")?.querySelector("h3,p") ?? null);
      } else {
        draft.organizationId = null;
        const unknown = c.root.querySelector<HTMLInputElement>(
          "[data-api-unknown-org]",
        );
        if (unknown?.value) draft.reportedOrganizationName = unknown.value;
      }
    }
    if (part === "details") {
      const sets = Array.from(c.root.querySelectorAll("main fieldset"));
      draft.channels = checks(sets[0] ?? c.root, "input[type=checkbox]");
      draft.personalDataCategories = checks(
        sets[1] ?? c.root,
        "input[type=checkbox]",
      );
    }
    if (part === "impact") {
      const sets = Array.from(c.root.querySelectorAll("main fieldset"));
      draft.impactTypes = checks(sets[0] ?? c.root, "input[type=checkbox]");
      if (
        !draft.impactDescription &&
        Array.isArray(draft.impactTypes) &&
        draft.impactTypes.length
      )
        draft.impactDescription =
          "Reported impact: " + draft.impactTypes.join(", ");
      draft.ongoing = normal(radio(c.root, "still-happening")) === "yes";
      draft.contactedOrganization =
        normal(radio(c.root, "contacted-org")) === "yes";
    }
    if (part === "action")
      draft.requestedActions = checks(c.root, "main input[type=checkbox]");
    if (part === "declaration") {
      draft.accuracyDeclaration =
        c.root.querySelector<HTMLInputElement>(
          '[data-api-field="accuracyDeclaration"]',
        )?.checked ?? false;
    }
  }
  return draft;
}
export function toggleConditional(root: HTMLElement) {
  const visible = (id: string, show: boolean) => {
    const el = root.querySelector<HTMLElement>("#" + id);
    if (el) el.hidden = !show;
  };
  visible("relationship-wrap", normal(radio(root, "on-behalf")) === "yes");
  visible("pi-desc-wrap", normal(radio(root, "handles-pi")) === "yes");
  for (const [id, checkbox] of [
    [
      "cat-other-wrap",
      "input.cat-radio[data-api-category-code=other],input.cat-radio[value=other]",
    ],
    ["chan-other-wrap", "#chan-other"],
    ["pi-other-wrap", "#pi-other"],
    ["imp-other-wrap", "#imp-other"],
    ["req-other-wrap", "#req-other"],
  ])
    visible(
      id,
      root.querySelector<HTMLInputElement>(checkbox)?.checked ?? false,
    );
  visible("org-response-wrap", normal(radio(root, "contacted-org")) === "yes");
}
export function mapQuestionnaire(c: Context) {
  const questions = list(object(c.record?.questionnaire).questions),
    answers = list(object(c.record?.draft).answers ?? c.record?.answers),
    root = c.root;
  const first = (selector: string) => root.querySelector<HTMLElement>(selector);
  const templates: Record<string, HTMLElement | undefined> = {
    YES_NO: first("main input[name=q1]")?.closest("section") ?? undefined,
    SINGLE_CHOICE:
      first("main input[name=q2]")?.closest("section") ?? undefined,
    MULTIPLE_CHOICE:
      first("main input[type=checkbox]")?.closest("section") ?? undefined,
    SHORT_TEXT: first("main input[type=text]")?.closest("label") ?? undefined,
    NUMBER: first("main input[type=number]")?.closest("label") ?? undefined,
    LONG_TEXT: first("main textarea")?.closest("section") ?? undefined,
    FILE: Array.from(root.querySelectorAll<HTMLElement>("main section")).find(
      (section) =>
        section.querySelector("h2") && /file upload/i.test(words(section)),
    ),
  };
  Object.values(templates).forEach((el) => {
    if (el) el.hidden = true;
  });
  const used = new Set<string>();
  for (const question of questions) {
    const type = text(question.type),
      template = templates[type];
    if (!template) continue;
    const block = used.has(type)
      ? (template.cloneNode(true) as HTMLElement)
      : template;
    if (used.has(type)) template.parentElement?.append(block);
    used.add(type);
    block.hidden = false;
    block.dataset.apiQuestion = question.id;
    block.dataset.apiType = type;
    const value: Record<string, unknown> =
      answers.find((a) => a.questionId === question.id) ?? {};
    block.dataset.apiDocumentIds = JSON.stringify(value.documentIds ?? []);
    const heading =
      block.querySelector("h2") ?? block.querySelector("span.font-title");
    if (heading) heading.textContent = text(question.text);
    const number = block.querySelector("span.font-label");
    if (number)
      number.textContent =
        text(question.code) + " · " + type.replaceAll("_", " ");
    if (
      type === "YES_NO" ||
      type === "SINGLE_CHOICE" ||
      type === "MULTIPLE_CHOICE"
    ) {
      const labels = Array.from(
          block.querySelectorAll<HTMLLabelElement>("label"),
        ).filter((el) => el.querySelector("input")),
        labelTemplate = labels[0];
      if (labelTemplate) {
        const holder = labelTemplate.parentElement!;
        labels.forEach((el) => el.remove());
        const options =
          type === "YES_NO"
            ? [
                { value: "true", label: "Yes" },
                { value: "false", label: "No" },
              ]
            : list(question.options);
        for (const option of options) {
          const label = labelTemplate.cloneNode(true) as HTMLLabelElement,
            input = label.querySelector<HTMLInputElement>("input")!;
          input.type = type === "MULTIPLE_CHOICE" ? "checkbox" : "radio";
          input.name = question.id;
          input.value = text(option.value);
          input.checked =
            type === "YES_NO"
              ? typeof value.booleanValue === "boolean" &&
                String(value.booleanValue) === option.value
              : Array.isArray(value.selectedValues) &&
                value.selectedValues.includes(option.value);
          const span = label.querySelector("span");
          if (span) span.textContent = text(option.label);
          holder.append(label);
        }
      }
    } else if (type !== "FILE") {
      const input = block.querySelector<Control>("input,textarea");
      if (input) {
        input.name = question.id;
        input.setAttribute("aria-label", text(question.text));
        input.value = text(
          type === "NUMBER" ? value.numberValue : value.textValue,
        );
        if (input instanceof HTMLInputElement) {
          input.type =
            type === "NUMBER"
              ? "number"
              : question.format === "DATE"
                ? "date"
                : "text";
          if (type === "NUMBER") {
            input.step = "0.0001";
            input.removeAttribute("min");
          }
        }
      }
    }
    if (type === "FILE" || question.evidenceRequired) {
      let input = block.querySelector<HTMLInputElement>("input[type=file]");
      if (!input) {
        input = document.createElement("input");
        input.type = "file";
        input.hidden = true;
        input.accept = "application/pdf,image/png,image/jpeg";
        input.name = question.id;
        block.append(input);
      }
      const filename = block.querySelector<HTMLElement>("span.truncate");
      if (filename)
        filename.textContent =
          Array.isArray(value.documentIds) && value.documentIds.length
            ? "Evidence attached"
            : "No evidence uploaded";
      const button = block.querySelector<HTMLButtonElement>("button");
      if (button) button.dataset.apiQuestionFile = question.id;
    }
  }
}
export function readAnswers(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>("[data-api-question]"))
    .map((block) => {
      const type = block.dataset.apiType,
        questionId = block.dataset.apiQuestion!,
        documentIds = JSON.parse(
          block.dataset.apiDocumentIds ?? "[]",
        ) as string[],
        input = block.querySelector<Control>(
          "input:not([type=file]),textarea,select",
        ),
        checked = Array.from(
          block.querySelectorAll<HTMLInputElement>("input:checked"),
        );
      return {
        questionId,
        documentIds,
        ...(type === "YES_NO"
          ? checked.length
            ? { booleanValue: checked[0].value === "true" }
            : {}
          : type === "SINGLE_CHOICE" || type === "MULTIPLE_CHOICE"
            ? { selectedValues: checked.map((el) => el.value) }
            : type === "FILE"
              ? {}
              : type === "NUMBER"
                ? { numberValue: input?.value }
                : { textValue: input?.value }),
      };
    })
    .filter(
      (a) =>
        a.documentIds.length ||
        "booleanValue" in a ||
        ("numberValue" in a && !!a.numberValue) ||
        ("textValue" in a && !!a.textValue) ||
        ("selectedValues" in a && !!a.selectedValues?.length),
    );
}
type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
