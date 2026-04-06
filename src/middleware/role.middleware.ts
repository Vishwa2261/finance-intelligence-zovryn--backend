import { Request, Response, NextFunction } from "express";
import { Role } from "@prisma/client";
import { AuthPayload } from "./auth.middleware";

export const roleMiddleware = (roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user as AuthPayload | undefined;
    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    next();
  };
};