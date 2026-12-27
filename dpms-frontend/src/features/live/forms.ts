import type { Field } from "./ui";
export const field = (
  name: string,
  label: string,
  type: Field["type"] = "text",
  required = true,
): Field => ({
  name,
  label,
  type,
  required,
  maxLength: type === "textarea" ? 10000 : 500,
});
export const choose = (
  name: string,
  label: string,
  values: string[],
  required = true,
): Field => ({
  name,
  label,
  type: "select",
  required,
  options: values.map((value) => ({
    value,
    label: value.replaceAll("_", " "),
  })),
});
export const reason = field("reason", "Reason", "textarea"),
  ack: Field = {
    name: "acknowledgeUnscanned",
    label:
      "I have reviewed the files and acknowledge development files marked LOCAL UNSCANNED.",
    type: "checkbox",
  };
export const registrationSteps: Array<{ title: string; fields: Field[] }> = [
  {
    title: "Organization",
    fields: [
      field("organizationName", "Legal organization name"),
      field("tradingName", "Trading name", "text", false),
      field("organizationType", "Organization type"),
      field("sector", "Sector"),
      field("registrationNumber", "Registration number"),
      field("licenseNumber", "Operating license number"),
      field("licenseIssuedAt", "License issue date", "date"),
      field("licenseExpiresAt", "License expiry date", "date"),
    ],
  },
  {
    title: "Address and contacts",
    fields: [
      ...[
        ["country", "Country"],
        ["region", "Region"],
        ["district", "District"],
        ["city", "City"],
        ["streetAddress", "Street address"],
      ].map(([n, l]) => field(n, l)),
      field("email", "Organization email", "email"),
      field("phone", "Phone", "tel"),
      field("alternativePhone", "Alternative phone", "tel", false),
      field("website", "Website", "url", false),
      field("contactName", "Contact person"),
      field("contactPosition", "Contact position"),
      field("contactEmail", "Contact email", "email"),
      field("contactPhone", "Contact phone", "tel"),
    ],
  },
  {
    title: "Data processing",
    fields: [
      choose("dataProtectionRole", "Data protection role", [
        "CONTROLLER",
        "PROCESSOR",
        "BOTH",
      ]),
      field("mainActivities", "Main activities", "textarea"),
      field(
        "handlesPersonalInformation",
        "We handle personal information",
        "checkbox",
        false,
      ),
      field(
        "personalInformationHandling",
        "How personal information is handled",
        "textarea",
        false,
      ),
    ],
  },
  { title: "Documents", fields: [] },
  {
    title: "Declaration",
    fields: [
      field(
        "accuracyDeclaration",
        "The information provided is accurate.",
        "checkbox",
      ),
      field(
        "reviewAcknowledged",
        "I acknowledge DPA review of this application.",
        "checkbox",
      ),
      field(
        "furtherInformationAcknowledged",
        "I will provide further information when requested.",
        "checkbox",
      ),
      field("declarantName", "Declarant full name"),
      field("declarantPosition", "Declarant position"),
      field("signature", "Type your full name as your signature"),
      field("declarationDate", "Declaration date", "date"),
    ],
  },
  { title: "Review and submit", fields: [] },
];
export const complaintSteps: Array<{ title: string; fields: Field[] }> = [
  {
    title: "Your information",
    fields: [
      field("complainantName", "Your full name"),
      field("complainantEmail", "Email", "email"),
      field("complainantPhone", "Phone", "tel", false),
      field("complainantLocation", "Location"),
      choose("preferredContact", "Preferred contact", ["EMAIL", "PHONE"]),
      field(
        "onBehalfOfAnother",
        "I am acting for another person",
        "checkbox",
        false,
      ),
      field(
        "representativeRelationship",
        "Your relationship to the affected person",
        "textarea",
        false,
      ),
    ],
  },
  {
    title: "Organization and category",
    fields: [
      field("reportedOrganizationName", "Organization you are reporting"),
      field(
        "reportedOrganizationContact",
        "Organization contact information",
        "text",
        false,
      ),
      field(
        "categoryExplanation",
        "Category explanation (required for Other)",
        "textarea",
        false,
      ),
    ],
  },
  {
    title: "Incident",
    fields: [
      field("incidentDate", "Incident date", "date"),
      field("awarenessDate", "When you became aware", "date"),
      {
        ...field("channels", "Channels involved", "list"),
        help: "Separate entries with commas.",
      },
      field("otherChannel", "Other channel details", "textarea", false),
      field(
        "personalDataCategories",
        "Personal data involved (comma separated)",
        "list",
      ),
      field(
        "otherPersonalData",
        "Other personal data details",
        "textarea",
        false,
      ),
      {
        ...field("incidentDescription", "Describe what happened", "textarea"),
        minLength: 20,
      },
      field("discoveredHow", "How you discovered the incident", "textarea"),
      field("ongoing", "The incident is ongoing", "checkbox", false),
    ],
  },
  {
    title: "Impact and requested action",
    fields: [
      field("impactTypes", "Types of impact (comma separated)", "list"),
      field("impactDescription", "Impact on you", "textarea"),
      field(
        "affectedPersonsDescription",
        "Other affected persons",
        "textarea",
        false,
      ),
      field("requestedActions", "Requested actions (comma separated)", "list"),
      field(
        "otherRequestedAction",
        "Other requested action",
        "textarea",
        false,
      ),
      field(
        "contactedOrganization",
        "I have contacted the organization",
        "checkbox",
        false,
      ),
      field(
        "previousContactDetails",
        "Previous contact details",
        "textarea",
        false,
      ),
      field(
        "organizationContactResponse",
        "Organization response",
        "textarea",
        false,
      ),
      field("additionalComments", "Additional comments", "textarea", false),
    ],
  },
  { title: "Evidence", fields: [] },
  {
    title: "Consent and declaration",
    fields: [
      field(
        "accuracyDeclaration",
        "I confirm the information is accurate.",
        "checkbox",
      ),
      field(
        "consentToProcess",
        "I consent to processing my complaint.",
        "checkbox",
      ),
      {
        ...field(
          "consentToShare",
          "I consent to sharing an appropriate summary with the organization.",
          "checkbox",
          false,
        ),
        help: "This choice does not publish your complaint.",
      },
      field("declarantName", "Declarant name"),
      field("signature", "Typed signature"),
      field("declarationDate", "Declaration date", "date"),
    ],
  },
  { title: "Review and submit", fields: [] },
];
export const breachFields: Field[] = [
  field("discoveredAt", "Discovery time", "datetime-local"),
  {
    ...field("incidentAt", "Incident time", "datetime-local", false),
    nullable: true,
  },
  {
    ...field(
      "affectedIndividuals",
      "Affected individuals (leave blank if unknown)",
      "number",
      false,
    ),
    nullable: true,
    min: 0,
    max: 2147483647,
  },
  { ...field("summary", "Breach summary", "textarea"), minLength: 20 },
  { ...field("rootCause", "Root cause", "textarea", false), nullable: true },
  field("dataCategories", "Data categories (comma separated)", "list"),
  field("mitigationActions", "Mitigation actions", "textarea"),
];
