import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  // Log in development
  if (process.env.NODE_ENV !== "production") {
    console.error("❌ Error:", err.message);
    if (!(err instanceof AppError)) {
      console.error(err.stack);
    }
  }

  // Handle AppError (operational errors)
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  // Handle Prisma known errors
  if (err.constructor?.name === "PrismaClientKnownRequestError") {
    const prismaErr = err as any;

    if (prismaErr.code === "P2002") {
      const target = prismaErr.meta?.target;
      res.status(409).json({
        success: false,
        message: `A record with this ${target?.[0] || "value"} already exists`,
      });
      return;
    }

    if (prismaErr.code === "P2025") {
      res.status(404).json({
        success: false,
        message: "Record not found",
      });
      return;
    }
  }

  // Handle Prisma validation errors
  if (err.constructor?.name === "PrismaClientValidationError") {
    res.status(400).json({
      success: false,
      message: "Invalid data provided",
    });
    return;
  }

  // Unexpected errors
  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};
