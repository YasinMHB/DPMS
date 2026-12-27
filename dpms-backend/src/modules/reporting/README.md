# Reporting and dashboards

**Purpose:** Provide permission-scoped aggregates, safe audit metadata and fixed authorized CSV exports for the existing reports centre.

**Files:** report-service.ts derives citizen/organization/staff dashboards, current affiliation exclusions, stable audit cursors, fixed report projections, CSV quoting/formula-prefix handling and audit records. report-routes.ts mounts authenticated reads and origin-protected POST exports.

**Models/workflow:** Aggregates read Organization, applications/certificates, complaints, compliance/corrective actions, breaches and invoices. AuditLog exposes metadata only, excluding arbitrary changes JSON. Exports support organizations, registrations, complaints, compliance, breaches, certificates, finance and workload; fixed fields avoid narratives/contacts/answers/secrets.

**Authority/screens:** reports.read/MFA plus each workflow's permission is required. Finance needs payments.manage; organization registry organizations.read. Workload includes only active queues the actor may review. Staff affiliation conflicts and own citizen cases are excluded. Organization dashboard keys follow actual membership permissions; citizen dashboard contains only owned complaints.

**Example/use:** POST /api/staff/reports/finance/exports {from?,to?,organizationId?} returns an audited attachment, capped at 5,000 rows with explicit error rather than truncation. GET /api/staff/audit-logs uses before/beforeId together. See [guide](../../../docs/finance-notifications-public.md).

**Checks/modification:** Tests verify finance permission, registry/workload exports, metadata exclusions and CSV cell handling. See [validation](../../../docs/stage-8-validation.md). Keep static allowlisted projections, decimal strings, effective certificate expiry, no arbitrary SQL/columns and no silent export of private details. Large asynchronous exports/performance acceptance are later deployment work.

