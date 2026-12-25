import type { RequestHandler, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import type { PrismaClient } from "../generated/prisma/client";
import type { DpmsAuth } from "../modules/auth/auth";
import {
  AccessError,
  loadPrincipal,
  type Principal,
} from "../modules/access/access-service";
export type AuthServices = { auth: DpmsAuth; prisma: PrismaClient };
export const principal = (res: Response) => res.locals.principal as Principal;
export function createSecurity(services: () => AuthServices) {
  const authenticate: RequestHandler = async (req, res, next) => {
    try {
      const { auth, prisma } = services();
      const session = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
      });
      if (!session) throw new AccessError(401, "UNAUTHENTICATED");
      res.locals.principal = await loadPrincipal(
        prisma,
        session.user.id,
        session.session.id,
      );
      res.setHeader("Cache-Control", "no-store");
      next();
    } catch (error) {
      next(error);
    }
  };
  const writeOrigin: RequestHandler = (req, _res, next) => {
    const options = services().auth.options;
    const allowed = [
      new URL(options.baseURL as string).origin,
      ...(Array.isArray(options.trustedOrigins) ? options.trustedOrigins : []),
    ];
    if (!req.headers.origin || !allowed.includes(req.headers.origin)) {
      next(new AccessError(403, "INVALID_ORIGIN"));
      return;
    }
    next();
  };
  return { authenticate, writeOrigin };
}
