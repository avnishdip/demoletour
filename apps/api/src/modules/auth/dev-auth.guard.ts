import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { Request } from "express";

export type DevUser = {
  userId: string;
  orgId: string | null;
  orgType: "TOUR_OPERATOR" | "VEHICLE_COMPANY" | "PLATFORM" | null;
  roles: string[];
};

declare module "express-serve-static-core" {
  interface Request {
    user?: DevUser;
  }
}

@Injectable()
export class DevAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const enabled = (process.env.DEV_AUTH_ENABLED ?? "false") === "true";
    if (!enabled) return true;

    const req = context.switchToHttp().getRequest<Request>();
    const userId = req.header("x-dev-user-id");
    const orgIdRaw = req.header("x-dev-org-id");
    const orgTypeRaw = req.header("x-dev-org-type");
    const roles = req.header("x-dev-roles");

    if (!userId) throw new UnauthorizedException("Missing x-dev-user-id");

    req.user = {
      userId,
      orgId: orgIdRaw && orgIdRaw.trim().length > 0 ? orgIdRaw.trim() : null,
      orgType:
        orgTypeRaw && orgTypeRaw.trim().length > 0 ? (orgTypeRaw.trim() as DevUser["orgType"]) : null,
      roles: roles ? roles.split(",").map((r) => r.trim()) : [],
    };

    return true;
  }
}
