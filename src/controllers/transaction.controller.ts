import { Request, Response, NextFunction } from "express";
import { AuthPayload } from "../middleware/auth.middleware";
import { Role } from "@prisma/client";
import * as transactionService from "../services/transaction.service";

export const create = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = (req as any).user as AuthPayload;
    const transaction = await transactionService.createTransaction(
      user.id,
      req.body
    );
    res.status(201).json({ success: true, data: transaction });
  } catch (err) {
    next(err);
  }
};

export const list = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = (req as any).user as AuthPayload;
    const query = (req as any).validatedQuery;
    const isAdmin = user.role === Role.ADMIN;

    const result = await transactionService.getTransactions(
      query,
      user.id,
      isAdmin
    );

    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

export const getById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = (req as any).user as AuthPayload;
    const isAdmin = user.role === Role.ADMIN;

    const transaction = await transactionService.getTransactionById(
      req.params.id as string,
      user.id,
      isAdmin
    );

    res.json({ success: true, data: transaction });
  } catch (err) {
    next(err);
  }
};

export const update = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = (req as any).user as AuthPayload;
    const isAdmin = user.role === Role.ADMIN;

    const transaction = await transactionService.updateTransaction(
      req.params.id as string,
      user.id,
      isAdmin,
      req.body
    );

    res.json({ success: true, data: transaction });
  } catch (err) {
    next(err);
  }
};

export const remove = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    await transactionService.deleteTransaction(req.params.id as string);
    res.json({ success: true, message: "Transaction deleted" });
  } catch (err) {
    next(err);
  }
};
