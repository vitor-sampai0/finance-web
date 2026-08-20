import { TransactionType } from "@prisma/client";
import { endOfMonth, startOfMonth } from "date-fns";
import { prisma } from "./prisma";
import { slugify } from "./security";

type TransactionPayload = {
  id?: string;
  transactionType: TransactionType;
  categoryId?: string | null;
  description: string;
  amount: number;
  date: string;
  paymentMethod: string;
  isFixed?: boolean;
  isRecurring?: boolean;
};

function toNumber(value: unknown) {
  return Number(value ?? 0);
}

function getWindow(monthIso?: string | null) {
  const monthDate = monthIso ? new Date(`${monthIso}-01T00:00:00.000Z`) : new Date();
  return {
    start: startOfMonth(monthDate),
    end: endOfMonth(monthDate),
  };
}

export async function listTransactions(userId: string, monthIso?: string | null) {
  const window = getWindow(monthIso);

  const [incomes, expenses] = await Promise.all([
    prisma.income.findMany({
      where: { userId, receivedAt: { gte: window.start, lte: window.end } },
      include: { category: true },
      orderBy: { receivedAt: "desc" },
    }),
    prisma.expense.findMany({
      where: { userId, spentAt: { gte: window.start, lte: window.end } },
      include: { category: true },
      orderBy: { spentAt: "desc" },
    }),
  ]);

  return [...incomes.map((income) => ({
    id: income.id,
    transactionType: "INCOME" as const,
    description: income.description,
    amount: toNumber(income.amount),
    date: income.receivedAt,
    paymentMethod: income.paymentMethod,
    categoryId: income.categoryId,
    categoryName: income.category?.name ?? null,
    isFixed: false,
    isRecurring: income.isRecurring,
  })), ...expenses.map((expense) => ({
    id: expense.id,
    transactionType: "EXPENSE" as const,
    description: expense.description,
    amount: toNumber(expense.amount),
    date: expense.spentAt,
    paymentMethod: expense.paymentMethod,
    categoryId: expense.categoryId,
    categoryName: expense.category?.name ?? null,
    isFixed: expense.isFixed,
    isRecurring: false,
  }))].sort((left, right) => right.date.getTime() - left.date.getTime());
}

export async function saveTransaction(userId: string, payload: TransactionPayload) {
  const commonData = {
    categoryId: payload.categoryId || null,
    description: payload.description.trim(),
    amount: payload.amount,
    paymentMethod: payload.paymentMethod as never,
  };

  if (payload.transactionType === TransactionType.INCOME) {
    const receivedAt = new Date(payload.date);
    if (payload.id) {
      return prisma.income.update({
        where: { id_userId: { id: payload.id, userId } },
        data: { ...commonData, receivedAt, isRecurring: Boolean(payload.isRecurring) },
      });
    }

    return prisma.income.create({
      data: { userId, ...commonData, receivedAt, isRecurring: Boolean(payload.isRecurring) },
    });
  }

  const spentAt = new Date(payload.date);
  if (payload.id) {
    return prisma.expense.update({
      where: { id_userId: { id: payload.id, userId } },
      data: { ...commonData, spentAt, isFixed: Boolean(payload.isFixed) },
    });
  }

  return prisma.expense.create({
    data: { userId, ...commonData, spentAt, isFixed: Boolean(payload.isFixed) },
  });
}

export async function deleteTransaction(userId: string, transactionType: TransactionType, id: string) {
  if (transactionType === TransactionType.INCOME) {
    return prisma.income.delete({ where: { id_userId: { id, userId } } });
  }

  return prisma.expense.delete({ where: { id_userId: { id, userId } } });
}

export async function ensureCustomCategory(userId: string, name: string, type: "INCOME" | "EXPENSE" | "BOTH") {
  const slug = slugify(name);
  return prisma.category.upsert({
    where: { userId_slug: { userId, slug } },
    update: { name, type },
    create: { userId, name, slug, type, isDefault: false },
  });
}
