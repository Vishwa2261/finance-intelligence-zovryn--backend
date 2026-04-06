import { prisma } from "../config/prisma";
import { TransactionType } from "@prisma/client";
import { AppError } from "../utils/AppError";
import {
  CreateTransactionInput,
  UpdateTransactionInput,
  TransactionQuery,
} from "../validators/transaction.validator";

export const createTransaction = async (
  userId: string,
  data: CreateTransactionInput
) => {
  return prisma.transaction.create({
    data: {
      amount: data.amount,
      type: data.type as TransactionType,
      category: data.category,
      date: new Date(data.date),
      note: data.note ?? null,
      userId,
    },
  });
};

export const getTransactions = async (
  query: TransactionQuery,
  userId?: string,
  isAdmin = false
) => {
  const where: any = { deletedAt: null };

  // Non-admin users can only see their own transactions
  if (!isAdmin && userId) {
    where.userId = userId;
  }

  if (query.type) {
    where.type = query.type;
  }

  if (query.category) {
    where.category = { contains: query.category, mode: "insensitive" };
  }

  if (query.startDate || query.endDate) {
    where.date = {};
    if (query.startDate) where.date.gte = new Date(query.startDate);
    if (query.endDate) where.date.lte = new Date(query.endDate);
  }

  const skip = (query.page - 1) * query.limit;

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      orderBy: { date: "desc" },
      skip,
      take: query.limit,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    }),
    prisma.transaction.count({ where }),
  ]);

  return {
    data: transactions,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
};

export const getTransactionById = async (
  id: string,
  userId?: string,
  isAdmin = false
) => {
  const transaction = await prisma.transaction.findFirst({
    where: { id, deletedAt: null },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  if (!transaction) {
    throw AppError.notFound("Transaction not found");
  }

  // Non-admin can only view own transactions
  if (!isAdmin && userId && transaction.userId !== userId) {
    throw AppError.forbidden("You can only view your own transactions");
  }

  return transaction;
};

export const updateTransaction = async (
  id: string,
  userId: string,
  isAdmin: boolean,
  data: UpdateTransactionInput
) => {
  const transaction = await prisma.transaction.findFirst({
    where: { id, deletedAt: null },
  });

  if (!transaction) {
    throw AppError.notFound("Transaction not found");
  }

  // Only owner or admin can update
  if (!isAdmin && transaction.userId !== userId) {
    throw AppError.forbidden("You can only update your own transactions");
  }

  return prisma.transaction.update({
    where: { id },
    data: {
      ...(data.amount !== undefined && { amount: data.amount }),
      ...(data.type !== undefined && { type: data.type as TransactionType }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.date !== undefined && { date: new Date(data.date) }),
      ...(data.note !== undefined && { note: data.note }),
    },
  });
};

export const deleteTransaction = async (id: string) => {
  const transaction = await prisma.transaction.findFirst({
    where: { id, deletedAt: null },
  });

  if (!transaction) {
    throw AppError.notFound("Transaction not found");
  }

  // Soft delete
  return prisma.transaction.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
};
