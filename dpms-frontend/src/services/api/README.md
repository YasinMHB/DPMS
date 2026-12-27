# Live API services

`client.ts` owns same-origin cookie HTTP, timeout/cancellation, JSON/binary bodies, structured errors, encoding, raw uploads and authorized Blob downloads. `types.ts` defines DTOs; `backend.ts` supplies typed operations. `resource.ts` ignores stale overlapping reads. `session.ts` keeps an in-memory `/me` projection and signals changes across tabs. No file imports `mockDatabase` or legacy demo services.

Next uses a server-only backend origin; Better Auth manages cookies. Every private API reloads PostgreSQL authority. Empty data remains empty and errors never become fixtures. Timed-out writes require reload before retrying. Keep fields aligned with backend Zod contracts; use exact decimal strings and expected revisions. `client.test.ts` checks transport, errors, cancellation, races and upload bytes. Run `npm test` and follow [the integration guide](../../../docs/live-integration.md) for real browser checks.
