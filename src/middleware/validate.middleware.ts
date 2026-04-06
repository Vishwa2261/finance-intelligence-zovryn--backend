import { Request, Response, NextFunction } from "express";
import { z } from "zod";


export const validate = (schema: z.ZodType) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      _res.status(400).json({
        success: false,
        message: "Validation failed",
        errors,
      });
      return;
    }

    req.body = result.data;
    next();
  };
};

/**
 * Validates req.query against a Zod schema.
 * On success, stores parsed data on req.validatedQuery.
 * On failure, returns 400.
 */
export const validateQuery = (schema: z.ZodType) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      _res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors,
      });
      return;
    }

    (req as any).validatedQuery = result.data;
    next();
  };
};