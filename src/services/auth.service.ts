import { prisma } from "../config/prisma";
import bcrypt from "bcrypt";
import { User, Role } from "@prisma/client";
import { AppError } from "../utils/AppError";
import { RegisterInput, UpdateUserInput } from "../validators/auth.validator";

// Exclude password from response
const excludePassword = (user: User) => {
  const { password, ...rest } = user;
  return rest;
};

export const createUser = async (data: RegisterInput) => {
  // Check if email already exists
  const existing = await prisma.user.findUnique({
    where: { email: data.email },
  });
  if (existing) {
    throw AppError.conflict("A user with this email already exists");
  }

  const hashed = await bcrypt.hash(data.password, 10);

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashed,
      role: (data.role as Role) || Role.VIEWER,
    },
  });

  return excludePassword(user);
};

export const loginUser = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw AppError.unauthorized("Invalid email or password");
  }

  // Check if user is active
  if (!user.isActive) {
    throw AppError.forbidden(
      "Your account has been deactivated. Contact an administrator."
    );
  }

  // Check if user is soft deleted
  if (user.deletedAt) {
    throw AppError.unauthorized("Invalid email or password");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw AppError.unauthorized("Invalid email or password");
  }

  return user;
};

export const getAllUsers = (includeInactive = false) => {
  const where: any = { deletedAt: null };
  if (!includeInactive) {
    where.isActive = true;
  }

  return prisma.user.findMany({
    where,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
};

export const getUserById = async (id: string) => {
  const user = await prisma.user.findFirst({
    where: { id, deletedAt: null },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw AppError.notFound("User not found");
  }

  return user;
};

export const updateUser = async (id: string, data: UpdateUserInput) => {
  const user = await prisma.user.findFirst({
    where: { id, deletedAt: null },
  });

  if (!user) {
    throw AppError.notFound("User not found");
  }

  // If email is being changed, check for duplicates
  if (data.email && data.email !== user.email) {
    const existing = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existing) {
      throw AppError.conflict("A user with this email already exists");
    }
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.email !== undefined && { email: data.email }),
      ...(data.role !== undefined && { role: data.role as Role }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
  });

  return excludePassword(updated);
};

export const deleteUser = async (id: string) => {
  const user = await prisma.user.findFirst({
    where: { id, deletedAt: null },
  });

  if (!user) {
    throw AppError.notFound("User not found");
  }

  // Soft delete
  await prisma.user.update({
    where: { id },
    data: { deletedAt: new Date(), isActive: false },
  });
};