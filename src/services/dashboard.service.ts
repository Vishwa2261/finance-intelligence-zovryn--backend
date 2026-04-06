import { prisma } from "../config/prisma";

interface DateFilter {
  startDate?: string;
  endDate?: string;
}

const buildDateWhere = (filter?: DateFilter) => {
  if (!filter?.startDate && !filter?.endDate) return {};
  const date: any = {};
  if (filter.startDate) date.gte = new Date(filter.startDate);
  if (filter.endDate) date.lte = new Date(filter.endDate);
  return { date };
};

// Summary: total income, total expenses, net balance, transaction count

export const getSummary = async (userId?: string, dateFilter?: DateFilter) => {
  const where: any = { deletedAt: null };
  if (userId) where.userId = userId;
  Object.assign(where, buildDateWhere(dateFilter));

  const [incomeResult, expenseResult, count] = await Promise.all([
    prisma.transaction.aggregate({
      where: { ...where, type: "INCOME" },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: { ...where, type: "EXPENSE" },
      _sum: { amount: true },
    }),
    prisma.transaction.count({ where }),
  ]);

  const totalIncome = incomeResult._sum.amount ?? 0;
  const totalExpenses = expenseResult._sum.amount ?? 0;

  return {
    totalIncome,
    totalExpenses,
    netBalance: totalIncome - totalExpenses,
    transactionCount: count,
  };
};


// Category breakdown: totals grouped by category and type

export const getCategoryBreakdown = async (
  userId?: string,
  dateFilter?: DateFilter
) => {
  const where: any = { deletedAt: null };
  if (userId) where.userId = userId;
  Object.assign(where, buildDateWhere(dateFilter));

  const result = await prisma.transaction.groupBy({
    by: ["category", "type"],
    where,
    _sum: { amount: true },
    _count: { id: true },
    orderBy: { _sum: { amount: "desc" } },
  });

  return result.map((r) => ({
    category: r.category,
    type: r.type,
    total: r._sum.amount ?? 0,
    count: r._count.id,
  }));
};

//  Monthly trends: income vs expense per month for the last N months

export const getMonthlyTrends = async (
  userId?: string,
  months: number = 6
) => {
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - months);
  startDate.setDate(1);
  startDate.setHours(0, 0, 0, 0); 

  const where: any = {
    deletedAt: null,
    date: { gte: startDate },
  };
  if (userId) where.userId = userId;

  const transactions = await prisma.transaction.findMany({
    where,
    select: { amount: true, type: true, date: true },
    orderBy: { date: "asc" },
  });

  // Group by YYYY-MM
  const monthlyMap = new Map<
    string,
    { income: number; expense: number }
  >();

  // Pre-fill months
  for (let i = 0; i < months; i++) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    monthlyMap.set(key, { income: 0, expense: 0 });
  }

  for (const tx of transactions) {
    const key = `${tx.date.getFullYear()}-${String(tx.date.getMonth() + 1).padStart(2, "0")}`;
    const entry = monthlyMap.get(key) || { income: 0, expense: 0 };

    if (tx.type === "INCOME") {
      entry.income += tx.amount;
    } else {
      entry.expense += tx.amount;
    }

    monthlyMap.set(key, entry);
  }

  // Sort chronologically
  return Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month,
      income: Math.round(data.income * 100) / 100,
      expense: Math.round(data.expense * 100) / 100,
      netBalance: Math.round((data.income - data.expense) * 100) / 100,
    }));
};


// Recent activity: last N transactions

export const getRecentActivity = async (
  userId?: string,
  limit: number = 10
) => {
  const where: any = { deletedAt: null };
  if (userId) where.userId = userId;

  return prisma.transaction.findMany({
    where,
    orderBy: { date: "desc" },
    take: limit,
    include: {
      user: {
        select: { id: true, name: true },
      },
    },
  });
};
