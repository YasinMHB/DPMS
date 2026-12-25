# DPA Admin Portal

## What was done

- Converted the supplied staff screens and their alternate states with the original visual tokens.
- Implemented demo staff sign-in, two-factor verification, recovery, role-aware navigation and workspace guards.
- Added application review decisions and visibility of citizen complaints alongside the source queues.
- Implemented demo actions for certificates, requests, compliance, reports, users and settings where source data supports them.

## Limitations

Staff authentication and audit events are simulated. Some source records lack full detail or actionable workflows. Changes are held in memory and can be lost on reload. No official certificates or payments are issued.

## Recommendations

Enforce permissions and two-factor authentication on the server, persist audit events and workflow decisions, and connect the intended PostgreSQL backend. Expand the source fixtures and test role boundaries.

## Start

Open `/admin/login`. The demo super administrator is `a.hassan@dpa.gov.so` with password `Admin123!`. Use `123456` for 2FA. See [the screen mapping](../../admin-portal.md).
