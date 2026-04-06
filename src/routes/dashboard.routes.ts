import express from "express";
import {
  summary,
  categoryBreakdown,
  trends,
  recentActivity,
} from "../controllers/dashboard.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { roleMiddleware } from "../middleware/role.middleware";
import {
  CAN_VIEW_CATEGORY_BREAKDOWN,
  CAN_VIEW_TRENDS,
} from "../utils/permissions";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Summary
router.get("/summary", summary);

// Category breakdown
router.get(
  "/category-breakdown",
  roleMiddleware(CAN_VIEW_CATEGORY_BREAKDOWN),
  categoryBreakdown
);

// Monthly trends
router.get("/trends", roleMiddleware(CAN_VIEW_TRENDS), trends);

// Recent activity
router.get("/recent", recentActivity);

export default router;
