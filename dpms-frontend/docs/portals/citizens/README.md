# Citizens Portal

## What was done

- Converted the supplied citizen screens and their alternate states using the source styling.
- Implemented demo registration, verification, sign-in, password recovery, profile and preferences.
- Connected complaint submission and tracking to shared demo organizations and complaints. Organization responses appear in complaint tracking.

## Limitations

Verification and recovery use demo codes. Evidence records filenames only. Accounts and changes are simulated in browser memory and can disappear on reload. Notifications and support delivery are not live.

## Recommendations

Add server-side identity verification, durable complaint storage, secure evidence uploads, notification delivery and automated accessibility tests.

## Start

Open `/citizens/login` after starting the app. Use `123456` for demo verification. See [the screen mapping](../../citizens-portal.md).
