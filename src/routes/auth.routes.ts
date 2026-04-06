import express from "express";
import {
  register,
  login,
  getUsers,
  getUser,
  updateUserController,
  deleteUserController,
} from "../controllers/auth.controller";

import { authMiddleware } from "../middleware/auth.middleware";
import { roleMiddleware } from "../middleware/role.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  registerSchema,
  loginSchema,
  updateUserSchema,
} from "../validators/auth.validator";
import { CAN_MANAGE_USERS } from "../utils/permissions";

const router = express.Router();

// Auth
router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);

// CRUD
router.get("/users", authMiddleware, roleMiddleware(CAN_MANAGE_USERS), getUsers);
router.get("/users/:id", authMiddleware, roleMiddleware(CAN_MANAGE_USERS), getUser);
router.put(
  "/users/:id",
  authMiddleware,
  roleMiddleware(CAN_MANAGE_USERS),
  validate(updateUserSchema),
  updateUserController
);
router.delete(
  "/users/:id",
  authMiddleware,
  roleMiddleware(CAN_MANAGE_USERS),
  deleteUserController
);

export default router;

