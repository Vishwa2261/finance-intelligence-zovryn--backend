import { Role } from "@prisma/client";

// Centralized permissions configuration.
// Defines which roles are allowed to perform each action.

// Auth / User Management 
export const CAN_MANAGE_USERS: Role[] = [Role.ADMIN];

// Transaction Permissions 
export const CAN_CREATE_TRANSACTION: Role[] = [Role.ADMIN, Role.ANALYST];
export const CAN_VIEW_TRANSACTIONS: Role[] = [Role.ADMIN, Role.ANALYST, Role.VIEWER];
export const CAN_UPDATE_TRANSACTION: Role[] = [Role.ADMIN, Role.ANALYST];
export const CAN_DELETE_TRANSACTION: Role[] = [Role.ADMIN];

// Dashboard Permissions ────────────────────────────────
export const CAN_VIEW_SUMMARY: Role[] = [Role.ADMIN, Role.ANALYST, Role.VIEWER];
export const CAN_VIEW_CATEGORY_BREAKDOWN: Role[] = [Role.ADMIN, Role.ANALYST];
export const CAN_VIEW_TRENDS: Role[] = [Role.ADMIN, Role.ANALYST];
export const CAN_VIEW_RECENT_ACTIVITY: Role[] = [Role.ADMIN, Role.ANALYST, Role.VIEWER];
