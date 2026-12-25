export const isWorkEmail = (value: string) =>
  /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value.trim());

export const isPersonName = (value: string) =>
  /^[\p{L}][\p{L}\p{M}\s.'’-]*$/u.test(value.trim()) &&
  (value.match(/\p{L}/gu)?.length ?? 0) >= 2;

export const isOrganizationName = (value: string) =>
  (value.match(/\p{L}/gu)?.length ?? 0) >= 2 && value.trim().length >= 2;

export const isPhoneNumber = (value: string) =>
  /^\+?[\d\s().-]+$/.test(value.trim()) &&
  value.replace(/\D/g, "").length >= 7 && value.replace(/\D/g, "").length <= 15;

export function validateOrganizationRegistration(values: {
  name: string; email: string; phone: string; organization: string;
  password: string; confirm: string; consent: boolean;
}) {
  return {
    name: isPersonName(values.name) ? "" : "Enter a valid full name using letters.",
    email: isWorkEmail(values.email) ? "" : "Enter a valid work email address.",
    phone: isPhoneNumber(values.phone) ? "" : "Enter a valid phone number with 7 to 15 digits.",
    organization: isOrganizationName(values.organization) ? "" : "Enter an organization name containing letters.",
    password: values.password.length >= 8 ? "" : "Use at least eight characters.",
    confirm: values.confirm && values.confirm === values.password ? "" : "Passwords do not match.",
    consent: values.consent ? "" : "Accept the terms to continue.",
  };
}
