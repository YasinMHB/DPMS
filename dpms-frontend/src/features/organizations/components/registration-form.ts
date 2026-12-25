import { validateOrganizationRegistration } from "@/lib/organization-validation";

export function bindOrganizationRegistration(form: HTMLFormElement) {
  const inputs = Array.from(form.querySelectorAll<HTMLInputElement>("input"));
  const keys = ["name", "email", "phone", "organization", "password", "confirm", "consent"] as const;
  type Key = typeof keys[number];
  const touched = new Set<Key>();
  const messages = new Map<Key, HTMLElement>();
  form.noValidate = true;

  const values = () => ({
    name: inputs[0].value, email: inputs[1].value, phone: inputs[2].value,
    organization: inputs[3].value, password: inputs[4].value,
    confirm: inputs[5].value, consent: inputs[6].checked,
  });
  const render = (key: Key, error: string) => {
    const input = inputs[keys.indexOf(key)];
    let message = messages.get(key);
    if (!message && error) {
      message = document.createElement("span");
      message.id = "organization-error-" + key;
      message.className = "font-body text-body-sm text-light-error";
      message.setAttribute("role", "alert");
      (input.closest("label") ?? input.parentElement)?.appendChild(message);
      messages.set(key, message);
    }
    if (message) { message.textContent = error; message.hidden = !error; }
    input.setAttribute("aria-invalid", String(Boolean(error)));
    if (error) input.setAttribute("aria-describedby", "organization-error-" + key);
    else input.removeAttribute("aria-describedby");
  };
  const onInput = (event: Event) => {
    const index = inputs.indexOf(event.target as HTMLInputElement);
    if (index < 0) return;
    touched.add(keys[index]);
    const banner = document.getElementById("su-error-banner");
    if (banner) banner.hidden = true;
    for (const id of ["su-email-err", "su-pass-err"]) {
      const old = document.getElementById(id);
      if (old) old.hidden = true;
    }
    const errors = validateOrganizationRegistration(values());
    touched.forEach((key) => render(key, errors[key]));
  };
  form.addEventListener("input", onInput);
  form.addEventListener("change", onInput);
  return {
    values,
    validate() {
      const errors = validateOrganizationRegistration(values());
      keys.forEach((key) => { touched.add(key); render(key, errors[key]); });
      const first = keys.find((key) => errors[key]);
      if (first) inputs[keys.indexOf(first)].focus();
      return !first;
    },
    showEmailError(message: string) { render("email", message); inputs[1].focus(); },
    cleanup() {
      form.removeEventListener("input", onInput);
      form.removeEventListener("change", onInput);
      messages.forEach((message) => message.remove());
      form.noValidate = false;
    },
  };
}
