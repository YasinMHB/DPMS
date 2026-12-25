export function showAdminPreview(root: HTMLElement, title: string, description: string) {
  root.querySelector("[data-admin-preview]")?.remove();
  const panel = document.createElement("section");
  panel.dataset.adminPreview = "true";
  panel.className = "p-5 rounded-admin-md border border-admin-light-outline-variant bg-admin-light-surface-container-low flex flex-col gap-3 font-admin-body text-admin-body-sm";
  const heading = document.createElement("h2");
  heading.className = "font-admin-title text-admin-title-lg text-admin-light-primary";
  heading.textContent = title;
  const body = document.createElement("p");
  body.textContent = description;
  const close = document.createElement("button");
  close.type = "button"; close.textContent = "Close preview";
  close.className = "self-start rounded-admin border border-admin-light-outline-variant px-3 py-1.5 text-admin-light-primary";
  close.addEventListener("click", (event) => { event.stopPropagation(); panel.remove(); });
  panel.append(heading, body, close);
  (root.querySelector("main") ?? root).append(panel);
  panel.scrollIntoView({ block: "nearest" });
}

export type BuilderQuestion = { type: string; text: string };
export type BuilderDraft = { title: string; instructions: string; questions: BuilderQuestion[] };

export function readBuilder(root: HTMLElement): BuilderDraft {
  const title = root.querySelector<HTMLInputElement>("main input")?.value ?? "";
  const instructions = root.querySelector<HTMLTextAreaElement>("main textarea")?.value ?? "";
  const questions = Array.from(root.querySelectorAll<HTMLInputElement>("[data-admin-question]"))
    .map((input) => ({ type: input.dataset.adminQuestion ?? "Short Text", text: input.value }));
  return { title, instructions, questions };
}

export function addBuilderQuestion(root: HTMLElement, type: string, text = "") {
  const add = Array.from(root.querySelectorAll("button")).find((button) => button.textContent?.trim() === "+ Add Question");
  const section = add?.closest("article");
  if (!section) return;
  const card = document.createElement("div");
  card.className = "p-4 rounded-admin border border-admin-light-outline-variant bg-admin-light-surface-container-low flex flex-col gap-2";
  const label = document.createElement("label");
  label.className = "flex flex-col gap-2 font-admin-label text-admin-label-md text-admin-light-primary";
  label.textContent = type + " question";
  const input = document.createElement("input");
  input.dataset.adminQuestion = type; input.value = text; input.required = true;
  input.placeholder = "Enter question";
  input.className = "rounded-admin border border-admin-light-outline-variant px-3 py-2 font-admin-body text-admin-body-sm";
  label.append(input);
  const remove = document.createElement("button");
  remove.type = "button"; remove.textContent = "Remove question";
  remove.className = "self-start text-admin-light-secondary font-admin-label text-admin-label-sm";
  remove.addEventListener("click", (event) => { event.stopPropagation(); card.remove(); });
  card.append(label, remove); section.append(card);
  return input;
}
