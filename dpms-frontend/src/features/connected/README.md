# Original-screen API adapters

`OriginalWorkspace` wraps the existing screen tree using `display: contents`. Original screen JSX, the shared stylesheet and Tailwind configuration remain unchanged. The route renderers select the original screens and paths.

- `workspace.tsx`: session gates, route lifecycle and dialogs using existing design tokens.
- `runtime.ts`: binds original form, button, link and file interactions; removes listeners on route changes.
- `auth.ts`: real authentication, verification links and staff MFA.
- `forms.ts`: original field-to-API mappings, revision-checked drafts and questionnaire answer controls.
- `data.ts`: authorized reads, actual list/detail values, document ownership and original-route links.
- `actions.ts`: real writes, uploads, decisions and explicit confirmation for required backend fields.
- `dom.ts`: shared DOM bindings that reuse existing elements and classes.
- `placeholders.ts`: clears unbound fictional values instead of presenting them as live records.
- `types.ts`: the shared route context and dialog contracts.
- `focus.ts`: dialog keyboard focus loop, Escape handling and focus restoration without changing the design.

Use `services/api` for transport and session authority. Never add a mock fallback, fabricate a successful mutation, change original layout/classes or restore the retired replacement UI. Keep field ordering aligned with the actual original screen labels. Test mutations through the original controls with the disposable browser harness.
