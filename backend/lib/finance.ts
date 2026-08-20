import { Decimal } from "@prisma/client/runtime/library";
import { endOfMonth, format, startOfMonth, subMonths } from "date-fns";
import { prisma } from "./prisma";

type FinancialRow = {
  id: string;
  label: string;
  amount: number;
};

function toNumber(value: Decimal | number | null | undefined) {
  if (value === null || value === undefined) {
    return 0;
  }

  return Number(value);
}

function monthWindow(monthIso: string | null | undefined) {
  const baseDate = monthIso ? new Date(`${monthIso}-01T00:00:00.000Z`) : new Date();
  const monthStart = startOfMonth(baseDate);
  const monthEnd = endOfMonth(baseDate);

  return { monthStart, monthEnd };
}

function monthKey(date: Date) {
  return format(date, "yyyy-MM");
}

export async function getDashboardSummary(userId: string, monthIso?: string | null) {
  const { monthStart, monthEnd } = monthWindow(monthIso);
  const previousStart = startOfMonth(subMonths(monthStart, 1));
  const previousEnd = endOfMonth(previousStart);

  const [incomes, expenses, budgets, goals, categories] = await Promise.all([
    prisma.income.findMany({
      where: { userId, receivedAt: { gte: monthStart, lte: monthEnd } },
      include: { category: true },
      orderBy: { receivedAt: "desc" },
    }),
    prisma.expense.findMany({
      where: { userId, spentAt: { gte: monthStart, lte: monthEnd } },
      include: { category: true },
      orderBy: { spentAt: "desc" },
    }),
    prisma.budget.findMany({
      where: { userId },
      include: { category: true },
    }),
    prisma.financialGoal.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ where: { userId }, orderBy: { name: "asc" } }),
  ]);

  const totals = {
    income: incomes.reduce((sum, entry) => sum + toNumber(entry.amount), 0),
    expenses: expenses.reduce((sum, entry) => sum + toNumber(entry.amount), 0),
  };

  const fixedExpenses = expenses.filter((entry) => entry.isFixed).reduce((sum, entry) => sum + toNumber(entry.amount), 0);
  const variableExpenses = totals.expenses - fixedExpenses;
  const balance = totals.income - totals.expenses;
  const committed = totals.income > 0 ? (totals.expenses / totals.income) * 100 : 0;
  const saved = totals.income > 0 ? (Math.max(balance, 0) / totals.income) * 100 : 0;
  const investedOrSaved = goals.reduce((sum, goal) => sum + toNumber(goal.currentAmount), 0);

  const categoryTotals = new Map<string, FinancialRow>();
  expenses.forEach((entry) => {
    const categoryLabel = entry.category?.name ?? entry.description;
    const current = categoryTotals.get(categoryLabel) ?? { id: categoryLabel, label: categoryLabel, amount: 0 };
    current.amount += toNumber(entry.amount);
    categoryTotals.set(categoryLabel, current);
  });

  const categoryBreakdown = Array.from(categoryTotals.values())
    .sort((left, right) => right.amount - left.amount)
    .slice(0, 6);

  const monthlyHistory = await Promise.all(
    Array.from({ length: 6 }).map(async (_, index) => {
      const monthDate = subMonths(monthStart, 5 - index);
      const start = startOfMonth(monthDate);
      const end = endOfMonth(monthDate);

      const [monthIncome, monthExpense] = await Promise.all([
        prisma.income.aggregate({
          where: { userId, receivedAt: { gte: start, lte: end } },
          _sum: { amount: true },
        }),
        prisma.expense.aggregate({
          where: { userId, spentAt: { gte: start, lte: end } },
          _sum: { amount: true },
        }),
      ]);

      const incomeValue = toNumber(monthIncome._sum.amount);
      const expenseValue = toNumber(monthExpense._sum.amount);

      return {
        month: monthKey(monthDate),
        label: format(monthDate, "MMM yyyy"),
        income: incomeValue,
        expenses: expenseValue,
        balance: incomeValue - expenseValue,
      };
    }),
  );

  const previousIncome = await prisma.income.aggregate({
    where: { userId, receivedAt: { gte: previousStart, lte: previousEnd } },
    _sum: { amount: true },
  });
  const previousExpense = await prisma.expense.aggregate({
    where: { userId, spentAt: { gte: previousStart, lte: previousEnd } },
    _sum: { amount: true },
  });

  const previousBalance = toNumber(previousIncome._sum.amount) - toNumber(previousExpense._sum.amount);
  const balanceGrowth = previousBalance !== 0 ? ((balance - previousBalance) / Math.abs(previousBalance)) * 100 : balance > 0 ? 100 : 0;

  const budgetStatus = budgets.map((budget) => {
    const spent = expenses
      .filter((expense) => expense.categoryId === budget.categoryId)
      .reduce((sum, expense) => sum + toNumber(expense.amount), 0);
    const limit = toNumber(budget.monthlyLimit);
    const usage = limit > 0 ? (spent / limit) * 100 : 0;

    return {
      id: budget.id,
      category: budget.category.name,
      spent,
      limit,
      usage,
      status: usage >= 100 ? "EXCEEDED" : usage >= budget.warningThreshold ? "WARNING" : "OK",
    };
  });

  const alerts = [
    balance > 0
      ? `Seu saldo ficou positivo em R$ ${balance.toFixed(2)} neste mês.`
      : "Seu saldo ficou negativo neste mês. Vale revisar os gastos variáveis.",
    balanceGrowth !== 0
      ? `Seu saldo variou ${Math.abs(balanceGrowth).toFixed(1)}% em relação ao mês anterior.`
      : "Seu saldo está estável em relação ao mês anterior.",
    ...budgetStatus
      .filter((budget) => budget.status !== "OK")
      .slice(0, 3)
      .map((budget) =>
        budget.status === "EXCEEDED"
          ? `${budget.category} ultrapassou o limite mensal.`
          : `${budget.category} está próximo do limite orçado.`,
      ),
  ];

  const recommendations = [
    totals.income > 0
      ? `Você comprometeu ${committed.toFixed(0)}% da renda com despesas.`
      : "Adicione receitas para que o painel calcule percentuais automaticamente.",
    goals.length > 0
      ? `Para ${goals[0].title}, recomendamos guardar cerca de R$ ${Math.max(
          0,
          (toNumber(goals[0].targetAmount) - toNumber(goals[0].currentAmount)) /
            Math.max(1, goals[0].deadline ? Math.max(1, Math.ceil((goals[0].deadline.getTime() - Date.now()) / 86400000 / 30)) : 12),
        ).toFixed(2)} por mês.`
      : "Crie uma meta para receber recomendações mensais de economia.",
  ];

  return {
    month: monthKey(monthStart),
    totals: {
      income: totals.income,
      expenses: totals.expenses,
      balance,
      investedOrSaved,
      committedPercent: committed,
      savedPercent: saved,
      fixedExpenses,
      variableExpenses,
    },
    categoryBreakdown,
    monthlyHistory,
    budgets: budgetStatus,
    goals: goals.map((goal) => ({
      id: goal.id,
      title: goal.title,
      targetAmount: toNumber(goal.targetAmount),
      currentAmount: toNumber(goal.currentAmount),
      deadline: goal.deadline,
      status: goal.status,
      monthlyNeed:
        goal.deadline && toNumber(goal.targetAmount) > toNumber(goal.currentAmount)
          ? (toNumber(goal.targetAmount) - toNumber(goal.currentAmount)) /
            Math.max(1, Math.ceil((goal.deadline.getTime() - Date.now()) / 86400000 / 30))
          : 0,
    })),
    categories: categories.map((category) => ({
      id: category.id,
      name: category.name,
      type: category.type,
      color: category.color,
      icon: category.icon,
    })),
    alerts,
    recommendations,
    compare: {
      previousBalance,
      balanceGrowth,
      previousMonth: format(previousStart, "yyyy-MM"),
    },
    recentTransactions: {
      incomes: incomes.slice(0, 6),
      expenses: expenses.slice(0, 6),
    },
  };
}
