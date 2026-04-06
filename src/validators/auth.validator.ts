import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string("Name is required")
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be at most 100 characters")
    .trim(),
  email: z
    .string("Email is required")
    .email("Invalid email address")
    .toLowerCase()
    .trim(),
  password: z
    .string("Password is required")
    .min(6, "Password must be at least 6 characters")
    .max(128, "Password must be at most 128 characters"),
  role: z.enum(["ADMIN", "ANALYST", "VIEWER"]).optional(),
});

export const loginSchema = z.object({
  email: z
    .string("Email is required")
    .email("Invalid email address")
    .toLowerCase()
    .trim(),
  password: z
    .string("Password is required")
    .min(1, "Password is required"),
});

export const updateUserSchema = z
  .object({
    name: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name must be at most 100 characters")
      .trim()
      .optional(),
    email: z.string().email("Invalid email address").toLowerCase().trim().optional(),
    role: z.enum(["ADMIN", "ANALYST", "VIEWER"]).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
