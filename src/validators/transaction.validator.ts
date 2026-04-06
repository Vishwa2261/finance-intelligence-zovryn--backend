import { z } from "zod";

export const createTransactionSchema = z.object({
  amount: z
    .number("Amount must be a number")
    .positive("Amount must be a positive number")
    .max(999999999.99, "Amount exceeds maximum limit"),
  type: z.enum(["INCOME", "EXPENSE"], "Type must be either INCOME or EXPENSE"),
  category: z
    .string("Category is required")
    .min(1, "Category is required")
    .max(50, "Category must be at most 50 characters")
    .trim(),
  date: z
    .string("Date is required")
    .datetime("Date must be a valid ISO 8601 date"),
  note: z
    .string()
    .max(500, "Note must be at most 500 characters")
    .trim()
    .optional()
    .nullable(),
});

export const updateTransactionSchema = z
  .object({
    amount: z
      .number("Amount must be a number")
      .positive("Amount must be a positive number")
      .max(999999999.99, "Amount exceeds maximum limit")
      .optional(),
    type: z.enum(["INCOME", "EXPENSE"]).optional(),
    category: z
      .string()
      .min(1, "Category cannot be empty")
      .max(50, "Category must be at most 50 characters")
      .trim()
      .optional(),
    date: z
      .string()
      .datetime("Date must be a valid ISO 8601 date")
      .optional(),
    note: z
      .string()
      .max(500, "Note must be at most 500 characters")
      .trim()
      .optional()
      .nullable(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export const transactionQuerySchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]).optional(),
  category: z.string().trim().optional(),
  startDate: z
    .string()
    .datetime("startDate must be a valid ISO 8601 date")
    .optional(),
  endDate: z
    .string()
    .datetime("endDate must be a valid ISO 8601 date")
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
export type TransactionQuery = z.infer<typeof transactionQuerySchema>;
