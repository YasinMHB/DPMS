# Organizations Portal

## What was done

- Converted the supplied organization screens and retained the source styles.
- Implemented demo account verification, registration, role-aware navigation, application drafts and review, certificate views, compliance, billing and settings.
- Submitted applications appear in the staff queue. Staff approval or return is reflected in application status.
- Complaints addressed to the signed-in organization appear in its complaint overview. Administrators can save a response for the citizen to view.

## Limitations

Payments, invitations, document uploads and certificate issuance are simulations. Downloads are unsigned demo PDFs. Changes live in memory and are lost on reload. Some source workflows remain partial.

## Recommendations

Persist applications and complaints in PostgreSQL through an authorized API. Add secure file storage, payment processing, signed certificates and real invitation delivery.

## Start

Open `/organizations/login`. The demo administrator is `amina.hassan@samplefinance.so` with password `Organization123!`. See [the screen mapping](../../organizations-portal.md).
