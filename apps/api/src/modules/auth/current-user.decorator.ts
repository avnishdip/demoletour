import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { DevUser } from "./dev-auth.guard";

export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext): DevUser | undefined => {
  const req = ctx.switchToHttp().getRequest();
  return req.user as DevUser | undefined;
});

