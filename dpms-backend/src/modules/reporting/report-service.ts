import { z } from "zod";
import { effectiveCertificateStatus } from "../../lib/certificates";
import { Prisma, type PrismaClient } from "../../generated/prisma/client";
import {
  requireGlobalPermission,
  requireMfa,
  type Principal,
  AccessError,
} from "../access/access-service";
import { transaction, audit, organizationGuard } from "../../lib/workflows";
export const reportTypes = [
  "registrations",
  "certificates",
  "complaints",
  "compliance",
  "breaches",
  "finance",
  "organizations",
  "workload",
] as const;
type ReportType = (typeof reportTypes)[number];
export function csvCell(value: unknown) {
  let s =
    value === null || value === undefined
      ? ""
      : value instanceof Date
        ? value.toISOString()
        : String(value);
  if (/^[\s]*[=+\-@]/.test(s) || /^[\t\r\n]/.test(s)) s = "'" + s;
  return '"' + s.replaceAll('"', '""') + '"';
}
function csv(rows: Array<Record<string, unknown>>, columns: string[]) {
  return (
    columns.map(csvCell).join(",") +
    "\r\n" +
    rows.map((r) => columns.map((k) => csvCell(r[k])).join(",")).join("\r\n")
  );
}
export class ReportService {
  constructor(private db: PrismaClient) {}
  async excluded(a: Principal) {
    return (
      await this.db.organizationMembership.findMany({
        where: { userId: a.user.id },
        select: { organizationId: true },
      })
    ).map((x) => x.organizationId);
  }
  async citizenDashboard(a: Principal) {
    requireGlobalPermission(a, "complaints.submit");
    return {
      complaints: await this.db.complaint.groupBy({
        by: ["status"],
        where: { citizenId: a.user.id },
        _count: { _all: true },
      }),
    };
  }
  async organizationDashboard(a: Principal, id: string) {
    const m = await organizationGuard(this.db, a, id, "organizations.read"),
      has = (permission: string) =>
        m.role.rolePermission_role.some(
          (r) => r.permission.code === permission,
        );
    const start = new Date();
    start.setUTCDate(1);
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCMonth(start.getUTCMonth() - 11);
    const registrationTrend = has("registrations.submit")
      ? await this.db.$queryRaw<Array<{ month: string; count: number }>>`
          SELECT to_char("submittedAt" AT TIME ZONE 'UTC', 'YYYY-MM') AS month, count(*)::int AS count
          FROM "RegistrationApplication" WHERE "organizationId" = ${id}::uuid AND "submittedAt" >= ${start} GROUP BY 1`
      : [];
    const complaintTrend = has("complaints.respond")
      ? await this.db.$queryRaw<Array<{ month: string; count: number }>>`
          SELECT to_char("submittedAt" AT TIME ZONE 'UTC', 'YYYY-MM') AS month, count(*)::int AS count
          FROM "Complaint" WHERE "organizationId" = ${id}::uuid AND "disclosedAt" IS NOT NULL
          AND "consentToShare" = true AND "submittedAt" >= ${start} GROUP BY 1`
      : [];
    const complianceTrend = has("compliance.submit")
      ? await this.db.$queryRaw<Array<{ month: string; count: number }>>`
          SELECT to_char("submittedAt" AT TIME ZONE 'UTC', 'YYYY-MM') AS month, count(*)::int AS count
          FROM "ComplianceSubmission" WHERE "organizationId" = ${id}::uuid AND "submittedAt" >= ${start} GROUP BY 1`
      : [];
    const trend = Array.from({ length: 12 }, (_, i) => {
      const date = new Date(start);
      date.setUTCMonth(date.getUTCMonth() + i);
      const month = date.toISOString().slice(0, 7);
      const sum = (rows: Array<{ month: string; count: number }>) => rows.find(r => r.month === month)?.count ?? 0;
      return { month, count: sum(registrationTrend) + sum(complaintTrend) + sum(complianceTrend) };
    });
    return {
      trend,
      ...(has("registrations.submit")
        ? {
            registrations: await this.db.registrationApplication.groupBy({
              by: ["status"],
              where: { organizationId: id },
              _count: { _all: true },
            }),
          }
        : {}),
      ...(has("certificates.read")
        ? {
            certificates: await this.db.certificate.count({
              where: {
                organizationId: id,
                status: "ACTIVE",
                expiresAt: { gt: new Date() },
              },
            }),
          }
        : {}),
      ...(has("complaints.respond")
        ? {
            complaints: await this.db.complaint.groupBy({
              by: ["status"],
              where: {
                organizationId: id,
                disclosedAt: { not: null },
                consentToShare: true,
              },
              _count: { _all: true },
            }),
          }
        : {}),
      ...(has("compliance.submit")
        ? {
            compliance: await this.db.complianceSubmission.groupBy({
              by: ["status"],
              where: { organizationId: id },
              _count: { _all: true },
            }),
            correctiveActions: await this.db.correctiveAction.groupBy({
              by: ["status"],
              where: { organizationId: id },
              _count: { _all: true },
            }),
          }
        : {}),
      ...(has("breaches.submit")
        ? {
            breaches: await this.db.dataBreachReport.groupBy({
              by: ["status"],
              where: { organizationId: id },
              _count: { _all: true },
            }),
          }
        : {}),
      ...(has("invoices.read")
        ? {
            invoices: await this.db.invoice.groupBy({
              by: ["status"],
              where: { organizationId: id },
              _count: { _all: true },
            }),
          }
        : {}),
    };
  }
  async staffDashboard(a: Principal) {
    requireGlobalPermission(a, "reports.read");
    const organizationId = { notIn: await this.excluded(a) },
      has = (p: string) => a.permissions.includes(p);
    const start = new Date();
    start.setUTCDate(1);
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCMonth(start.getUTCMonth() - 11);
    const registrations = has("registrations.review")
      ? await this.db.$queryRaw<Array<{ month: string; count: number }>>`
          SELECT to_char(a."submittedAt" AT TIME ZONE 'UTC', 'YYYY-MM') AS month, count(*)::int AS count
          FROM "RegistrationApplication" a
          WHERE a."submittedAt" >= ${start} AND NOT EXISTS (
            SELECT 1 FROM "OrganizationMembership" m WHERE m."organizationId" = a."organizationId" AND m."userId" = ${a.user.id}
          ) GROUP BY 1`
      : undefined;
    const complaintTrend = has("complaints.review")
      ? await this.db.$queryRaw<Array<{ month: string; count: number }>>`
          SELECT to_char(c."submittedAt" AT TIME ZONE 'UTC', 'YYYY-MM') AS month, count(*)::int AS count
          FROM "Complaint" c
          WHERE c."submittedAt" >= ${start} AND c."citizenId" <> ${a.user.id} AND NOT EXISTS (
            SELECT 1 FROM "OrganizationMembership" m WHERE m."organizationId" = c."organizationId" AND m."userId" = ${a.user.id}
          ) GROUP BY 1`
      : undefined;
    const trend = Array.from({ length: 12 }, (_, i) => {
      const date = new Date(start);
      date.setUTCMonth(date.getUTCMonth() + i);
      const month = date.toISOString().slice(0, 7);
      return {
        month,
        ...(registrations ? { registrations: registrations.find((r) => r.month === month)?.count ?? 0 } : {}),
        ...(complaintTrend ? { complaints: complaintTrend.find((r) => r.month === month)?.count ?? 0 } : {}),
      };
    });
    const assignedApplications = has("registrations.review")
      ? await this.db.registrationApplication.groupBy({
          by: ["reviewerId"],
          where: { organizationId, reviewerId: { not: null }, status: { in: ["SUBMITTED", "UNDER_REVIEW", "MORE_INFO_REQUIRED", "RETURNED", "PENDING_FEE"] } },
          _count: { _all: true },
        }) : [];
    const assignedComplaints = has("complaints.review")
      ? await this.db.complaint.groupBy({
          by: ["assignedOfficerId"],
          where: { assignedOfficerId: { not: null }, citizenId: { not: a.user.id }, OR: [{ organizationId: null }, { organizationId }], status: { in: ["SUBMITTED", "UNDER_REVIEW", "AWAITING_INFORMATION", "INVESTIGATING"] } },
          _count: { _all: true },
        }) : [];
    const officerIds = [...new Set([...assignedApplications.map((r) => r.reviewerId), ...assignedComplaints.map((r) => r.assignedOfficerId)].filter((id): id is string => !!id))];
    const officers = await this.db.user.findMany({ where: { id: { in: officerIds } }, select: { id: true, name: true } });
    const workload = officers.map((officer) => {
      const applications = assignedApplications.find((r) => r.reviewerId === officer.id)?._count._all ?? 0;
      const complaints = assignedComplaints.find((r) => r.assignedOfficerId === officer.id)?._count._all ?? 0;
      return { name: officer.name, applications, complaints, pending: applications + complaints };
    });
    return {
      trend,
      workload,
      ...(has("audit.read") ? { activity: await this.db.auditLog.findMany({
        where: { OR: [{ organizationId: null }, { organizationId }] },
        orderBy: { occurredAt: "desc" }, take: 5,
        select: { action: true, entityType: true, occurredAt: true },
      }) } : {}),
      ...(has("requests.manage") ? { requests: await this.db.dpaRequest.groupBy({
        by: ["status"], where: { status: { not: "DRAFT" }, OR: [{ organizationId: null }, { organizationId }] }, _count: { _all: true },
      }) } : {}),
      organizations: await this.db.organization.count({
        where: { id: organizationId, archivedAt: null },
      }),
      ...(has("registrations.review")
        ? {
            registrations: await this.db.registrationApplication.groupBy({
              by: ["status"],
              where: { organizationId, status: { not: "DRAFT" } },
              _count: { _all: true },
            }),
          }
        : {}),
      ...(has("certificates.read")
        ? {
            activeCertificates: await this.db.certificate.count({
              where: {
                organizationId,
                status: "ACTIVE",
                expiresAt: { gt: new Date() },
              },
            }),
          }
        : {}),
      ...(has("complaints.review")
        ? {
            complaints: await this.db.complaint.groupBy({
              by: ["status"],
              where: {
                status: { not: "DRAFT" },
                citizenId: { not: a.user.id },
                OR: [{ organizationId: null }, { organizationId }],
              },
              _count: { _all: true },
            }),
          }
        : {}),
      ...(has("compliance.review")
        ? {
            compliance: await this.db.complianceSubmission.groupBy({
              by: ["status"],
              where: { organizationId, status: { not: "DRAFT" } },
              _count: { _all: true },
            }),
          }
        : {}),
      ...(has("breaches.review")
        ? {
            breaches: await this.db.dataBreachReport.groupBy({
              by: ["status"],
              where: { organizationId, status: { not: "DRAFT" } },
              _count: { _all: true },
            }),
          }
        : {}),
      ...(has("payments.manage")
        ? {
            invoices: await this.db.invoice.groupBy({
              by: ["status"],
              where: { organizationId },
              _count: { _all: true },
            }),
          }
        : {}),
    };
  }
  async auditLogs(a: Principal, query: Record<string, unknown>) {
    requireGlobalPermission(a, "audit.read");
    const v = z
      .object({
        limit: z.coerce.number().int().min(1).max(100).default(20),
        before: z.iso.datetime().optional(),
        beforeId: z.uuid().optional(),
        action: z.string().trim().min(1).max(100).optional(),
        entityType: z.string().trim().min(1).max(100).optional(),
        organizationId: z.uuid().optional(),
        actorId: z.string().max(200).optional(),
      })
      .strict()
      .parse(query);
    if (!!v.before !== !!v.beforeId)
      throw new AccessError(400, "INVALID_CURSOR");
    return this.db.auditLog.findMany({
      where: {
        action: v.action,
        entityType: v.entityType,
        organizationId: v.organizationId,
        actorId: v.actorId,
        ...(v.before
          ? {
              OR: [
                { occurredAt: { lt: new Date(v.before) } },
                { occurredAt: new Date(v.before), id: { lt: v.beforeId! } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        actorId: true,
        action: true,
        entityType: true,
        entityId: true,
        organizationId: true,
        occurredAt: true,
      },
      orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
      take: v.limit,
    });
  }
  async preview(a: Principal, kind: ReportType, input: unknown) {
    requireGlobalPermission(a, "reports.read");
    const permission = {
      registrations: "registrations.review", certificates: "certificates.read",
      complaints: "complaints.review", compliance: "compliance.review",
      breaches: "breaches.review", finance: "payments.manage",
      organizations: "organizations.read", workload: "reports.read",
    } as const;
    const required = permission[kind];
    requireGlobalPermission(a, required);
    const v = z.object({ from: z.iso.datetime().optional(), to: z.iso.datetime().optional() }).strict().parse(input ?? {});
    if (v.from && v.to && new Date(v.from) > new Date(v.to)) throw new AccessError(400, "INVALID_DATE_RANGE");
    const excluded = await this.excluded(a);
    const organizationId = { notIn: excluded };
    const dates = v.from || v.to ? {
      gte: v.from ? new Date(v.from) : undefined,
      lte: v.to ? new Date(v.to) : undefined,
    } : undefined;
    const count = (rows: Array<{ status: string; _count: { _all: number } }>) =>
      rows.map(row => ({ status: row.status, count: row._count._all }));
    if (kind === "organizations") {
      const rows = await this.db.organization.groupBy({
      by: ["status"], where: { id: organizationId, archivedAt: null, createdAt: dates }, _count: { _all: true },
    });
      return count(rows);
    }
    if (kind === "registrations") {
      const rows = await this.db.registrationApplication.groupBy({
      by: ["status"], where: { organizationId, status: { not: "DRAFT" }, createdAt: dates }, _count: { _all: true },
    });
      return count(rows);
    }
    if (kind === "complaints") {
      const rows = await this.db.complaint.groupBy({
      by: ["status"], where: { citizenId: { not: a.user.id }, OR: [{ organizationId: null }, { organizationId }], status: { not: "DRAFT" }, createdAt: dates }, _count: { _all: true },
    });
      return count(rows);
    }
    if (kind === "certificates") {
      const rows = await this.db.certificate.groupBy({
      by: ["status"], where: { organizationId, createdAt: dates }, _count: { _all: true },
    });
      return count(rows);
    }
    if (kind === "compliance") {
      const rows = await this.db.complianceSubmission.groupBy({
      by: ["status"], where: { organizationId, status: { not: "DRAFT" }, createdAt: dates }, _count: { _all: true },
    });
      return count(rows);
    }
    if (kind === "breaches") {
      const rows = await this.db.dataBreachReport.groupBy({
      by: ["status"], where: { organizationId, status: { not: "DRAFT" }, createdAt: dates }, _count: { _all: true },
    });
      return count(rows);
    }
    if (kind === "finance") {
      const rows = await this.db.invoice.groupBy({
      by: ["status"], where: { organizationId, createdAt: dates }, _count: { _all: true },
    });
      return count(rows);
    }
    const registrations = a.permissions.includes("registrations.review") ? await this.db.registrationApplication.count({
      where: { organizationId, reviewerId: { not: null }, status: { in: ["SUBMITTED", "UNDER_REVIEW", "MORE_INFO_REQUIRED", "RETURNED", "PENDING_FEE"] }, createdAt: dates },
    }) : 0;
    const complaints = a.permissions.includes("complaints.review") ? await this.db.complaint.count({
      where: { assignedOfficerId: { not: null }, citizenId: { not: a.user.id }, OR: [{ organizationId: null }, { organizationId }], status: { in: ["SUBMITTED", "UNDER_REVIEW", "AWAITING_INFORMATION", "INVESTIGATING"] }, createdAt: dates },
    }) : 0;
    return [
      ...(a.permissions.includes("registrations.review") ? [{ status: "Assigned registrations", count: registrations }] : []),
      ...(a.permissions.includes("complaints.review") ? [{ status: "Assigned complaints", count: complaints }] : []),
    ];
  }
  async export(a: Principal, kind: ReportType, input: unknown) {
    requireGlobalPermission(a, "reports.read");
    const permissions = {
      registrations: "registrations.review",
      certificates: "certificates.read",
      complaints: "complaints.review",
      compliance: "compliance.review",
      breaches: "breaches.review",
      finance: "payments.manage",
      organizations: "organizations.read",
      workload: "reports.read",
    } as const;
    requireGlobalPermission(a, permissions[kind]);
    const v = z
      .object({
        from: z.iso.datetime().optional(),
        to: z.iso.datetime().optional(),
        organizationId: z.uuid().optional(),
      })
      .strict()
      .parse(input ?? {});
    if (v.from && v.to && new Date(v.from) > new Date(v.to))
      throw new AccessError(400, "INVALID_DATE_RANGE");
    return transaction(this.db, async (tx) => {
      const excluded = (
        await tx.organizationMembership.findMany({
          where: { userId: a.user.id },
          select: { organizationId: true },
        })
      ).map((x) => x.organizationId);
      if (v.organizationId && excluded.includes(v.organizationId))
        throw new AccessError(403, "REVIEWER_CONFLICT_OF_INTEREST");
      const org = v.organizationId
        ? { equals: v.organizationId }
        : { notIn: excluded };
      const dates =
        v.from || v.to
          ? {
              gte: v.from ? new Date(v.from) : undefined,
              lte: v.to ? new Date(v.to) : undefined,
            }
          : undefined;
      let rows: Array<Record<string, unknown>>, columns: string[];
      if (kind === "organizations") {
        columns = [
          "name",
          "registrationNumber",
          "type",
          "dataProtectionRole",
          "sector",
          "status",
          "createdAt",
        ];
        rows = await tx.organization.findMany({
          where: { id: org, createdAt: dates, archivedAt: null },
          select: {
            name: true,
            registrationNumber: true,
            type: true,
            dataProtectionRole: true,
            sector: true,
            status: true,
            createdAt: true,
          },
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          take: 5001,
        });
      } else if (kind === "workload") {
        columns = ["workflow", "reviewerId", "status", "count"];
        rows = [];
        if (a.permissions.includes("registrations.review")) {
          const groups = await tx.registrationApplication.groupBy({
            by: ["reviewerId", "status"],
            where: {
              organizationId: org,
              status: { notIn: ["DRAFT", "ISSUED", "REJECTED"] },
              createdAt: dates,
            },
            _count: { _all: true },
            orderBy: [{ reviewerId: "asc" }, { status: "asc" }],
            take: 5001,
          });
          rows.push(
            ...groups.map((g) => ({
              workflow: "registrations",
              reviewerId: g.reviewerId,
              status: g.status,
              count: g._count._all,
            })),
          );
        }
        if (a.permissions.includes("complaints.review")) {
          const groups = await tx.complaint.groupBy({
            by: ["assignedOfficerId", "status"],
            where: {
              citizenId: { not: a.user.id },
              status: { notIn: ["DRAFT", "CLOSED", "REJECTED"] },
              createdAt: dates,
              ...(v.organizationId
                ? { organizationId: v.organizationId }
                : { OR: [{ organizationId: null }, { organizationId: org }] }),
            },
            _count: { _all: true },
            orderBy: [{ assignedOfficerId: "asc" }, { status: "asc" }],
            take: 5001,
          });
          rows.push(
            ...groups.map((g) => ({
              workflow: "complaints",
              reviewerId: g.assignedOfficerId,
              status: g.status,
              count: g._count._all,
            })),
          );
        }
        if (a.permissions.includes("compliance.review")) {
          const groups = await tx.complianceSubmission.groupBy({
            by: ["reviewerId", "status"],
            where: {
              organizationId: org,
              status: { in: ["SUBMITTED", "UNDER_REVIEW"] },
              createdAt: dates,
            },
            _count: { _all: true },
            orderBy: [{ reviewerId: "asc" }, { status: "asc" }],
            take: 5001,
          });
          rows.push(
            ...groups.map((g) => ({
              workflow: "compliance",
              reviewerId: g.reviewerId,
              status: g.status,
              count: g._count._all,
            })),
          );
          const actions = await tx.correctiveAction.groupBy({
            by: ["reviewerId", "status"],
            where: {
              organizationId: org,
              status: { notIn: ["VERIFIED", "CLOSED"] },
              createdAt: dates,
            },
            _count: { _all: true },
            orderBy: [{ reviewerId: "asc" }, { status: "asc" }],
            take: 5001,
          });
          rows.push(
            ...actions.map((g) => ({
              workflow: "corrective-actions",
              reviewerId: g.reviewerId,
              status: g.status,
              count: g._count._all,
            })),
          );
        }
        if (a.permissions.includes("breaches.review")) {
          const groups = await tx.dataBreachReport.groupBy({
            by: ["assignedReviewerId", "status"],
            where: {
              organizationId: org,
              status: { notIn: ["DRAFT", "CLOSED"] },
              createdAt: dates,
            },
            _count: { _all: true },
            orderBy: [{ assignedReviewerId: "asc" }, { status: "asc" }],
            take: 5001,
          });
          rows.push(
            ...groups.map((g) => ({
              workflow: "breaches",
              reviewerId: g.assignedReviewerId,
              status: g.status,
              count: g._count._all,
            })),
          );
        }
      } else if (kind === "registrations") {
        columns = [
          "reference",
          "organizationId",
          "status",
          "createdAt",
          "submittedAt",
        ];
        rows = await tx.registrationApplication.findMany({
          where: {
            organizationId: org,
            status: { not: "DRAFT" },
            createdAt: dates,
          },
          select: {
            reference: true,
            organizationId: true,
            status: true,
            createdAt: true,
            submittedAt: true,
          },
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          take: 5001,
        });
      } else if (kind === "certificates") {
        columns = [
          "certificateNumber",
          "organizationId",
          "status",
          "issuedAt",
          "expiresAt",
        ];
        const certificates = await tx.certificate.findMany({
          where: { organizationId: org, createdAt: dates },
          select: {
            certificateNumber: true,
            organizationId: true,
            status: true,
            issuedAt: true,
            expiresAt: true,
          },
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          take: 5001,
        });
        rows = certificates.map((c) => ({
          ...c,
          status: effectiveCertificateStatus(c),
        }));
      } else if (kind === "complaints") {
        columns = ["reference", "status", "submittedAt", "resolvedAt"];
        rows = await tx.complaint.findMany({
          where: {
            citizenId: { not: a.user.id },
            status: { not: "DRAFT" },
            createdAt: dates,
            ...(v.organizationId
              ? { organizationId: v.organizationId }
              : { OR: [{ organizationId: null }, { organizationId: org }] }),
          },
          select: {
            reference: true,
            status: true,
            submittedAt: true,
            resolvedAt: true,
          },
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          take: 5001,
        });
      } else if (kind === "compliance") {
        columns = [
          "reference",
          "organizationId",
          "period",
          "attempt",
          "status",
          "submittedAt",
        ];
        rows = await tx.complianceSubmission.findMany({
          where: {
            organizationId: org,
            status: { not: "DRAFT" },
            createdAt: dates,
          },
          select: {
            reference: true,
            organizationId: true,
            period: true,
            attempt: true,
            status: true,
            submittedAt: true,
          },
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          take: 5001,
        });
      } else if (kind === "breaches") {
        columns = [
          "reference",
          "organizationId",
          "status",
          "submittedAt",
          "closedAt",
        ];
        rows = await tx.dataBreachReport.findMany({
          where: {
            organizationId: org,
            status: { not: "DRAFT" },
            createdAt: dates,
          },
          select: {
            reference: true,
            organizationId: true,
            status: true,
            submittedAt: true,
            closedAt: true,
          },
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          take: 5001,
        });
      } else {
        columns = [
          "reference",
          "organizationId",
          "currency",
          "total",
          "status",
          "issuedAt",
        ];
        const invoices = await tx.invoice.findMany({
          where: { organizationId: org, createdAt: dates },
          select: {
            reference: true,
            organizationId: true,
            currency: true,
            total: true,
            status: true,
            issuedAt: true,
          },
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          take: 5001,
        });
        rows = invoices.map((i) => ({ ...i, total: i.total.toFixed(2) }));
      }
      if (rows.length > 5000) throw new AccessError(413, "REPORT_TOO_LARGE");
      await audit(tx, a, "reports.exported", "Report", kind, undefined, {
        kind,
        rowCount: rows.length,
        ...(v.organizationId ? { organizationId: v.organizationId } : {}),
      });
      return {
        csv: csv(rows, columns),
        filename: kind + "-" + new Date().toISOString().slice(0, 10) + ".csv",
        count: rows.length,
      };
    });
  }
}
