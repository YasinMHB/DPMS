# Introduction Portal Interaction Audit

| Screen | Button or interaction | Expected and implemented behavior | Status |
|---|---|---|---|
| Global header | Main navigation | Navigates to each Introduction Portal route; current page is identified with `aria-current`. | Complete |
| Global header | Portal Access | Opens and closes the source dropdown; links point to the source portal information sections. The destination portal interfaces are not in phase 1. | Complete (portal destinations deferred) |
| Global header | Mobile menu | Expands/collapses the source responsive navigation drawer. | Complete |
| Home | Service cards and calls to action | Certificate card opens verification; portal-based actions point to the matching service section. | Complete |
| Home / Resources | FAQ rows | Native disclosure rows expand and collapse. | Complete |
| Home / News | News cards | Open the selected sample article route. | Complete |
| News | Category filters | Filters the sample news list by its category. | Complete |
| Contact | Submit enquiry | Validates name, email, subject and message locally; shows the source-mapped confirmation state. No message is sent or persisted. | Complete (demo-only) |
| Certificate verification | Reference form | Shows the source loading state for 300 ms, then routes to the matching source result by reference year or displays not-found state. | Complete (demo-only) |
| Certificate verification | Sample state buttons | Load active, expired, suspended and invalid sample references and their result states. | Complete (demo-only) |
| Certificate verification | Result | Shows organization, reference, dates, status and demo verification reference for matched fictional records. | Complete (demo-only) |
| Article detail | Unknown slug | Shows a clear not-found state and link back to news. | Complete |
| Portal access links | Organization / Citizen / Admin | Point to the public-services page sections because the other portal UIs are intentionally deferred. No login or registration is implemented here. | Requires later portal phase |
| Contact details, official links, policy/legal text | No confirmed official destination or copy in the supplied Introduction design. Clearly marked placeholders remain. | Requires verified source information |
