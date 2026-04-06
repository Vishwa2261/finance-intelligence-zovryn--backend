import express from "express";
import {
  create,
  list,
  getById,
  update,
  remove,
} from "../controllers/transaction.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { roleMiddleware } from "../middleware/role.middleware";
import { validate, validateQuery } from "../middleware/validate.middleware";
import {
  createTransactionSchema,
  updateTransactionSchema,
  transactionQuerySchema,
} from "../validators/transaction.validator";
import {
  CAN_CREATE_TRANSACTION,
  CAN_UPDATE_TRANSACTION,
  CAN_DELETE_TRANSACTION,
} from "../utils/permissions";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Create
router.post(
  "/",
  roleMiddleware(CAN_CREATE_TRANSACTION),
  validate(createTransactionSchema),
  create
);

// List with filters + pagination
router.get("/", validateQuery(transactionQuerySchema), list);

// Get single
router.get("/:id", getById);

// Update
router.put(
  "/:id",
  roleMiddleware(CAN_UPDATE_TRANSACTION),
  validate(updateTransactionSchema),
  update
);

// Delete (soft)
router.delete("/:id", roleMiddleware(CAN_DELETE_TRANSACTION), remove);

export default router;
