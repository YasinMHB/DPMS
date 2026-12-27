// Keyboard behavior only: keep the original dialog markup and styling.
export function bindDialogFocus(dialog: HTMLElement, escape: () => void) {
  const previous =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  const controls = () =>
    Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
      ),
    ).filter(
      (element) => !element.hidden && element.getClientRects().length > 0,
    );
  const keydown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      escape();
      return;
    }
    if (event.key !== "Tab") return;
    const items = controls();
    const first = items[0],
      last = items.at(-1);
    if (!first || !last) {
      event.preventDefault();
      return;
    }
    if (
      !dialog.contains(document.activeElement) ||
      (event.shiftKey && document.activeElement === first) ||
      (!event.shiftKey && document.activeElement === last)
    ) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  };
  controls()[0]?.focus();
  document.addEventListener("keydown", keydown, true);
  return () => {
    document.removeEventListener("keydown", keydown, true);
    if (previous?.isConnected) previous.focus();
  };
}
