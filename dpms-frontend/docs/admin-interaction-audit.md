# DPA Admin interaction audit

| Screen | Interaction | Expected behavior | Implemented behavior | Status |
|---|---|---|---|---|
| Sign-in | Submit | Validate credentials and continue to 2FA | Demo account lookup, lock check and pending session | Complete |
| Sign-in | Forgot password | Recover account | Email, code and password steps with validation | Complete |
| 2FA | Verify / resend | Verify code and open dashboard | Expiring demo challenge and code check | Complete |
| 2FA | Alternative method | Deliver another challenge | Displays unavailable message | Requires backend |
| Navigation | Sidebar / sign out | Open portal sections and end session | Routes and session guard | Complete |
| Organizations | Search / record | Find and inspect an organization | Filters source rows and opens selected record | Complete |
| Organization record | Tabs / amendments | Inspect details and amendments | Source summary where available, availability message for missing details | Partially complete |
| Applications | Review / flag / request info | Review selected submission and request clarification | Source snapshot, local flags and request confirmation | Partially complete |
| Certificate decision | Issue / return / reject / hold | Apply ordered decision rules | Demo decision service and state screens | Partially complete |
| Certificate details | Download / verification link | Retrieve official certificate | Source file and matching public reference unavailable | Requires backend |
| Complaints | Triage / investigate / close | Open selected case and record findings | Source case navigation and local action records, limited detail for other cases | Partially complete |
| DPA requests | Create / submit | Validate and confirm request | Local validation and confirmation | Partially complete |
| Compliance builder | Select type / add / preview / save / publish | Edit questionnaire | Local question editor, preview and draft | Partially complete |
| Compliance review | Clarify / approve / corrective action | Record review decision | Local action record and navigation | Partially complete |
| Corrective actions / breach | Record assessment | Save officer findings | Local action record, no persistent case service | Partially complete |
| Finance / renewals | Open record | Inspect selected record | Source row summary; original invoice files unavailable | Partially complete |
| Reports | Category / export | Preview and export report | Available source records, CSV and unsigned PDF | Partially complete |
| Staff users | Create account | Validate name, email, role and mandatory 2FA | Super Admin demo provisioning and list update | Complete |
| Settings | Update password / manage lists | Manage account and workflow configuration | Password dialog works; reference-list editor unavailable | Partially complete |
| Audit | View events | Inspect recorded activity | In-memory demo events plus source rows | Partially complete |
| Header | Notifications / help | Open relevant information | Displays demo availability guidance | Partially complete |
| All workflows | External delivery, file access and durable records | Production services | Frontend simulations only | Requires backend |
