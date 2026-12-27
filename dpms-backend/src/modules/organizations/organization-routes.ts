import { Router } from "express";
import { z } from "zod";
import { principal, type AuthServices } from "../../middleware/security";
import { OrganizationService } from "./organization-service";
import { requireGlobalPermission } from "../access/access-service";
import { pageQuery } from "../../lib/workflows";
import type { AuthDelivery } from "../auth/auth-mail";
export function organizationRouter(
  services: () => AuthServices,
  mail: () => AuthDelivery,
  frontend: () => string,
) {
  const router = Router(),
    service = () => new OrganizationService(services().prisma, mail, frontend);
  router.post("/organizations", async (req, res) =>
    res.status(201).json(await service().create(principal(res), req.body)),
  );
  router.get("/organizations", async (req, res) =>
    res.json({ memberships: await service().list(principal(res), req.query) }),
  );
  router.post("/organizations/join-requests", async (req, res) =>
    res.status(201).json(await service().join(principal(res), req.body)),
  );
  router.post("/organizations/invitations/accept", async (req, res) =>
    res.json(await service().accept(principal(res), req.body)),
  );
  router.get("/organizations/:id", async (req, res) =>
    res.json(
      await service().get(principal(res), z.uuid().parse(req.params.id)),
    ),
  );
  router.patch("/organizations/:id", async (req, res) =>
    res.json(
      await service().patch(
        principal(res),
        z.uuid().parse(req.params.id),
        req.body,
      ),
    ),
  );
  router.get("/organizations/:id/memberships", async (req, res) =>
    res.json({
      memberships: await service().members(
        principal(res),
        z.uuid().parse(req.params.id),
        req.query,
      ),
    }),
  );
  router.patch("/organizations/:id/memberships/:memberId", async (req, res) =>
    res.json(
      await service().changeMember(
        principal(res),
        z.uuid().parse(req.params.id),
        z.uuid().parse(req.params.memberId),
        req.body,
      ),
    ),
  );
  router.get("/organizations/:id/contacts", async (req, res) =>
    res.json({
      contacts: await service().contacts(
        principal(res),
        z.uuid().parse(req.params.id),
        req.query,
      ),
    }),
  );
  router.post("/organizations/:id/contacts", async (req, res) =>
    res
      .status(201)
      .json(
        await service().contact(
          principal(res),
          z.uuid().parse(req.params.id),
          req.body,
        ),
      ),
  );
  router.patch("/organizations/:id/contacts/:contactId", async (req, res) =>
    res.json(
      await service().contact(
        principal(res),
        z.uuid().parse(req.params.id),
        req.body,
        z.uuid().parse(req.params.contactId),
      ),
    ),
  );
  router.get("/organizations/:id/invitations", async (req, res) =>
    res.json({
      invitations: await service().invitations(
        principal(res),
        z.uuid().parse(req.params.id),
        req.query,
      ),
    }),
  );
  router.post("/organizations/:id/invitations", async (req, res) =>
    res
      .status(201)
      .json(
        await service().invite(
          principal(res),
          z.uuid().parse(req.params.id),
          req.body,
        ),
      ),
  );
  router.post(
    "/organizations/:id/invitations/:inviteId/revoke",
    async (req, res) => {
      await service().revokeInvitation(
        principal(res),
        z.uuid().parse(req.params.id),
        z.uuid().parse(req.params.inviteId),
      );
      res.status(204).end();
    },
  );
  router.get("/organizations/:id/amendments", async (req, res) =>
    res.json({
      amendments: await service().amendments(
        principal(res),
        z.uuid().parse(req.params.id),
        req.query,
      ),
    }),
  );
  router.post("/organizations/:id/amendments", async (req, res) =>
    res
      .status(201)
      .json(
        await service().amend(
          principal(res),
          z.uuid().parse(req.params.id),
          req.body,
        ),
      ),
  );
  router.get("/staff/organizations", async (req, res) => {
    requireGlobalPermission(principal(res), "organizations.read");
    const search = z.string().max(200).optional().parse(req.query.search);
    const organizations = await services().prisma.organization.findMany({
        where: {
          archivedAt: null,
          ...(search
            ? { name: { contains: search, mode: "insensitive" } }
            : {}),
        },
        ...pageQuery(req.query),
        orderBy: { createdAt: "desc" },
        include: { certificate_organization: {
          orderBy: { createdAt: "desc" }, take: 1,
          select: { status: true, expiresAt: true },
        } },
      });
    res.json({
      organizations: organizations.map(({ certificate_organization, ...org }) => ({
        ...org,
        certificateStatus: certificate_organization[0]
          ? effectiveCertificateStatus(certificate_organization[0]) : null,
      })),
    });
  });
  router.get("/staff/organizations/:id", async (req, res) => {
    requireGlobalPermission(principal(res), "organizations.read");
    res.json(
      await services().prisma.organization.findUniqueOrThrow({
        where: { id: z.uuid().parse(req.params.id) },
        include: { organizationContact_organization: true },
      }),
    );
  });
  router.get("/staff/organization-amendments", async (req, res) => {
    requireGlobalPermission(principal(res), "registrations.review");
    const status = z
      .enum(["SUBMITTED", "APPROVED", "REJECTED"])
      .optional()
      .parse(req.query.status);
    res.json({
      amendments: await services().prisma.organizationAmendment.findMany({
        where: { status },
        ...pageQuery(req.query),
        orderBy: { createdAt: "desc" },
      }),
    });
  });
  router.post("/staff/organization-amendments/:id/decision", async (req, res) =>
    res.json(
      await service().decideAmendment(
        principal(res),
        z.uuid().parse(req.params.id),
        req.body,
      ),
    ),
  );
  return router;
}
import { effectiveCertificateStatus } from "../../lib/certificates";
