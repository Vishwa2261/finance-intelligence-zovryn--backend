import { Request, Response, NextFunction } from "express";
import { AuthPayload } from "../middleware/auth.middleware";
import { Role } from "@prisma/client";
import * as dashboardService from "../services/dashboard.service";

export const summary = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = (req as any).user as AuthPayload;
    const isAdmin = user.role === Role.ADMIN;
    const { startDate, endDate } = req.query as any;

    // Admins see all data, others see their own
    const userId = isAdmin ? undefined : user.id;

    const data = await dashboardService.getSummary(userId, {
      startDate,
      endDate,
    });

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const categoryBreakdown = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = (req as any).user as AuthPayload;
    const isAdmin = user.role === Role.ADMIN;
    const { startDate, endDate } = req.query as any;

    const userId = isAdmin ? undefined : user.id;

    const data = await dashboardService.getCategoryBreakdown(userId, {
      startDate,
      endDate,
    });

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const trends = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = (req as any).user as AuthPayload;
    const isAdmin = user.role === Role.ADMIN;
    const months = req.query.months ? Number(req.query.months) : 6;

    const userId = isAdmin ? undefined : user.id;

    const data = await dashboardService.getMonthlyTrends(userId, months);

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const recentActivity = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = (req as any).user as AuthPayload;
    const isAdmin = user.role === Role.ADMIN;
    const limit = req.query.limit ? Number(req.query.limit) : 10;

    const userId = isAdmin ? undefined : user.id;

    const data = await dashboardService.getRecentActivity(userId, limit);

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};
