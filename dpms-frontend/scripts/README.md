# Frontend validation scripts

`original-browser.mjs` exercises the restored original screens with real cookies and API persistence. Launch through backend `bun run test:frontend:integration`; it owns a temporary PostgreSQL database, private mail/files and isolated Next/Express listeners. Screenshots stay under ignored `.local/original-design`.

`verify-original-design.mjs` checks all 183 original screen files against Git and verifies shared CSS/Tailwind are unchanged. `verify-stage9-docs.mjs` checks relative Markdown links. Standard checks are `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`.

`stage9-browser.mjs` is the historical runner for the retired replacement UI; its earlier results do not validate the restored original screens.

`acceptance-browser.mjs` adds Stage 10 failure/retry, concurrency, private-document, policy publication, axe accessibility and keyboard-dialog scenarios to the original-screen runner. Launch through backend `bun run test:acceptance:browser`. It uses the same isolated build and owned temporary database; reports stay in ignored `.local/stage10`. See [acceptance scope and commands](../../dpms-backend/docs/stage-10-acceptance.md). Automated WCAG results do not replace manual screen-reader/native-control evaluation.
