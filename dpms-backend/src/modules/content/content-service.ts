import { z } from "zod";
import type { PrismaClient, Prisma } from "../../generated/prisma/client";
import {
  AccessError,
  requireGlobalPermission,
  type Principal,
} from "../access/access-service";
import {
  transaction,
  audit,
  organizationGuard,
  independentReviewer,
  pageQuery,
} from "../../lib/workflows";
const revision = z.number().int().min(0),
  body = z.string().trim().min(20).max(100000);
const articleInput = z
  .object({
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(150),
    title: z.string().trim().min(3).max(250),
    category: z.string().trim().min(2).max(100),
    excerpt: z.string().trim().min(10).max(1000),
    body,
  })
  .strict();
const policyInput = z
  .object({
    title: z.string().trim().min(3).max(250),
    version: z.string().trim().min(1).max(50),
    body,
  })
  .strict();
function fail(code: string, status = 409): never {
  throw new AccessError(status, code);
}
export class ContentService {
  constructor(private db: PrismaClient) {}
  async createNews(a: Principal, input: unknown) {
    requireGlobalPermission(a, "news.manage");
    const v = articleInput.parse(input);
    return transaction(this.db, async (tx) => {
      const n = await tx.newsArticle.create({
        data: { ...v, authorId: a.user.id },
      });
      await audit(tx, a, "content.news_created", "NewsArticle", n.id);
      return n;
    });
  }
  async editNews(a: Principal, id: string, input: unknown) {
    requireGlobalPermission(a, "news.manage");
    const v = articleInput.extend({ expectedRevision: revision }).parse(input);
    return transaction(this.db, async (tx) => {
      const n = await tx.newsArticle.findUnique({ where: { id } });
      if (!n) fail("NOT_FOUND", 404);
      if (n.revision !== v.expectedRevision) fail("REVISION_CONFLICT");
      if (n.status !== "DRAFT") fail("PUBLICATION_IMMUTABLE");
      const { expectedRevision, ...fields } = v;
      const next = await tx.newsArticle.update({
        where: { id, revision: n.revision },
        data: { ...fields, revision: { increment: 1 } },
      });
      await audit(tx, a, "content.news_edited", "NewsArticle", id);
      return next;
    });
  }
  async staffNews(a: Principal, query: Record<string, unknown>) {
    requireGlobalPermission(a, "news.manage");
    return this.db.newsArticle.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      ...pageQuery(query),
    });
  }
  async createPolicy(a: Principal, organizationId: string, input: unknown) {
    const v = policyInput.parse(input);
    return transaction(this.db, async (tx) => {
      await organizationGuard(tx, a, organizationId, "organizations.manage");
      const p = await tx.privacyPolicy.create({
        data: { ...v, organizationId },
      });
      await audit(
        tx,
        a,
        "content.policy_created",
        "PrivacyPolicy",
        p.id,
        organizationId,
      );
      return p;
    });
  }
  async editPolicy(a: Principal, id: string, input: unknown) {
    const v = policyInput.extend({ expectedRevision: revision }).parse(input);
    return transaction(this.db, async (tx) => {
      const p = await tx.privacyPolicy.findUnique({ where: { id } });
      if (!p) fail("NOT_FOUND", 404);
      await organizationGuard(tx, a, p.organizationId, "organizations.manage");
      if (p.revision !== v.expectedRevision) fail("REVISION_CONFLICT");
      if (p.status !== "DRAFT") fail("PUBLICATION_IMMUTABLE");
      const { expectedRevision, ...fields } = v;
      const next = await tx.privacyPolicy.update({
        where: { id, revision: p.revision },
        data: { ...fields, revision: { increment: 1 } },
      });
      await audit(
        tx,
        a,
        "content.policy_edited",
        "PrivacyPolicy",
        id,
        p.organizationId,
      );
      return next;
    });
  }
  async policies(
    a: Principal,
    organizationId: string,
    query: Record<string, unknown>,
  ) {
    await organizationGuard(this.db, a, organizationId, "organizations.manage");
    return this.db.privacyPolicy.findMany({
      where: { organizationId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      ...pageQuery(query),
    });
  }
  async publish(
    a: Principal,
    kind: "news" | "policies",
    id: string,
    input: unknown,
    archive = false,
    moderation = false,
  ) {
    const v = z.object({ expectedRevision: revision }).strict().parse(input);
    return transaction(this.db, async (tx) => {
      if (kind === "news") {
        requireGlobalPermission(a, "news.manage");
        const n = await tx.newsArticle.findUnique({ where: { id } });
        if (!n) fail("NOT_FOUND", 404);
        if (n.revision !== v.expectedRevision) fail("REVISION_CONFLICT");
        if (n.status !== (archive ? "PUBLISHED" : "DRAFT"))
          fail("INVALID_PUBLICATION_STATE");
        const next = await tx.newsArticle.update({
          where: { id, revision: n.revision },
          data: {
            status: archive ? "ARCHIVED" : "PUBLISHED",
            publishedAt: archive ? undefined : new Date(),
            revision: { increment: 1 },
          },
        });
        await audit(
          tx,
          a,
          archive ? "content.news_archived" : "content.news_published",
          "NewsArticle",
          id,
        );
        return next;
      }
      const p = await tx.privacyPolicy.findUnique({
        where: { id },
        include: { organization: true },
      });
      if (!p) fail("NOT_FOUND", 404);
      if (moderation) {
        requireGlobalPermission(a, "news.manage");
        await independentReviewer(tx, a, p.organizationId);
        if (!archive) fail("MODERATION_ARCHIVE_ONLY", 400);
      } else
        await organizationGuard(
          tx,
          a,
          p.organizationId,
          "organizations.manage",
        );
      if (p.revision !== v.expectedRevision) fail("REVISION_CONFLICT");
      if (p.status !== (archive ? "PUBLISHED" : "DRAFT"))
        fail("INVALID_PUBLICATION_STATE");
      if (
        !archive &&
        (p.organization.status !== "REGISTERED" || p.organization.archivedAt)
      )
        fail("ORGANIZATION_NOT_REGISTERED");
      const next = await tx.privacyPolicy.update({
        where: { id, revision: p.revision },
        data: {
          status: archive ? "ARCHIVED" : "PUBLISHED",
          publishedAt: archive ? undefined : new Date(),
          publishedById: archive ? undefined : a.user.id,
          revision: { increment: 1 },
        },
      });
      await audit(
        tx,
        a,
        archive ? "content.policy_archived" : "content.policy_published",
        "PrivacyPolicy",
        id,
        p.organizationId,
      );
      return next;
    });
  }
  async publicNews(query: Record<string, unknown>) {
    return this.db.newsArticle.findMany({
      where: { status: "PUBLISHED", publishedAt: { lte: new Date() } },
      select: {
        slug: true,
        title: true,
        category: true,
        excerpt: true,
        publishedAt: true,
      },
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      ...pageQuery(query),
    });
  }
  async article(slug: string) {
    const n = await this.db.newsArticle.findFirst({
      where: { slug, status: "PUBLISHED", publishedAt: { lte: new Date() } },
      select: {
        slug: true,
        title: true,
        category: true,
        excerpt: true,
        body: true,
        publishedAt: true,
      },
    });
    if (!n) fail("NOT_FOUND", 404);
    return n;
  }
  async publicPolicies(
    query: Record<string, unknown>,
    organizationId?: string,
  ) {
    return this.db.privacyPolicy.findMany({
      where: {
        organizationId,
        status: "PUBLISHED",
        publishedAt: { lte: new Date() },
        organization: { status: "REGISTERED", archivedAt: null },
      },
      select: {
        id: true,
        title: true,
        version: true,
        publishedAt: true,
        organization: {
          select: { id: true, name: true, registrationNumber: true },
        },
      },
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      ...pageQuery(query),
    });
  }
  async publicPolicy(id: string) {
    const p = await this.db.privacyPolicy.findFirst({
      where: {
        id,
        status: "PUBLISHED",
        publishedAt: { lte: new Date() },
        organization: { status: "REGISTERED", archivedAt: null },
      },
      select: {
        id: true,
        title: true,
        version: true,
        body: true,
        publishedAt: true,
        organization: {
          select: { id: true, name: true, registrationNumber: true },
        },
      },
    });
    if (!p) fail("NOT_FOUND", 404);
    return p;
  }
  async directory(query: Record<string, unknown>, id?: string) {
    const q =
        query.q === undefined
          ? undefined
          : z
              .string()
              .trim()
              .min(2)
              .max(100)
              .regex(/^[\p{L}\p{N} .'-]+$/u)
              .parse(query.q),
      now = new Date();
    const where: Prisma.OrganizationWhereInput = {
      id,
      status: "REGISTERED",
      archivedAt: null,
      ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
    };
    const rows = await this.db.organization.findMany({
      where,
      select: {
        id: true,
        name: true,
        registrationNumber: true,
        sector: true,
        type: true,
        publicLocation: true,
        certificate_organization: {
          where: {
            status: "ACTIVE",
            expiresAt: { gt: now },
            issuedAt: { lte: now },
          },
          orderBy: { issuedAt: "desc" },
          take: 1,
          select: {
            certificateNumber: true,
            organizationName: true,
            issuedAt: true,
            expiresAt: true,
          },
        },
      },
      orderBy: [{ name: "asc" }, { id: "asc" }],
      ...(id ? { skip: 0, take: 1 } : pageQuery(query)),
    });
    if (id && !rows.length) fail("NOT_FOUND", 404);
    return id ? rows[0] : rows;
  }
}
